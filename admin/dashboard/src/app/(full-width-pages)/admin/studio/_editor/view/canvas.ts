import { esc, btn, pill, ic } from './controls'
import { type Editor } from '../core/context'
import { cur, seq } from '../core/selection'
import { graph } from './graph'
import { type Scene } from '@shared/model'

export function sprite(ctx: Editor, a: Scene['cast'][number], active = false) {
  return `<span class="actor ${active ? 'chosen' : ''}" data-who="${a.who}" style="--x:${a.x}%;--height:${a.size}%;--pos:${50 * a.who}%" role="img" aria-label="${esc(ctx.names[a.who])}"></span>`
}

export function thumb(ctx: Editor, s: Scene) {
  return `<span class="thumb scenery bg${s.bg}">${s.cast.map((a) => sprite(ctx, a)).join('')}</span>`
}

export function tools(ctx: Editor) {
  ctx.$('#tools').innerHTML =
    btn('list', 'scene', '', 'onlysmall border', 'Phân cảnh') +
    `<div class="segment">${btn('edit', 'pen', 'Biên tập', ctx.mode === 'edit' ? 'sel' : '')}${btn('map', 'flow', 'Sơ đồ nhánh', ctx.mode === 'map' ? 'sel' : '')}</div>
 <div class="grow"></div>${ctx.mode === 'edit' ? `<div class="segment devices">${btn('desktop', 'screen', '', ctx.phone ? '' : 'sel', 'Khung máy tính')}${btn('phone', 'phone', '', ctx.phone ? 'sel' : '', 'Khung điện thoại')}</div>${btn('config', 'pin', '', 'onlyright border', 'Chỉnh sửa cảnh')}` : btn('smaller', 'minus', '', '', 'Thu nhỏ') + btn('fit', 'fit', '', '', 'Vừa màn hình') + btn('bigger', 'add', '', '', 'Phóng to')}`
}

export function artwork(ctx: Editor, s: Scene, i: number, play = false) {
  const l = s.lines[i],
    who = l.who,
    person = s.cast.find((a) => a.who === who)
  const long =
      l.text.length > (who === -1 ? 44 : ctx.phone || window.innerWidth < 560 ? 48 : 74) ||
      s.cast.some((a) => Math.abs(50 - a.x) < 18),
    dir = person ? (person.x >= 50 ? 'r' : 'l') : 'n'
  return `<div class="scenery art bg${s.bg} ${play ? 'live' : ''}" ${play ? '' : 'data-do="backdrop"'}>${s.cast.map((a) => sprite(ctx, a, !play && ctx.tab === 'visual' && ctx.actor === a.who)).join('')}
 ${!long ? `<div class="speech ${dir}" ${play ? '' : 'data-do="words"'}>${who !== -1 ? `<strong>${esc(ctx.names[who])}</strong>` : ''}<span>${esc(l.text || (play ? '…' : 'Nhập lời thoại…'))}</span></div>` : ''}</div>
 ${long ? `<div class="narrate" ${play ? '' : 'data-do="words"'}>${who !== -1 ? `<b>${esc(ctx.names[who])} </b>` : ''}${esc(l.text)}</div>` : ''}`
}

export function frame(ctx: Editor, s: Scene, i: number, play = false) {
  const show = i === s.lines.length - 1
  return `<div class="frame ${ctx.phone ? 'mobile' : ''}">${artwork(ctx, s, i, play)}<div class="responses">
 ${
   show && s.type === 'choice'
     ? `<h3 ${play ? '' : 'data-do="question"'}>${esc(s.question || 'Nhập câu hỏi…')}</h3>
 ${s.options.map((o, j) => `<button class="answer" data-do="${play ? 'choose' : 'option'}:${j}">${pill(j)}<span>${esc(o.text || 'Nhập phương án…')}</span>${ic('right', 17)}</button>`).join('')}`
     : show && s.type === 'end'
       ? `<p>Bạn có thể suy nghĩ trong đầu hoặc bỏ qua câu hỏi này.</p><div class="row">${btn(play ? 'handover' : 'words', null, 'Tiếp tục', 'purple')}${btn(play ? 'handover' : 'words', null, 'Bỏ qua câu hỏi', 'border')}</div>`
       : `<div class="row"><span class="muted">${i + 1} / ${s.lines.length} lượt thoại</span>${btn(play ? 'advance' : i < s.lines.length - 1 ? 'moreline' : 'links', 'next', 'Tiếp tục', 'purple')}</div>`
 }
 </div></div>`
}

export function canvas(ctx: Editor) {
  const s = cur(ctx)
  if (ctx.mode === 'map') {
    graph(ctx)
    return
  }
  ctx.$('#desk').className = ''
  ctx.$('#desk').innerHTML =
    `<div class="work ${ctx.phone ? 'narrow' : ''}"><div class="scene-title"><span class="eyebrow">Cảnh ${seq(ctx, ctx.id)}</span><button data-do="rename" title="Đổi tên hoặc loại cảnh"><strong>${esc(s.title || 'Chưa đặt tên')}</strong>${ic('pen', 15)}</button><div class="grow"></div>
 ${btn('preview', 'play', '', 'mini', 'Xem thử từ cảnh này')}${btn('duplicate', 'copy', '', 'mini', 'Nhân bản cảnh')}${btn('metadata', 'more', '', 'mini', 'Tùy chọn cảnh')}</div>
 <div id="frame">${frame(ctx, s, ctx.line)}</div>
 <div class="hint">${s.lines.length > 1 ? `<div class="pager">${btn('lessline', 'left', '', '', 'Thoại trước', !ctx.line ? 'disabled' : '')} Lượt thoại ${ctx.line + 1} / ${s.lines.length} ${btn('moreline', 'right', '', '', 'Thoại sau', ctx.line === s.lines.length - 1 ? 'disabled' : '')}</div>` : ic('move', 16) + 'Kéo nhân vật để đổi vị trí · Chọn chi tiết để chỉnh sửa'}</div>
 </div>`
}

export function redraw(ctx: Editor) {
  if (ctx.mode === 'edit' && ctx.$('#frame')) ctx.$('#frame').innerHTML = frame(ctx, cur(ctx), ctx.line)
  else if (ctx.mode === 'map') graph(ctx)
}
