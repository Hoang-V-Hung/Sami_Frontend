import { castNames, sceneryNames } from '@shared/artwork'
import { backgrounds } from '@shared/model'
import { cur } from '../core/selection'
import { header } from './header'
import { sidebar } from './sidebar'
import { tools, canvas } from './canvas'
import { panel } from './panels'
import { type Editor } from '../core/context'

function paint(ctx: Editor) {
  const art = ctx.doc.art
  if (art === ctx.painted) return
  const css = ctx.root.style
  ctx.painted?.backgrounds.forEach((_, i) => css.removeProperty('--place-' + (i + backgrounds.length)))
  ctx.painted?.characters.forEach((_, i) => css.removeProperty('--actor-' + i))
  art?.backgrounds.forEach((b, i) => css.setProperty('--place-' + (i + backgrounds.length), 'url("' + b.image + '")'))
  art?.characters.forEach((image, i) => {
    if (typeof image === 'string') css.setProperty('--actor-' + i, 'url("' + image + '")')
  })
  ctx.painted = art
}

export function render(ctx: Editor) {
  paint(ctx)
  ctx.names = castNames(ctx.doc)
  ctx.bgNames = sceneryNames(ctx.doc.art)
  const s = cur(ctx)
  if (!s.cast.some((a) => a.who === ctx.actor)) ctx.actor = s.cast[0]?.who ?? -1
  ctx.line = Math.min(s.lines.length - 1, Math.max(0, ctx.line))
  ctx.$('#layout').classList.toggle('mapping', ctx.mode === 'map')
  header(ctx)
  sidebar(ctx)
  tools(ctx)
  canvas(ctx)
  panel(ctx)
}
