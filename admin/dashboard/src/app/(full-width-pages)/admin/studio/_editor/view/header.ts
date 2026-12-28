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
  const icon = ctx.status === 'saved' ? 'saved' : ctx.status === 'saving' ? 'save' : 'warn'
  indicator.className = 'save ' + ctx.status
  indicator.title = ctx.saveError || 'Lưu kịch bản (Ctrl + S)'
  indicator.innerHTML = ic(icon, 16) + '<span>' + ctx.statusText[ctx.status] + '</span>'
  ctx.$<HTMLButtonElement>('#bar [data-do="undo"]').disabled = !ctx.undo.length
  ctx.$<HTMLButtonElement>('#bar [data-do="redo"]').disabled = !ctx.redo.length
}

export function header(ctx: Editor) {
  ctx.$('#bar').innerHTML =
    `<a class="brand" aria-label="Về trang chủ 12 Giây" title="Về trang chủ 12 Giây" href="/" ${ctx.staff ? 'data-do="home"' : ''}><svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true"><path fill="#6544de" d="M2 8q0-3 3-2l13 6v24L4 29Q2 28 2 26Z"/><path fill="#9775ff" d="m9 4 12 5 10-6v6L20 16 9 11z"/><path fill="#5431c9" d="M38 8q0-3-3-2l-15 8v22l16-7q2-1 2-3Z"/><path fill="#fff" d="M28 12q0 6-5 7 5 1 5 7 1-6 6-7-5-1-6-7"/></svg><strong>12 Giây <span>Studio</span></strong></a>
 <a class="btn soft admin-link" href="${esc(ctx.adminUrl)}" aria-label="${ctx.staff ? 'Lưu và về quản trị' : 'Mở trang quản trị'}" title="${ctx.staff ? 'Lưu và về quản trị' : 'Mở trang quản trị'}" ${ctx.staff ? 'data-do="admin"' : ''}>${ic(ctx.staff ? 'left' : 'people')}<span>${ctx.staff ? 'Về quản trị' : 'Quản trị'}</span></a>
 <button class="project" data-do="project" title="Quản lý kịch bản"><strong>${esc(ctx.doc.title)}</strong>${ic('down', 16)}</button>
 <button class="save" data-do="save" aria-live="polite"></button>
 <div class="grow"></div><div class="pair">${btn('undo', 'undo', '', '', 'Hoàn tác (Ctrl Z)', ctx.undo.length ? '' : 'disabled')}${btn('redo', 'redo', '', '', 'Làm lại (Ctrl Shift Z)', ctx.redo.length ? '' : 'disabled')}</div>
 ${btn('check', 'checkList', '<span>Kiểm tra</span>', 'border test', 'Kiểm tra kịch bản')}${ctx.doc.chapters
   ? btn('launch', 'play', '<span>Thử hai vai</span>', 'purple', 'Lưu và chơi thử các chương với cả hai vai')
   : btn('play', 'play', '<span>Xem thử</span>', 'purple', 'Xem thử từ đầu') +
     btn('launch', 'go', '<span>Vào game</span>', 'border launch', 'Lưu và mở trong trò chơi')}`
  updateSaveIndicator(ctx)
}
