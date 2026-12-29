import { stopSpeech } from '../preview/speech'
import { esc, btn } from '../view/controls'
import { type Editor } from '../core/context'

export function modal(ctx: Editor, title: string, body: string, foot = '', cls = '') {
  stopSpeech(ctx)
  ctx.dlg.className = cls
  ctx.dlg.innerHTML = `<div class="row pophead"><h2 id="dialog-title">${esc(title)}</h2>${btn('dismiss', 'close', '', '', 'Đóng')}</div><div class="popbody">${body}</div>${foot ? '<div class="actions">' + foot + '</div>' : ''}`
  if (!ctx.dlg.open) ctx.dlg.showModal()
}

export function closeModal(ctx: Editor) {
  stopSpeech(ctx)
  if (ctx.dlg.inert) return
  ctx.dlg.close()
  ctx.dlg.innerHTML = ''
  ctx.player = null
}

export function cancel() {
  return btn('dismiss', null, 'Hủy', 'border')
}
