import { modal, cancel } from './modal'
import { esc, btn, ic } from '../view/controls'
import { type Editor } from '../core/context'
import { validate } from '@shared/branches'
import { list, seq } from '../core/selection'

export function project(ctx: Editor) {
  modal(
    ctx,
    ctx.staff ? 'Kịch bản · Phiên bản ' + ctx.staff.revision : ctx.isNew ? 'Kịch bản mới' : 'Bản thử chung',
    `<label class="field">Tên kịch bản<input id="title" value="${esc(ctx.doc.title)}" maxlength="88"></label>
 ${ctx.staff?.note ? `<p class="result issues">Góp ý từ người duyệt<br>${esc(ctx.staff.note)}</p>` : ''}
 <p>${ctx.status === 'saved' || ctx.status === 'saving' ? 'Kịch bản được tự động lưu trên máy chủ.' : ctx.statusText[ctx.status] + '.'} Tải tệp JSON để chuyển sang máy khác hoặc giữ một phiên bản riêng.</p>
 <div class="fileactions">${btn('export', 'save', 'Tải bản nháp JSON', 'border')}${btn('import', 'open', 'Mở tệp JSON', 'border')}${btn('blank', 'add', 'Đặt lại trang trắng', 'border')}${btn('sample:minh', 'book', 'Chiếc ghế xanh · Minh', 'border')}${btn('sample:an', 'book', 'Chiếc ghế xanh · An', 'border')}</div>`,
    cancel() + btn('title', null, 'Lưu tên', 'purple'),
  )
}

export function guide(ctx: Editor) {
  modal(
    ctx,
    'Hướng dẫn phụ huynh',
    `<p>Ba gợi ý dành cho phụ huynh sau khi trẻ bàn giao thiết bị. Chỉ trò chuyện khi cả hai sẵn sàng.</p>${ctx.doc.guide.map((t, i) => `<label class="field">${i + 1}. ${ctx.guideNames[i]}<textarea id="guide${i}" rows="3" maxlength="500">${esc(t)}</textarea></label>`).join('')}`,
    cancel() + btn('saveguide', null, 'Lưu hướng dẫn', 'purple'),
  )
}

export function verify(ctx: Editor) {
  const issues = validate(ctx.doc)
  modal(
    ctx,
    'Kiểm tra kịch bản',
    `<div class="result ${issues.length ? 'issues' : ''}">${ic(issues.length ? 'warn' : 'saved', 23)}<strong>${issues.length ? issues.length + ' điểm cần xem lại' : list(ctx).length + ' cảnh đã kết nối đầy đủ'}</strong></div>
 ${issues.map((x) => `<button class="problem" data-do="fix:${x.id}:${x.area}"><b>${x.id ? seq(ctx, x.id) : 'PH'}</b><span>${esc(x.msg)}</span>${ic('right', 16)}</button>`).join('')}
 <p>Kiểm tra trường trống, số phương án, đường đi từ cảnh đầu và đường đến phần suy ngẫm. Nội dung vẫn cần chuyên gia rà soát.</p>`,
    btn('map', 'flow', 'Sơ đồ nhánh', 'border') + btn('play', 'play', 'Xem thử', 'purple'),
  )
}
