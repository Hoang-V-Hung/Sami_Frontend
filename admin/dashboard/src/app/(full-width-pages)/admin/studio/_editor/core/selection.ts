import { type Editor } from './context'
import { pad } from '../view/controls'

export function list(ctx: Editor) {
  return ctx.doc.scenes
}

export function find(ctx: Editor, n: number) {
  return list(ctx).find((s) => s.id === n)
}

export function cur(ctx: Editor) {
  return find(ctx, ctx.id)!
}

export function seq(ctx: Editor, n: number) {
  return pad(list(ctx).findIndex((s) => s.id === n) + 1)
}
