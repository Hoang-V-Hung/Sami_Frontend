import { editableArt } from '../data/artwork'
import { cur } from '../core/selection'
import { keep } from '../core/history'
import { save } from '../data/persistence'
import { panel } from '../view/panels'
import { sidebar } from '../view/sidebar'
import { redraw } from '../view/canvas'
import { type Editor } from '../core/context'

export function bindDrag(ctx: Editor) {
  ctx.listen(ctx.root, 'pointerdown', (e) => {
    if (!e.target.matches('#frame .actor')) return
    let box = e.target.parentElement!.getBoundingClientRect(),
      who = +e.target.dataset.who!,
      a = cur(ctx).cast.find((a) => a.who === who)
    ctx.drag = { el: e.target, x: e.clientX, a: a!, start: a!.x, width: box.width,
      y: e.clientY, bottom: a!.y ?? 0, height: box.height, moved: false }
    e.target.setPointerCapture(e.pointerId)
  })
  ctx.listen(ctx.root, 'pointermove', (e) => {
    if (!ctx.drag) return
    const d = e.clientX - ctx.drag.x
    const dy = ctx.drag.y - e.clientY
    if (!ctx.drag.moved && Math.hypot(d, dy) < 4) return
    if (!ctx.drag.moved) {
      ctx.drag.moved = true
      keep(ctx)
      ctx.doc.art ??= editableArt(ctx.doc)
    }
    ctx.drag.a.x = Math.min(100, Math.max(0, Math.round(ctx.drag.start + (d / ctx.drag.width) * 100)))
    ctx.drag.a.y = Math.min(85, Math.max(0, Math.round(ctx.drag.bottom + dy * 100 / ctx.drag.height)))
    ctx.drag.el.style.setProperty('--x', ctx.drag.a.x + '%')
    ctx.drag.el.style.bottom = ctx.drag.a.y + '%'
  })
  function finishDrag() {
    if (ctx.drag?.moved) {
      ctx.actor = ctx.drag.a.who
      ctx.tab = 'visual'
      ctx.swallow = true
      save(ctx)
      panel(ctx)
      sidebar(ctx)
      redraw(ctx)
      clearTimeout(ctx.dragTimer)
      ctx.dragTimer = setTimeout(() => (ctx.swallow = false), 200)
    }
    ctx.drag = null
  }
  ctx.listen(ctx.root, 'pointerup', finishDrag)
  ctx.listen(ctx.root, 'pointercancel', finishDrag)
}
