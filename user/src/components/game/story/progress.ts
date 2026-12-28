import type { Book, BookScene, Role, Scene, StudioDoc } from '@shared/model'
import { bookQuestion } from '@shared/narration'

export type Script =
  { book: Book; doc?: never } | { doc: StudioDoc; book?: never; projectId?: string; published: boolean }
export interface Step {
  role: Role
  option: number
  result: number
  title: string
}
export interface Progress {
  id: number
  index: number
  role?: Role
  locked?: Role
  selected: number
  steps: Step[]
  stage: 'scene' | 'roles' | 'thought' | 'end'
}
export type Line = { who: number; text: string; inner?: boolean }
export type Frame = Omit<Scene, 'lines'> & { lines: Line[] }

export function initial(script: Script): Progress {
  return { id: script.doc?.scenes[0].id ?? 1, index: 0, selected: -1, steps: [], stage: 'scene' }
}
export const chapter = (p: Progress) =>
  p.stage === 'thought' ? p.steps.length - 1 : p.id < 7 ? 0 : p.id < 14 ? 1 : 2
export const opposite = (role: Role) => (role === 'minh' ? 'an' : 'minh')
export function thought(book: Book, p: Progress, role: Role) {
  const step = p.steps.at(-1)!
  return book.afterthought[step.role][step.result][role === 'minh' ? 0 : 1]
}

export function current(script: Script, p: Progress): Frame {
  if (script.doc) return script.doc.scenes.find((s) => s.id === p.id)!
  const book = script.book
  const scenes = book.chaptersByRole[p.locked ?? p.role ?? 'minh']
  const scene: BookScene = scenes.find((s) => s.id === p.id)!
  const handoff = [7, 14, 19].indexOf(scene.id)
  const step = p.steps[handoff]
  if (!step) return scene
  const text = book.handoffs[handoff][step.role][step.option]
  return { ...scene, lines: [{ who: -1, text }, ...scene.lines] }
}

export function cue(script: Script, p: Progress): Line | undefined {
  if (p.stage === 'roles' || p.stage === 'end') return
  if (script.book && p.stage === 'thought')
    return { who: p.role === 'minh' ? 0 : 1, text: thought(script.book, p, p.role!), inner: true }
  const scene = current(script, p)
  if (script.book && scene.type === 'choice') return { who: -1, text: bookQuestion(scene) }
  return scene.lines[p.index]
}

function move(p: Progress, id: number, stage: Progress['stage'] = 'scene'): Progress {
  return { ...p, id, stage, index: 0, selected: -1, locked: undefined }
}

export function switchRole(p: Progress, role: Role): Progress {
  if (p.stage === 'roles') return move({ ...p, role }, 3)
  return { ...p, role, selected: role === p.role ? p.selected : -1 }
}

// Only the chosen outcome is locked to its original role. Subsequent chapters
// inherit the choice but can be played from either perspective.
export function advance(script: Script, p: Progress): Progress | undefined {
  if (p.stage === 'end' || p.stage === 'roles') return
  if (p.stage === 'thought') return move(p, [7, 14, 19][p.steps.length - 1])
  const scene = current(script, p)
  if (p.index < scene.lines.length - 1) return { ...p, index: p.index + 1, selected: -1 }
  if (scene.type === 'end') return move(p, p.id, 'end')
  if (script.book && p.id === 2) return move(p, p.id, 'roles')
  if (script.book && scene.type === 'effect') return { ...p, stage: 'thought' }
  const target = scene.type === 'choice' ? scene.options[p.selected]?.to : scene.to
  if (!target) return
  if (script.doc && !script.doc.scenes.some((s) => s.id === target)) return
  const next = move(p, target)
  if (!script.book || scene.type !== 'choice') return next
  const role = p.role!
  const title = script.book.chaptersByRole[role].find((s) => s.id === target)!.title
  return { ...next, locked: role, steps: [...p.steps, { role, option: p.selected, result: target, title }] }
}
