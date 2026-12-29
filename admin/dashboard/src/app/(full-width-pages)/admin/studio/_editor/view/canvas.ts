import { appearance, backdrop } from '@shared/artwork'
import { esc, btn, pill, ic } from './controls'
import { type Editor } from '../core/context'
import { cur, seq } from '../core/selection'
import { graph } from './graph'
import { type Scene } from '@shared/model'

export function sprite(ctx: Editor, a: Scene['cast'][number], active = false) {
  const image = appearance(ctx.doc.art, a.who)
  const photo = typeof image === 'string' ? 'background-image:var(--actor-' + a.who + ')' : '--pos:' + 50 * image + '%'
  const style = `--x:${a.x}%;--height:${a.size}%;bottom:${a.y ?? 0}%;transform:translateX(-50%) scaleX(${a.flip ? -1 : 1});${photo}`
  return `<span class="actor ${typeof image === 'string' ? 'uploaded' : ''} ${active ? 'chosen' : ''}" data-who="${a.who}" style="${style}" role="img" aria-label="${esc(ctx.names[a.who])}"></span>`
}

export function scenery(ctx: Editor, bg: number) {
  return backdrop(ctx.doc.art, bg) ? `style="background:var(--place-${bg}) center/cover no-repeat"` : ''
}

export function thumb(ctx: Editor, s: Scene) {
  return `<span class="thumb scenery bg${s.bg}" ${scenery(ctx, s.bg)}>${s.cast.map((a) => sprite(ctx, a)).join('')}</span>`
}

export function tools(ctx: Editor) {
  ctx.$('#tools').innerHTML =
    btn('list', 'scene', '', 'onlysmall border', 'Phân cảnh') +
    `<div class="segment">${btn('edit', 'pen', 'Biên tập', ctx.mode === 'edit' ? 'sel' : '')}${btn('map', 'flow', 'Sơ đồ nhánh', ctx.mode === 'map' ? 'sel' : '')}</div>
 <div class="grow"></div>${ctx.mode === 'edit' ? `<div class="segment devices">${btn('desktop', 'screen', '', ctx.phone ? '' : 'sel', 'Khung máy tính')}${btn('phone', 'phone', '', ctx.phone ? 'sel' : '', 'Khung điện thoại')}</div>${btn('config', 'pin', '', 'onlyright border', 'Chỉnh sửa cảnh')}` : btn('smaller', 'minus', '', '', 'Thu nhỏ') + btn('fit', 'fit', '', '', 'Vừa màn hình') + btn('bigger', 'add', '', '', 'Phóng to')}`
}

function artwork(ctx: Editor, s: Scene, play: boolean) {
  const actors = s.cast
    .map((actor) => sprite(ctx, actor, !play && ctx.tab === 'visual' && ctx.actor === actor.who))
    .join('')
  return `<div  ${scenery(ctx, s.bg)} class="scenery art bg${s.bg} ${play ? 'live' : ''}" ${play ? '' : 'data-do="backdrop"'}>${actors}</div>`
}

function dialogue(ctx: Editor, line: Scene['lines'][number], play: boolean) {
  const name = line.who === -1 ? ctx.doc.casting?.[-1]?.label || 'Người kể' : ctx.names[line.who]
  const text = line.text || (play ? '…' : 'Nhập lời thoại…')
  return `<div class="narrate" ${play ? '' : 'data-do="words"'}><strong>${esc(name)}</strong>${esc(text)}</div>`
}

export function frame(ctx: Editor, s: Scene, i: number, play = false) {
  const show = i === s.lines.length - 1
  const line = s.lines[i]
  const speaker = s.cast.find(actor => actor.who === line.who)
  const hasSpace = s.cast.every(actor => actor.x <= 29 || actor.x >= 71)
  const bubble = !play && !ctx.phone && line.who >= 0 && line.text.length <= 72 &&
    !line.text.includes('\n') && hasSpace
  return `<div class="frame ${ctx.phone ? 'mobile' : ''}">
 <div class="scene-stage ${bubble ? 'with-bubble' : ''} ${speaker && speaker.x < 50 ? 'speaker-left' : ''}">
   ${artwork(ctx, s, play)}
   ${dialogue(ctx, line, play)}
 </div>
 <div class="responses">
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
