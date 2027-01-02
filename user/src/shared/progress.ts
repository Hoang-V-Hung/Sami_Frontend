// Generated from be/shared by npm run shared:sync.
import type { Book, BookScene, Role, Scene, StudioDoc } from './model.ts'
import { bookQuestion } from './narration.ts'

export type Script = { projectId?: string } & (
  { book: Book; doc?: never; published?: boolean } | { doc: StudioDoc; book?: never; published: boolean }
)
interface Step {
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
  const opening = script.book ? script.book.chaptersByRole.minh[0] : script.doc.scenes[0]
  return { id: opening.id, index: 0, selected: -1, steps: [], stage: 'scene' }
}
export const chapter = (p: Progress, book: Book) =>
  Math.min(p.steps.length - Number(!!p.locked), book.chapters.length - 1)
export const opposite = (role: Role) => (role === 'minh' ? 'an' : 'minh')
export function thought(book: Book, p: Progress, role: Role) {
  const step = p.steps.at(-1)!
  return book.afterthought[step.role][step.result][role === 'minh' ? 0 : 1]
}

// Compiled tracks are immutable. Discard the index with the track on a new revision.
const tracks = new WeakMap<BookScene[], Map<number, BookScene>>()
function lookup(track: BookScene[], id: number) {
  let scenes = tracks.get(track)
  if (!scenes) {
    scenes = new Map(track.map(scene => [scene.id, scene]))
    tracks.set(track, scenes)
  }
  return scenes.get(id)
}

export function current(script: Script, p: Progress): Frame {
  if (script.doc) return script.doc.scenes.find((s) => s.id === p.id)!
  const book = script.book
  const scenes = book.chaptersByRole[p.locked ?? p.role ?? 'minh']
  const scene = lookup(scenes, p.id)!
  const step = p.steps.at(-1)
  if (!step || p.locked || lookup(book.chaptersByRole[step.role], step.result)?.to !== scene.id) return scene
  const text = book.handoffs[p.steps.length - 1][step.role][step.option]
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
  if (p.stage === 'roles') return move({ ...p, role }, p.id)
  return { ...p, role, selected: role === p.role ? p.selected : -1 }
}

// Only the chosen outcome is locked to its original role. Subsequent chapters
// inherit the choice but can be played from either perspective.
export function nextType(book: Book, p: Progress, scene: Frame) {
  return lookup(book.chaptersByRole[p.role ?? 'minh'], scene.to)?.type
}

export function advance(script: Script, p: Progress): Progress | undefined {
  if (p.stage === 'end' || p.stage === 'roles') return
  const scene = current(script, p)
  if (p.stage === 'thought') return move(p, scene.to)
  if (p.index < scene.lines.length - 1) return { ...p, index: p.index + 1, selected: -1 }
  if (scene.type === 'end') return move(p, p.id, 'end')
  if (script.book && !p.role && nextType(script.book, p, scene) === 'choice') return move(p, scene.to, 'roles')
  if (script.book && scene.type === 'effect') return { ...p, stage: 'thought' }
  const target = scene.type === 'choice' ? scene.options[p.selected]?.to : scene.to
  if (!target) return
  if (script.doc && !script.doc.scenes.some((s) => s.id === target)) return
  const next = move(p, target)
  if (scene.type !== 'choice') return next
  if (script.doc) {
    const step: Step = { role: 'minh', option: p.selected, result: target, title: scene.options[p.selected].text }
    return { ...next, steps: [...p.steps, step] }
  }
  const role = p.role!
  const title = lookup(script.book.chaptersByRole[role], target)!.title
  return { ...next, locked: role, steps: [...p.steps, { role, option: p.selected, result: target, title }] }
}

// Skipping a flagged passage follows its normal route, never a choice on the reader's behalf.
export function skipPassage(script: Script, start: Progress) {
  const scene = current(script, start)
  if (!scene.caution || (scene.type !== 'talk' && scene.type !== 'effect') || start.stage !== 'scene') return
  let position = start
  let route = ''
  for (let i = start.index; i <= scene.lines.length; i++) {
    const next = advance(script, position)
    if (!next) return
    route += 'n'
    if (next.id !== start.id || next.stage === 'roles') return { position: next, route }
    position = next
  }
}

// A bookmark is a replayable route, never arbitrary dialogue, notes or UI state.
// Uncommitted selections are intentionally omitted.
export function turn(before: Progress, after: Progress) {
  if (before.role !== after.role) return after.role === 'minh' ? 'm' : 'a'
  if (after.steps.length > before.steps.length) return String(before.selected)
  if (before.id === after.id && before.stage === after.stage && before.index > after.index) return 'b'
  return before.id !== after.id || before.index !== after.index || before.stage !== after.stage ? 'n' : ''
}

export function restore(script: Script, path: string) {
  let p = initial(script)
  for (const symbol of path) {
    if (symbol === 'm' || symbol === 'a') {
      if (!script.book || (!p.role && p.stage !== 'roles') || p.stage === 'end') return
      p = switchRole(p, symbol === 'm' ? 'minh' : 'an')
    } else if (symbol === 'b' && p.index > 0 && p.stage === 'scene') {
      p = { ...p, index: p.index - 1, selected: -1 }
    } else {
      const next = advance(script, { ...p, selected: symbol === 'n' ? -1 : Number(symbol) })
      if (!next || (symbol !== 'n' && next.steps.length === p.steps.length)) return
      p = next
    }
  }
  return p
}
