import { updateSaveIndicator, note } from '../view/header'
import { type Editor } from '../core/context'
import { modal } from '../dialogs/modal'
import { esc, ic, btn } from '../view/controls'
import { validate } from '@shared/branches'
import { verify } from '../dialogs/dialogs'
import { type SaveStatus } from './storage'

export function saved(ctx: Editor, next: SaveStatus, reason?: string | null, code?: number) {
  if (ctx.signal.aborted) return
  const previous = ctx.status
  ctx.status = next
  if (ctx.staff) {
    ctx.saveError = reason || ''
    ctx.saveBlocked = [403, 404, 409].includes(code ?? 0)
  }
  if (previous !== ctx.status) updateSaveIndicator(ctx)
  if (reason) note(ctx, reason)
  else if (next === 'local') note(ctx, 'Đã giữ bản nháp trên máy. Nhấn Ctrl + S để thử lưu lại.')
  else if (next === 'error') note(ctx, 'Chưa lưu được. Hãy tải bản nháp JSON.')
}

export function save(ctx: Editor) {
  if (ctx.isNew) return saved(ctx, 'pending')
  if (ctx.saveBlocked) return
  ctx.saver.enqueue(ctx.doc)
}

export async function syncDraft(ctx: Editor) {
  if (ctx.saveBlocked) return false
  if (ctx.isNew || ctx.status === 'saved') return true
  if (ctx.status !== 'saving') save(ctx)
  return ctx.saver.flush()
}

export function showSaveError(ctx: Editor) {
  modal(
    ctx,
    'Kịch bản chưa được lưu',
    `<p>${esc(ctx.saveError || 'Hãy kiểm tra kết nối và thử lưu lại.')}</p>
    <p>Bạn có thể tải bản nháp JSON để giữ các thay đổi trên máy.</p>
    <a class="admin-help" target="_blank" rel="noopener" href="${esc(ctx.adminUrl)}">Mở trang quản trị trong thẻ mới ${ic('go', 16)}</a>`,
    btn('export', 'save', 'Tải bản nháp JSON', 'border') +
      (ctx.saveBlocked
        ? btn('dismiss', null, 'Đóng', 'purple')
        : btn('retry', 'redo', 'Thử lưu lại', 'purple')),
  )
}

export async function saveNow(ctx: Editor) {
  const saved = await syncDraft(ctx)
  if (ctx.signal.aborted) return
  if (saved) note(ctx, 'Đã lưu kịch bản.')
  else if (ctx.staff) showSaveError(ctx)
}

export async function leaveStudio(ctx: Editor, url: string) {
  if (ctx.status === 'pending' && !window.confirm('Kịch bản chưa lưu. Rời trang và bỏ thay đổi?')) return
  const saved = await syncDraft(ctx)
  if (ctx.signal.aborted) return
  if (saved) ctx.router.push(url)
  else showSaveError(ctx)
}

export async function launchGame(ctx: Editor) {
  if (validate(ctx.doc).length) {
    verify(ctx)
    return
  }
  if (ctx.staff) return leaveStudio(ctx, '/preview?preview=' + encodeURIComponent(ctx.staff.id) + '&from=studio')
  const saved = await syncDraft(ctx)
  if (ctx.signal.aborted) return
  if (saved) ctx.router.push('/preview?play=studio')
  else
    modal(
      ctx,
      'Chưa kết nối được với trò chơi',
      '<p>Hãy kiểm tra kết nối để lưu kịch bản trước khi chơi. Bạn vẫn có thể xem thử trong Studio.</p>',
      btn('dismiss', null, 'Đóng', 'border') + btn('play', 'play', 'Xem thử', 'purple'),
    )
}
