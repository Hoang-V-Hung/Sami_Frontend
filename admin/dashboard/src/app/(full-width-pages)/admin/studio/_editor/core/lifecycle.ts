import { guardHistory } from '@/lib/guardHistory'
import { bindActions } from '../actions/actions'
import { bindInputs } from '../actions/inputs'
import { bindImport } from '../data/files'
import { bindDrag } from '../actions/drag'
import { closeModal, modal } from '../dialogs/modal'
import { pane, go } from './navigation'
import { restore, keep } from './history'
import { stopSpeech } from '../preview/speech'
import { graph } from '../view/graph'
import { redraw } from '../view/canvas'
import { render } from '../view/render'
import { btn } from '../view/controls'
import { list } from './selection'
import { note } from '../view/header'
import { type Editor } from './context'

export function start(ctx: Editor) {
  bindActions(ctx)
  bindInputs(ctx)
  bindImport(ctx)
  bindDrag(ctx)
  ctx.listen(ctx.dlg, 'cancel', (e) => {
    e.preventDefault()
    closeModal(ctx)
  })
  ctx.listen(document, 'keydown', (e) => {
    if (ctx.dlg.open || document.getElementById('voice-library')) return
    if (e.key === 'Escape') pane(ctx)
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault()
      ctx.$('#bar .save').click()
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.target.matches('textarea,input')) {
      e.preventDefault()
      if (e.shiftKey) restore(ctx, ctx.redo, ctx.undo)
      else restore(ctx, ctx.undo, ctx.redo)
    }
  })
  if (ctx.staff || ctx.isNew) {
    const stopGuard = guardHistory(() => {
      if (ctx.status === 'saved' || ctx.status === 'new') return true
      return window.confirm('Kịch bản chưa lưu xong. Bạn vẫn muốn rời trang?')
    })
    ctx.signal.addEventListener('abort', stopGuard, { once: true })
    ctx.listen(window, 'beforeunload', (event) => {
      if (ctx.status === 'saved' || ctx.status === 'new') return
      if (ctx.status === 'saving') ctx.saver.flush()
      event.preventDefault()
      event.returnValue = true
    })
  }
  ctx.listen(window, 'pagehide', () => {
    stopSpeech(ctx)
    if (ctx.status === 'saving') ctx.saver.flush()
  })
  ctx.listen(window, 'resize', () => {
    if (ctx.mode === 'map') graph(ctx)
    else redraw(ctx)
  })
  ctx.signal.addEventListener(
    'abort',
    () => {
      clearTimeout(ctx.timer)
      clearTimeout(ctx.dragTimer)
      stopSpeech(ctx)
      if (ctx.status === 'saving') void ctx.saver.flush()
      document.getElementById('voice-library')?.remove()
      if (ctx.dlg.open) ctx.dlg.close()
      ctx.dlg.replaceChildren()
      delete ctx.root.dataset.pane
      ctx.$('#toast')?.classList.remove('on')
    },
    { once: true },
  )
  render(ctx)

  if (ctx.initial.recovery) {
    modal(
      ctx,
      'Tìm thấy bản nháp trên máy',
      '<p>Bản nháp trên máy chưa được đồng bộ với máy chủ. Bạn muốn dùng bản nào?</p>',
      btn('server', null, 'Dùng bản trên máy chủ', 'border') +
        btn('recover', null, 'Mở bản trên máy', 'purple'),
    )
    ctx.$('[data-do="recover"]').onclick = () => {
      keep(ctx)
      ctx.doc = ctx.initial.recovery!
      ctx.status = 'local'
      closeModal(ctx)
      go(ctx, list(ctx)[0].id)
      note(ctx, 'Nhấn Ctrl + S để lưu bản nháp này lên máy chủ.')
    }
    ctx.$('[data-do="server"]').onclick = () => {
      ctx.initial.useServer?.()
      closeModal(ctx)
    }
  }
}
