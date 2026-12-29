import { closeModal, modal } from '../dialogs/modal'
import { pane, go, editTab } from '../core/navigation'
import { render } from '../view/render'
import { graph } from '../view/graph'
import { tools, canvas } from '../view/canvas'
import { play, showPlay } from '../preview/preview'
import { list, find } from '../core/selection'
import { ic, btn, esc } from '../view/controls'
import { verify, guide } from '../dialogs/dialogs'
import { sceneForm } from '../dialogs/scenes'
import { change } from '../core/history'
import { type Editor } from '../core/context'

export function previewAction(ctx: Editor, k: string, y: string, i: number) {
  switch (k) {
    case 'map':
    case 'edit':
      closeModal(ctx)
      pane(ctx)
      ctx.mode = k
      ctx.zoom = 1
      render(ctx)
      break
    case 'fit':
    case 'smaller':
    case 'bigger':
      ctx.zoom = k === 'fit' ? 1 : Math.min(2.4, Math.max(0.4, ctx.zoom + (k === 'smaller' ? -0.2 : 0.2)))
      graph(ctx, k === 'fit')
      break
    case 'phone':
    case 'desktop':
      ctx.phone = k === 'phone'
      tools(ctx)
      canvas(ctx)
      break
    case 'preview':
      pane(ctx)
      play(ctx, ctx.id)
      break
    case 'play':
      pane(ctx)
      play(ctx, list(ctx)[0].id)
      break
    case 'advance':
      if (ctx.player!.line < find(ctx, ctx.player!.id)!.lines.length - 1) {
        ctx.player!.line++
        showPlay(ctx)
      } else play(ctx, find(ctx, ctx.player!.id)!.to)
      break
    case 'choose':
      play(ctx, find(ctx, ctx.player!.id)!.options[i].to)
      break
    case 'handover':
      modal(
        ctx,
        'Bàn giao thiết bị',
        '<div class="center">' +
          ic('people', 42) +
          '<h2>Cảm ơn bạn đã tham gia!</h2><p>Bạn có thể đưa thiết bị cho bố mẹ khi đã sẵn sàng.</p>' +
          btn('parent', 'book', 'Tôi là phụ huynh', 'purple') +
          '</div>',
      )
      break
    case 'parent':
      modal(
        ctx,
        'Gợi ý trò chuyện cùng con',
        ctx.doc.guide.map((t, j) => `<h3>${j + 1}. ${ctx.guideNames[j]}</h3><p>${esc(t)}</p>`).join(''),
        btn('play', 'undo', 'Thử lại', 'border') + btn('dismiss', 'check', 'Kết thúc', 'purple'),
      )
      break
    case 'check':
      verify(ctx)
      break
    case 'fix':
      closeModal(ctx)
      if (!i) {
        guide(ctx)
        break
      }
      go(ctx, i)
      if (y === 'map') {
        ctx.mode = 'map'
        render(ctx)
      } else if (y === 'metadata') sceneForm(ctx)
      else editTab(ctx, y)
      break
    case 'guide':
      pane(ctx)
      guide(ctx)
      break
    case 'saveguide':
      change(ctx, () => {
        ctx.doc.guide = ctx.guideNames.map((_, j) => ctx.$<HTMLInputElement>('#guide' + j).value)
        closeModal(ctx)
      })
      break
  }
}
