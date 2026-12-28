import { ic, letter, btn, pill, pad, esc } from './controls'
import { option, field } from './fields'
import { list, seq, find, cur } from '../core/selection'
import { type Editor } from '../core/context'
import { sprite } from './canvas'
import { type Scene } from '@shared/model'

function target(ctx: Editor, to: number, i = -1) {
  return `<div class="destination">${ic('fork', 17)}<select data-field="to:${i}" aria-label="Cảnh đích ${i >= 0 ? letter(i) : ''}">${option(0, 'Chọn cảnh đích', to)}${list(
    ctx,
  )
    .filter((s) => s.id !== ctx.id)
    .map((s) => option(s.id, seq(ctx, s.id) + ' · ' + s.title, to))
    .join(
      '',
    )}${option(-1, '＋ Tạo cảnh đích mới', to)}</select>${btn('scene:' + to, 'go', '', 'mini', 'Mở cảnh đích', find(ctx, to) ? '' : 'disabled')}</div>`
}

function linkPanel(ctx: Editor, s: Scene) {
  const chapter = ctx.doc.chapters?.find(c => c.start === s.id)
  if (chapter) {
    return '<h3>Hai góc nhìn</h3><p>Người chơi chọn vai sau phần mở đầu và có thể đổi vai trong từng chương.</p>' +
      [chapter.minh, chapter.an].map((id, i) => btn('scene:' + id, 'people',
        esc(ctx.names[i]) + ' · ' + esc(find(ctx, id)?.title || 'Thiếu cảnh'), 'border wide')).join('')
  }
  if (s.type === 'end')
    return `<h3>Kết thúc tình huống</h3><p>Trẻ có thể suy ngẫm hoặc bỏ qua câu hỏi. Cả hai cách đều dẫn đến bước bàn giao thiết bị cho phụ huynh.</p>${btn('words', 'pen', 'Sửa câu hỏi', 'border wide')}${btn('guide', 'book', 'Hướng dẫn phụ huynh', 'border wide')}`
  if (s.type !== 'choice')
    return `<h3>Sau lượt thoại cuối</h3><p>Khi người chơi nhấn “Tiếp tục”, câu chuyện chuyển sang cảnh dưới đây.</p>${target(ctx, s.to)}${btn('insert', 'add', 'Chèn cảnh tiếp theo', 'dashed wide')}`
  return `<label class="field">Câu hỏi${field('question', s.question, 'Câu hỏi cho trẻ', 0, 105)}</label>
 <div class="row toplabel"><strong>Phương án</strong><small>${s.options.length} lựa chọn</small></div>
 ${s.options.map((o, i) => `<div class="editCard"><div class="entry">${pill(i)}${field('answer:' + i, o.text, 'Phương án ' + letter(i), 2, 180)}${btn('remove-option:' + i, 'trash', '', 'mini del', 'Xóa phương án')}</div>${target(ctx, o.to, i)}</div>`).join('')}
 ${s.options.length < 6 ? btn('add-option', 'add', 'Thêm phương án', 'dashed wide') : ''}`
}

