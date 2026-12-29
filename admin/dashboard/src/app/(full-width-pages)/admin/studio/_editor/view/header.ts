import { type Editor } from '../core/context'
import { ic, esc, btn } from './controls'

export function note(ctx: Editor, v: string) {
  if (ctx.signal.aborted) return
  let el = ctx.$('#toast')
  el.textContent = v
  el.classList.add('on')
  clearTimeout(ctx.timer)
  ctx.timer = setTimeout(() => el.classList.remove('on'), 2900)
}

export function updateSaveIndicator(ctx: Editor) {
  const indicator = ctx.$('#bar .save')
  if (!indicator) return
  const icon = ctx.status === 'saved' ? 'saved' : ctx.isNew || ctx.status === 'saving' ? 'save' : 'warn'
  indicator.className = 'save ' + ctx.status
  indicator.title = ctx.saveError || 'Lưu kịch bản (Ctrl + S)'
  const label = ctx.status === 'saved' && !ctx.staff ? 'Đã lưu bản thử chung' : ctx.statusText[ctx.status]
  indicator.setAttribute('aria-label', label + '. ' + indicator.title)
  indicator.innerHTML = ic(icon, 16) + '<span>' + label + '</span>'
  ctx.$<HTMLButtonElement>('#bar [data-do="undo"]').disabled = !ctx.undo.length
  ctx.$<HTMLButtonElement>('#bar [data-do="redo"]').disabled = !ctx.redo.length
}

export function header(ctx: Editor) {
  ctx.$('#studio-actions').innerHTML =
    `<button class="project" data-do="library" aria-haspopup="dialog" title="Chọn hoặc tạo kịch bản"><strong>${esc(ctx.doc.title)}</strong>${ic('down', 16)}</button>
 <button class="save" data-do="save" aria-live="polite"></button>
 <div class="grow"></div><div class="pair">${btn('undo', 'undo', '', '', 'Hoàn tác (Ctrl Z)', ctx.undo.length ? '' : 'disabled')}${btn('redo', 'redo', '', '', 'Làm lại (Ctrl Shift Z)', ctx.redo.length ? '' : 'disabled')}</div>
 ${btn('check', 'checkList', '<span>Kiểm tra</span>', 'border test', 'Kiểm tra kịch bản')}
 ${ctx.staff
   ? btn('submit', 'next', '<span>Gửi duyệt</span>', 'border workflow', 'Gửi duyệt')
   : btn('draft', 'save', '<span>Lưu bản nháp</span>', 'border workflow', 'Lưu bản nháp')}
 ${btn(ctx.doc.chapters ? 'launch' : 'play', 'play', '<span>Xem thử</span>', 'purple', 'Xem thử')}`
  updateSaveIndicator(ctx)
}
