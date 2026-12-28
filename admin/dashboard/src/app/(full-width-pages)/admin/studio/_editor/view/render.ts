import { cur } from '../core/selection'
import { header } from './header'
import { sidebar } from './sidebar'
import { tools, canvas } from './canvas'
import { panel } from './panels'
import { type Editor } from '../core/context'

export function render(ctx: Editor) {
  ctx.names = ctx.defaultNames.map((name, who) => ctx.doc.casting?.[who]?.label ?? name)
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
