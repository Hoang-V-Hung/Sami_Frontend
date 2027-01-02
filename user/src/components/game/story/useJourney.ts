import { useRef, useState } from 'react'
import type { ChildView } from '@shared/family'
import { initial, restore, turn, type Script, type Progress } from '@shared/progress'
import type { Update } from '../account/useFamily'
import type { StoryCard } from '../library/stories'
import type { Screen } from './Intermission'
import { countCompletion, type Completion } from '../../../lib/api/completions'

export function useJourney(script: Script, card: StoryCard, send: Update, child?: ChildView, guest = false) {
  const [screen, go] = useState<Screen>(child ? 'start' : 'consent')
  const [p, move] = useState(() => initial(script))
  const [saving, wait] = useState(false)
  const [unsaved, retry] = useState(false)
  const story = card.id
  const record = child?.journeys.find(j => j.story === story && j.revision === card.revision)
  const attempt = useRef('')
  const completed = useRef(false)
  const [completion, setCompletion] = useState<Completion>()
  const path = useRef('')
  const sequence = useRef(0)
  const pendingQuiz = useRef<{ score: number; total: number } | null>(null)
  function jump(position: Progress, route: string, id: string) {
    sequence.current++
    pendingQuiz.current = null
    path.current = route
    attempt.current = id
    completed.current = false
    setCompletion(undefined)
    retry(false)
    move(position)
    go('story')
  }
  async function begin(before?: boolean) {
    if (saving) return
    if (!child) {
      const start = initial(script)
      if (guest && script.book) start.role = 'minh'
      return jump(start, '', '')
    }
    wait(true)
    const result = await send({ action: 'begin', story, revision: card.revision, assent: true, before })
    wait(false)
    const started = result?.role === 'child' && result.journeys.find(j => j.story === story)
    if (started) jump(initial(script), '', started.attempt)
  }
  const resume = record?.active ? async () => {
    if (saving) return
    wait(true)
    const result = await send({ action: 'resume', story, attempt: record.attempt })
    wait(false)
    const fresh = result?.role === 'child' && result.journeys.find(j => j.story === story)
    if (!fresh) return
    const position = restore(script, fresh.path)
    if (position) jump(position, fresh.path, fresh.attempt)
  } : undefined
  async function sync() {
    if (!child || !attempt.current) return
    const ticket = ++sequence.current
    wait(true)
    const attemptId = attempt.current
    const answers = pendingQuiz.current
    // Restore the final scene first if the connection dropped before the quiz.
    const saved = record?.attempt === attemptId && record.path === path.current
    let ok = saved || !!await send({ action: 'progress', story, attempt: attemptId, path: path.current })
    if (ticket !== sequence.current) return
    if (ok && answers) {
      ok = !!await send({ action: 'quiz', story, attempt: attemptId, ...answers })
      if (ticket !== sequence.current) return
      if (ok) pendingQuiz.current = null
    }
    wait(false)
    retry(!ok)
  }
  function update(next: Progress, symbol = turn(p, next)) {
    // A second click can arrive before the end screen replaces the last line.
    if (completed.current) return
    move(next)
    if (script.published && next.stage === 'end') {
      completed.current = true
      const run = { id: crypto.randomUUID(), story, revision: card.revision }
      setCompletion(run)
      void countCompletion(run)
    }
    if (child && symbol) {
      path.current += symbol
      void sync()
    }
  }
  function quiz(score: number, total: number) {
    if (!child) return
    pendingQuiz.current = { score, total }
    void sync()
  }
  return { p, screen, go, update, begin, resume, quiz, saving, unsaved, sync, completion }
}
