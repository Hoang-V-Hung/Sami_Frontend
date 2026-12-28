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
    ctx.drag = { el: e.target, x: e.clientX, a: a!, start: a!.x, width: box.width, moved: false }
    e.target.setPointerCapture(e.pointerId)
  })
  ctx.listen(ctx.root, 'pointermove', (e) => {
    if (!ctx.drag) return
    let d = e.clientX - ctx.drag.x
    if (!ctx.drag.moved && Math.abs(d) < 4) return
    if (!ctx.drag.moved) {
      ctx.drag.moved = true
      keep(ctx)
    }
    ctx.drag.a.x = Math.min(92, Math.max(8, Math.round(ctx.drag.start + (d / ctx.drag.width) * 100)))
    ctx.drag.el.style.setProperty('--x', ctx.drag.a.x + '%')
  })
  //drag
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
