import { cur, seq, list } from '../core/selection'
import { modal, cancel, closeModal } from './modal'
import { esc, letter, pad, btn, clone } from '../view/controls'
import { kinds } from '@shared/schema'
import { option } from '../view/fields'
import { type Editor } from '../core/context'
import { note } from '../view/header'
import { scene } from '@shared/document'
import { keep } from '../core/history'
import { save } from '../data/persistence'
import { go, editTab } from '../core/navigation'
import { type SceneKind } from '@shared/model'

export function sceneForm(ctx: Editor, k = 'metadata', from = -2) {
  const s = cur(ctx),
    create = k === 'new',
    initial = create ? (from >= 0 ? 'effect' : 'talk') : s.type
  modal(
    ctx,
    create ? 'Thêm cảnh' : 'Thông tin cảnh ' + seq(ctx, ctx.id),
    `<label class="field">Tên cảnh<input id="stitle" maxlength="64" placeholder="Ví dụ: Minh gặp cô giáo" value="${create ? '' : esc(s.title)}"></label>
 <label class="field">Loại cảnh<select id="stype">${Object.keys(kinds)
   .map((t) => option(t, kinds[t as SceneKind][0], initial))
   .join('')}</select></label>
 ${
   create
     ? `<label class="row inherit"><input type="checkbox" checked id="inherit">Dùng lại nền và nhân vật của cảnh ${seq(ctx, ctx.id)}</label><p>${from >= 0 ? 'Tự nối phương án ' + letter(from) + ' đến cảnh mới.' : from === -1 ? (s.to ? 'Chèn giữa cảnh này và cảnh đích hiện tại.' : 'Nối tự động từ cảnh ' + seq(ctx, ctx.id) + ' đến cảnh mới.') : 'Bạn có thể nối cảnh mới trong phần Lựa chọn hoặc Nối cảnh.'}</p>`
     : `<label class="field">Vị trí trong danh sách<select id="position">${list(ctx)
         .map((e, i) => option(i, i === 0 ? '01 · Mở đầu' : pad(i + 1), list(ctx).indexOf(s)))
         .join(
           '',
         )}</select></label><p>Thứ tự danh sách không thay đổi các liên kết. Cảnh 01 luôn mở đầu câu chuyện.</p>`
 }`,
    (!create && list(ctx).length > 1 ? btn('delete', 'trash', 'Xóa cảnh', 'danger') : '') +
      cancel() +
      btn(create ? 'create:' + from : 'apply', null, create ? 'Tạo cảnh' : 'Áp dụng', 'purple'),
  )
  ctx.$('#stitle').focus()
}

export function freshId(ctx: Editor) {
  return Math.max(...list(ctx).map((s) => s.id)) + 1
}

export function addScene(ctx: Editor, duplicate = false, from = -2) {
  if (list(ctx).length >= 150) return note(ctx, 'Bản mẫu hỗ trợ tối đa 150 cảnh.')
  const s = cur(ctx),
    n = freshId(ctx),
    idx = list(ctx).indexOf(s) + 1
  let v = duplicate
    ? clone(s)
    : scene(
        n,
        ctx.$<HTMLInputElement>('#stitle').value.trim() || 'Cảnh mới',
        ctx.$<HTMLSelectElement>('#stype').value as SceneKind,
        ctx.$<HTMLInputElement>('#inherit').checked ? s.bg : 0,
        [],
        [[-1, '']],
      )
  if (duplicate) {
    v.id = n
    v.title += ' (bản sao)'
  } else {
    if (ctx.$<HTMLInputElement>('#inherit').checked) v.cast = clone(s.cast)
    if (v.type === 'choice') v.options = [0, 1, 2].map(() => ({ text: '', to: 0 }))
    if (from === -1 && v.type !== 'choice' && v.type !== 'end') v.to = s.to
    if (from >= 0 && v.type === 'effect') v.to = list(ctx).find((e) => e.type === 'end')?.id || 0
  }
  keep(ctx)
  list(ctx).splice(idx, 0, v)
  if (from >= 0) s.options[from].to = n
  if (from === -1) s.to = n
  closeModal(ctx)
  save(ctx)
  go(ctx, n)
  if (!duplicate) {
    editTab(ctx, 'voice', 'word:0')
  }
}
