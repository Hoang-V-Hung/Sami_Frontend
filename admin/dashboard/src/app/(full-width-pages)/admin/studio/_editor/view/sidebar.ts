import { ic, btn, esc } from './controls'
import { kinds } from '@shared/schema'
import { list, seq } from '../core/selection'
import { thumb } from './canvas'
import { type Editor } from '../core/context'
import { type Scene } from '@shared/model'

export function badge(s: Scene) {
  return `<span class="meta ${s.type}">${ic(kinds[s.type][1], 14)}${kinds[s.type][0]}</span>`
}

export function sidebar(ctx: Editor) {
  const scroll = ctx.$('#scenes')?.scrollTop || 0
  ctx.$('#left').innerHTML =
    `<div class="row strip"><h2>Phân cảnh <small>${list(ctx).length}</small></h2>${btn('new', 'add', '', 'soft', 'Thêm cảnh')}${btn('close-pane', 'close', '', 'onlysmall', 'Đóng danh sách')}</div>
 <div id="scenes">${list(ctx)
   .map(
     (s) =>
       `<button class="tile ${s.id === ctx.id ? 'active' : ''}" data-do="scene:${s.id}"><span class="number">${seq(ctx, s.id)}</span>${thumb(ctx, s)}<span class="tiletext"><strong>${esc(s.title || 'Chưa đặt tên')}</strong>${badge(s)}</span></button>`,
   )
   .join('')}
 ${btn('new', 'add', 'Thêm cảnh', 'dashed wide')}
 ${ctx.isNew ? btn('templates', 'book', 'Dùng mẫu', 'soft wide') : ''}</div>
 <button class="parent" data-do="guide">${ic('book', 20)}<strong>Hướng dẫn phụ huynh</strong>${ic('right', 16)}</button>`
  ctx.$('#scenes').scrollTop = scroll
}
