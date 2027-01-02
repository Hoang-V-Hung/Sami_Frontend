import { useCallback, useLayoutEffect, useEffect, useRef, useState } from 'react'
import { playLine, prepareLine, stopLine, type PlaybackOptions } from '@/voice/player'
import { speechNotice } from '@/voice/transport'
import { advance, current, cue, type Line, type Script, type Progress } from '@shared/progress'

function options(script: Script, who: number): PlaybackOptions {
  if (script.published !== undefined)
    return { casting: script.doc?.casting ?? script.book?.casting, projectId: script.projectId, published: script.published }
  return { source: who === -1 ? 'story' : 'dialogue' }
}

function warm(script: Script, line?: Line) {
  if (line?.text) void prepareLine(line.who, line.text, options(script, line.who))
}

export function useSpeech(script: Script, p: Progress, playing: boolean, voice: boolean, blocked: boolean) {
  const caption = useRef<HTMLDivElement>(null)
  const bindCaption = useCallback((node: HTMLDivElement | null) => {
    caption.current = node
  }, [])
  const [failure, setFailure] = useState<{ key: string; message: string; notice?: string }>()
  const [replay, repeat] = useState(0)
  const line = cue(script, p)
  const key = [p.stage, p.id, p.index, line?.who, line?.text].join('|')
  const { who, text } = line ?? {}
  const active = playing && !blocked
  const lastReplay = useRef(0)
  const problem = active && failure?.key === key ? failure : undefined

  useLayoutEffect(() => {
    const manual = lastReplay.current !== replay
    lastReplay.current = replay
    if (!active || (!voice && !manual) || who === undefined || !text) return
    void playLine(who, text, {
      ...options(script, who),
      caption: manual ? null : caption.current,
      onReady: () => setFailure(undefined),
      onError: (message, reason) => setFailure({ key, message, notice: speechNotice(reason) }),
    })
    return stopLine
  }, [key, who, text, script, active, voice, replay])
  useEffect(() => {
    if (!voice || blocked) return
    // Load the opening only once the player has actually selected this story.
    const next = playing ? advance(script, p) : p
    if (next && (next.id === p.id && playing || !current(script, next).caution)) warm(script, cue(script, next))
  }, [script, p, playing, voice, blocked])
  return {
    line,
    key,
    bindCaption,
    notice: problem?.notice,
    message: problem?.notice ? '' : problem?.message,
    dismissNotice: () => setFailure(undefined),
    echo: () => {
      setFailure(undefined)
      repeat((n) => n + 1)
    },
  }
}
export type Speech = ReturnType<typeof useSpeech>
