import { type Editor } from './context'
import { stopSpeech } from '../preview/speech'
import { panel } from '../view/panels'
import { redraw } from '../view/canvas'
import { find, cur } from './selection'
import { render } from '../view/render'

export function pane(ctx: Editor, side = '') {
  ctx.root.dataset.pane = side
}

export function editTab(ctx: Editor, k: string, f?: string) {
  stopSpeech(ctx)
  ctx.tab = k
  panel(ctx, true)
  redraw(ctx)
  pane(ctx, 'right')
  if (f) {
    const el = ctx.$('[data-field="' + f + '"]')
    el?.focus()
    el?.scrollIntoView({ block: 'nearest' })
  }
}

export function go(ctx: Editor, n: number) {
  stopSpeech(ctx)
  if (!find(ctx, n)) return
  pane(ctx)
  ctx.mode = 'edit'
  ctx.id = n
  ctx.line = 0
  ctx.actor = cur(ctx).cast[0]?.who ?? -1
  ctx.tab = cur(ctx).type === 'choice' ? 'links' : 'voice'
  render(ctx)
  ctx.$('#props').scrollTop = 0
  ctx.$('#desk').scrollTop = 0
  ctx.$('.tile.active').scrollIntoView({ block: 'nearest' })
}