function voicePanel(ctx: Editor, s: Scene) {
  const hint = ctx.doc.chapters && s.type === 'effect'
    ? '<p>Giữ ba dòng cuối theo thứ tự suy nghĩ của ' + esc(ctx.names[0]) + ', suy nghĩ của ' +
      esc(ctx.names[1]) + ' và lời kể chuyển cảnh. Chèn lời thoại trước ba dòng này.</p>'
    : ctx.doc.chapters && s.type === 'choice' ? '<p>Nhập một dòng suy nghĩ của vai này trước khi người chơi chọn.</p>' : ''
  return `${btn('voices', 'speaker', 'Thư viện giọng nói', 'border wide')}
   ${hint}
   <div class="row"><strong>Lượt thoại</strong><small>${s.lines.length}</small></div>
 ${s.lines
   .map(
     (
       l,
       i,
     ) => `<div class="editCard ${ctx.line === i ? 'focus' : ''}"><div class="row compact">${btn('turn:' + i, null, pad(i + 1), 'mini', 'Xem lượt thoại')}<select data-field="who:${i}" aria-label="Người nói lượt ${i + 1}">${[-1, 0, 1, 2].map((w) => option(w, ctx.names[w] || 'Lời dẫn', l.who)).join('')}</select>${btn('up:' + i, 'up', '', 'mini', 'Đưa lên', i ? '' : 'disabled')}${btn('down:' + i, 'down', '', 'mini', 'Đưa xuống', i === s.lines.length - 1 ? 'disabled' : '')}${btn('delete-line:' + i, 'trash', '', 'mini', 'Xóa thoại', s.lines.length === 1 ? 'disabled' : '')}</div>
 ${field('word:' + i, l.text, 'Nội dung lượt thoại ' + (i + 1), 3, 320)}${btn('speak:' + i, 'speaker', 'Nghe thử', 'soft listen', 'Nghe thử lượt thoại ' + (i + 1))}</div>`,
   )
   .join('')}
 ${btn('new-line', 'add', 'Thêm lượt thoại', 'dashed wide')}
 <p class="muted">Các lượt thoại dùng chung bối cảnh và nhân vật. Sau lượt cuối, người chơi mới thấy lựa chọn hoặc nút chuyển cảnh.</p>`
}

function visualPanel(ctx: Editor, s: Scene) {
  const a = s.cast.find((a) => a.who === ctx.actor)
  return `<strong>Phông nền</strong><div class="bglist">${ctx.bgNames.map((v, i) => `<button data-do="bg:${i}" class="${s.bg === i ? 'picked' : ''}"><span class="scenery bg${i}"></span>${v}</button>`).join('')}</div>
 <strong>Nhân vật trong cảnh</strong>${ctx.names
   .map((n, i) => {
     let on = s.cast.some((a) => a.who === i)
     return `<div class="cast ${i === ctx.actor ? 'picked' : ''}"><button data-do="person:${i}"><span class="avatar">${sprite(ctx, { x: 50, size: 150, who: i })}</span>${esc(n)}</button>${btn(on ? 'hide:' + i : 'person:' + i, on ? 'minus' : 'add', '', on ? '' : 'soft', on ? 'Ẩn nhân vật' : 'Thêm vào cảnh')}</div>`
   })
   .join('')}
 ${
   a
     ? `<div class="controls"><strong>${esc(ctx.names[ctx.actor])}</strong>${(
         [
           ['x', 'Vị trí ngang', 8, 92],
           ['size', 'Kích thước', 44, 104],
         ] as const
       )
         .map(
           ([k, t, min, max]) =>
             `<label>${t}<output>${a[k]}%</output><input data-field="range:${k}" type="range" min="${min}" max="${max}" value="${a[k]}"></label>`,
         )
         .join('')}</div>`
     : ''
 }`
}

export function panel(ctx: Editor, reset = false) {
  const s = cur(ctx),
    sc = reset ? 0 : ctx.$('#props')?.scrollTop || 0
  ctx.$('#right').innerHTML =
    `<div class="row strip"><h2>Chỉnh sửa cảnh</h2>${btn('metadata', 'more', '', '', 'Tên, loại và thứ tự cảnh')}${btn('close-pane', 'close', '', 'onlyright', 'Đóng bảng sửa')}</div>
 <div class="tabs">${[
   ['visual', 'Hình ảnh', 'image'],
   ['voice', 'Lời thoại', 'chat'],
   ['links', s.type === 'choice' ? 'Lựa chọn' : s.type === 'end' ? 'Kết thúc' : 'Nối cảnh', 'flow'],
 ]
   .map(([k, t, i]) => btn('tab:' + k, i, t, ctx.tab === k ? 'on' : ''))
   .join('')}</div>
 <div id="props">${ctx.tab === 'links' ? linkPanel(ctx, s) : ctx.tab === 'voice' ? voicePanel(ctx, s) : visualPanel(ctx, s)}</div>`
  ctx.$('#props').scrollTop = sc
}
