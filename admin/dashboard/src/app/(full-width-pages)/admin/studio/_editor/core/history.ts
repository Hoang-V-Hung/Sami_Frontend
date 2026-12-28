import { clone } from '../view/controls'
import { type Editor, type Snapshot } from './context'
import { save } from '../data/persistence'
import { render } from '../view/render'

export function state(ctx: Editor) {
  return { doc: clone(ctx.doc), id: ctx.id, line: ctx.line, tab: ctx.tab }
}

export function keep(ctx: Editor) {
  ctx.undo.push(state(ctx))
  if (ctx.undo.length > 65) ctx.undo.shift()
  ctx.redo = []
  ctx.edited = null
}

export function restore(ctx: Editor, from: Snapshot[], to: Snapshot[]) {
  if (!from.length) return
  to.push(state(ctx))
  const prev = from.pop()!
  ctx.doc = prev.doc
  ctx.id = prev.id
  ctx.tab = prev.tab
  ctx.line = prev.line
  ctx.edited = null
  save(ctx)
  render(ctx)
}

export function change(ctx: Editor, f: () => void) {
  keep(ctx)
  f()
  save(ctx)
  render(ctx)
}
