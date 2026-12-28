import { setVoiceSession, playLine, stopLine } from '@/voice/player.js'
import { openVoiceLibrary } from '@/voice/library.js'
import { staffRequest, staffHeaders, signInAgain } from '@/lib/staff'
import { ic, btn, pill, esc, letter, pad, clone } from './controls.js'
import { kinds, valid } from '@shared/schema.js'
import { edges, validate } from '@shared/branches.js'
import { example, scene } from '@shared/example.js'
import { loadDraft, createSaver } from './storage.js'
import { loadProject, projectError } from './project.js'

/**
 * @param {HTMLElement} root
 * @param {AbortSignal} signal
 */
export async function initStudio(root, signal) {
  setVoiceSession(staffHeaders)
  const projectId = new URLSearchParams(location.search).get('project')
  let initial
  try {
    if (!projectId) {
      const { user } = await staffRequest('')
      if (user.role === 'reviewer')
        throw new Error('Chỉ biên tập viên và quản trị viên được chỉnh sửa kịch bản.')
    }
    initial = projectId === null ? await loadDraft(signal) : await loadProject(projectId, staffRequest)
  } catch (error) {
    if (error.status === 401) {
      signInAgain()
      return
    }
    throw new Error(projectError(error))
  }
  if (!signal.aborted) mountStudio(initial, root, signal)
}

function mountStudio(initial, root, signal) {
  const staff = initial.project
  const adminUrl = staff ? '/admin?project=' + encodeURIComponent(staff.id) : '/admin'
  const $ = (selector) => root.querySelector(selector)
  const $$ = (selector) => Array.from(root.querySelectorAll(selector))
  const listen = (target, type, handler) => target.addEventListener(type, handler, { signal })
  root.classList.toggle('staff', Boolean(staff))
  const defaultNames = ['Minh', 'An', 'Cô Lan']
  let names = defaultNames
  const bgNames = ['Lớp học', 'Sân trường', 'Thư viện']
  const guideNames = ['Mở lời', 'Lắng nghe', 'Kết nối']
  const statusText = {
    saved: 'Đã lưu',
    saving: 'Đang lưu…',
    local: 'Đã lưu trên máy',
    offline: 'Ngoại tuyến',
    error: 'Chưa lưu',
  }
  let doc = initial.doc,
    status = initial.status
  let id = doc.scenes.find((s) => s.type === 'choice')?.id || doc.scenes[0].id
  let line = 0,
    tab = doc.scenes.find((s) => s.id === id).type === 'choice' ? 'links' : 'voice',
    mode = 'edit',
    phone = false
  let undo = [],
    redo = [],
    actor = 0,
    zoom = 1,
    timer,
    player = null,
    edited = null,
    voiceOn = true,
    voiceRequest = 0
  let saveError = ''
  let saveBlocked = false
  let voiceDialog, dragTimer
  const saver = createSaver((next, reason, code) => {
    if (signal.aborted) return
    const previous = status
    status = next
    if (staff) {
      saveError = reason || ''
      saveBlocked = [403, 404, 409].includes(code)
    }
    if (previous !== status) updateSaveIndicator()
    if (reason) note(reason)
    else if (next === 'local') note('Đã giữ bản nháp trên máy. Nhấn Ctrl + S để thử lưu lại.')
    else if (next === 'error') note('Chưa lưu được. Hãy tải bản nháp JSON.')
  }, staff)
  function save() {
    if (saveBlocked) return
    saver.enqueue(doc)
  }
  async function syncDraft() {
    if (saveBlocked) return false
    if (staff && status === 'saved') return true
    if (status !== 'saving') save()
    return saver.flush()
  }

  function showSaveError() {
    modal(
      'Kịch bản chưa được lưu',
      `<p>${esc(saveError || 'Hãy kiểm tra kết nối và thử lưu lại.')}</p>
    <p>Bạn có thể tải bản nháp JSON để giữ các thay đổi trên máy.</p>
    <a class="admin-help" target="_blank" rel="noopener" href="${esc(adminUrl)}">Mở trang quản trị trong thẻ mới ${ic('go', 16)}</a>`,
      btn('export', 'save', 'Tải bản nháp JSON', 'border') +
        (saveBlocked
          ? btn('dismiss', null, 'Đóng', 'purple')
          : btn('retry', 'redo', 'Thử lưu lại', 'purple')),
    )
  }

  async function saveNow() {
    const saved = await syncDraft()
    if (signal.aborted) return
    if (saved) note('Đã lưu kịch bản.')
    else if (staff) showSaveError()
  }

  async function leaveStudio(url) {
    const saved = await syncDraft()
    if (signal.aborted) return
    if (saved) location.assign(url)
    else showSaveError()
  }

  async function launchGame() {
    if (validate(doc).length) {
      verify()
      return
    }
    if (staff) return leaveStudio('/preview?preview=' + encodeURIComponent(staff.id))
    const saved = await syncDraft()
    if (signal.aborted) return
    if (saved) location.assign('/preview?play=studio')
    else
      modal(
        'Chưa kết nối được với trò chơi',
        '<p>Hãy kiểm tra kết nối để lưu kịch bản trước khi chơi. Bạn vẫn có thể xem thử trong Studio.</p>',
        btn('dismiss', null, 'Đóng', 'border') + btn('play', 'play', 'Xem thử', 'purple'),
      )
  }

  function stopSpeech() {
    ++voiceRequest
    stopLine()
  }
  async function speak(line, manual = false) {
    stopSpeech()
    if (!line?.text.trim()) {
      note('Hãy nhập lời thoại để nghe thử.')
      return
    }
    const request = voiceRequest
    if (manual && (status === 'saving' || (staff && status === 'error')) && !(await syncDraft())) {
      note('Hãy lưu kịch bản trước khi nghe câu mới.')
      return
    }
    if (voiceRequest !== request) return
    let msg = 'Chưa tạo được giọng đọc VieNeu.'
    const target = dlg.querySelector('[data-audio-status]')
    if (dlg.open && target) target.textContent = 'Đang tạo giọng VieNeu…'
    if (manual && !dlg.open) note('Đang tạo giọng VieNeu…')
    const ok = await playLine(line.who, line.text, {
      onError: (message) => { msg = message },
      onReady: () => {
        if (request === voiceRequest && target) target.textContent = 'Giọng đọc do VieNeu tạo.'
      },
      casting: doc.casting,
      projectId: staff?.id,
    }).catch(() => false)
    if (!ok && request === voiceRequest) {
      if (dlg.open) {
        if (target) target.textContent = msg
      } else note(msg)
    }
  }
  const list = () => doc.scenes,
    find = (n) => list().find((s) => s.id === n),
    cur = () => find(id),
    seq = (n) => pad(list().findIndex((s) => s.id === n) + 1)
  const state = () => ({ doc: clone(doc), id, line, tab })
  function keep() {
    undo.push(state())
    if (undo.length > 65) undo.shift()
    redo = []
    edited = null
  }
  function restore(from, to) {
    if (!from.length) return
    to.push(state())
    const prev = from.pop()
    doc = prev.doc
    id = prev.id
    tab = prev.tab
    line = prev.line
    edited = null
    save()
    render()
  }
  function change(f) {
    keep()
    f()
    save()
    render()
  }
  function note(v) {
    if (signal.aborted) return
    let el = $('#toast')
    el.textContent = v
    el.classList.add('on')
    clearTimeout(timer)
    timer = setTimeout(() => el.classList.remove('on'), 2900)
  }
  function updateSaveIndicator() {
    const indicator = $('#bar .save')
    if (!indicator) return
    const icon = status === 'saved' ? 'saved' : status === 'saving' ? 'save' : 'warn'
    indicator.className = 'save ' + status
    indicator.title = saveError || 'Lưu kịch bản (Ctrl + S)'
    indicator.innerHTML = ic(icon, 16) + '<span>' + statusText[status] + '</span>'
    $('#bar [data-do="undo"]').disabled = !undo.length
    $('#bar [data-do="redo"]').disabled = !redo.length
  }
  function header() {
    $('#bar').innerHTML =
      `<a class="brand" aria-label="Về trang chủ 12 Giây" title="Về trang chủ 12 Giây" href="/" ${staff ? 'data-do="home"' : ''}><svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true"><path fill="#6544de" d="M2 8q0-3 3-2l13 6v24L4 29Q2 28 2 26Z"/><path fill="#9775ff" d="m9 4 12 5 10-6v6L20 16 9 11z"/><path fill="#5431c9" d="M38 8q0-3-3-2l-15 8v22l16-7q2-1 2-3Z"/><path fill="#fff" d="M28 12q0 6-5 7 5 1 5 7 1-6 6-7-5-1-6-7"/></svg><strong>12 Giây <span>Studio</span></strong></a>
 <a class="btn soft admin-link" href="${esc(adminUrl)}" aria-label="${staff ? 'Lưu và về quản trị' : 'Mở trang quản trị'}" title="${staff ? 'Lưu và về quản trị' : 'Mở trang quản trị'}" ${staff ? 'data-do="admin"' : ''}>${ic(staff ? 'left' : 'people')}<span>${staff ? 'Về quản trị' : 'Quản trị'}</span></a>
 <button class="project" data-do="project" title="Quản lý kịch bản"><strong>${esc(doc.title)}</strong>${ic('down', 16)}</button>
 <button class="save" data-do="save" aria-live="polite"></button>
 <div class="grow"></div><div class="pair">${btn('undo', 'undo', '', '', 'Hoàn tác (Ctrl Z)', undo.length ? '' : 'disabled')}${btn('redo', 'redo', '', '', 'Làm lại (Ctrl Shift Z)', redo.length ? '' : 'disabled')}</div>
 ${btn('check', 'checkList', '<span>Kiểm tra</span>', 'border test', 'Kiểm tra kịch bản')}${btn('play', 'play', '<span>Xem thử</span>', 'purple', 'Xem thử từ đầu')}${btn('launch', 'go', '<span>Vào game</span>', 'border launch', 'Lưu và mở trong trò chơi')}`
    updateSaveIndicator()
  }
  function sprite(a, active = false) {
    return `<span class="actor ${active ? 'chosen' : ''}" data-who="${a.who}" style="--x:${a.x}%;--height:${a.size}%;--pos:${50 * a.who}%" role="img" aria-label="${esc(names[a.who])}"></span>`
  }
  const thumb = (s) => `<span class="thumb scenery bg${s.bg}">${s.cast.map((a) => sprite(a)).join('')}</span>`
  function badge(s) {
    return `<span class="meta ${s.type}">${ic(kinds[s.type][1], 14)}${kinds[s.type][0]}</span>`
  }
  function sidebar() {
    const scroll = $('#scenes')?.scrollTop || 0
    $('#left').innerHTML =
      `<div class="row strip"><h2>Phân cảnh <small>${list().length}</small></h2>${btn('new', 'add', '', 'soft', 'Thêm cảnh')}${btn('close-pane', 'close', '', 'onlysmall', 'Đóng danh sách')}</div>
 <div id="scenes">${list()
   .map(
     (s) =>
       `<button class="tile ${s.id === id ? 'active' : ''}" data-do="scene:${s.id}"><span class="number">${seq(s.id)}</span>${thumb(s)}<span class="tiletext"><strong>${esc(s.title || 'Chưa đặt tên')}</strong>${badge(s)}</span></button>`,
   )
   .join('')}
 ${btn('new', 'add', 'Thêm cảnh', 'dashed wide')}</div>
 <button class="parent" data-do="guide">${ic('book', 20)}<strong>Hướng dẫn phụ huynh</strong>${ic('right', 16)}</button>`
    $('#scenes').scrollTop = scroll
  }
  function tools() {
    $('#tools').innerHTML =
      btn('list', 'scene', '', 'onlysmall border', 'Phân cảnh') +
      `<div class="segment">${btn('edit', 'pen', 'Biên tập', mode === 'edit' ? 'sel' : '')}${btn('map', 'flow', 'Sơ đồ nhánh', mode === 'map' ? 'sel' : '')}</div>
 <div class="grow"></div>${mode === 'edit' ? `<div class="segment devices">${btn('desktop', 'screen', '', phone ? '' : 'sel', 'Khung máy tính')}${btn('phone', 'phone', '', phone ? 'sel' : '', 'Khung điện thoại')}</div>${btn('config', 'pin', '', 'onlyright border', 'Chỉnh sửa cảnh')}` : btn('smaller', 'minus', '', '', 'Thu nhỏ') + btn('fit', 'fit', '', '', 'Vừa màn hình') + btn('bigger', 'add', '', '', 'Phóng to')}`
  }
  function artwork(s, i, play = false) {
    const l = s.lines[i],
      who = l.who,
      person = s.cast.find((a) => a.who === who)
    const long =
        l.text.length > (who === -1 ? 44 : phone || window.innerWidth < 560 ? 48 : 74) ||
        s.cast.some((a) => Math.abs(50 - a.x) < 18),
      dir = person ? (person.x >= 50 ? 'r' : 'l') : 'n'
    return `<div class="scenery art bg${s.bg} ${play ? 'live' : ''}" ${play ? '' : 'data-do="backdrop"'}>${s.cast.map((a) => sprite(a, !play && tab === 'visual' && actor === a.who)).join('')}
 ${!long ? `<div class="speech ${dir}" ${play ? '' : 'data-do="words"'}>${who !== -1 ? `<strong>${esc(names[who])}</strong>` : ''}<span>${esc(l.text || (play ? '…' : 'Nhập lời thoại…'))}</span></div>` : ''}</div>
 ${long ? `<div class="narrate" ${play ? '' : 'data-do="words"'}>${who !== -1 ? `<b>${esc(names[who])} </b>` : ''}${esc(l.text)}</div>` : ''}`
  }
  function frame(s, i, play = false) {
    const show = i === s.lines.length - 1
    return `<div class="frame ${phone ? 'mobile' : ''}">${artwork(s, i, play)}<div class="responses">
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
  function canvas() {
    const s = cur()
    if (mode === 'map') {
      graph()
      return
    }
    $('#desk').className = ''
    $('#desk').innerHTML =
      `<div class="work ${phone ? 'narrow' : ''}"><div class="scene-title"><span class="eyebrow">Cảnh ${seq(id)}</span><button data-do="rename" title="Đổi tên hoặc loại cảnh"><strong>${esc(s.title || 'Chưa đặt tên')}</strong>${ic('pen', 15)}</button><div class="grow"></div>
 ${btn('preview', 'play', '', 'mini', 'Xem thử từ cảnh này')}${btn('duplicate', 'copy', '', 'mini', 'Nhân bản cảnh')}${btn('metadata', 'more', '', 'mini', 'Tùy chọn cảnh')}</div>
 <div id="frame">${frame(s, line)}</div>
 <div class="hint">${s.lines.length > 1 ? `<div class="pager">${btn('lessline', 'left', '', '', 'Thoại trước', !line ? 'disabled' : '')} Lượt thoại ${line + 1} / ${s.lines.length} ${btn('moreline', 'right', '', '', 'Thoại sau', line === s.lines.length - 1 ? 'disabled' : '')}</div>` : ic('move', 16) + 'Kéo nhân vật để đổi vị trí · Chọn chi tiết để chỉnh sửa'}</div>
 </div>`
  }
  function redraw() {
    if (mode === 'edit' && $('#frame')) $('#frame').innerHTML = frame(cur(), line)
    else if (mode === 'map') graph()
  }
  function render() {
    names = defaultNames.map((name, who) => doc.casting?.[who]?.label ?? name)
    const s = cur()
    if (!s.cast.some((a) => a.who === actor)) actor = s.cast[0]?.who ?? -1
    line = Math.min(s.lines.length - 1, Math.max(0, line))
    $('#layout').classList.toggle('mapping', mode === 'map')
    header()
    sidebar()
    tools()
    canvas()
    panel()
  }

  const field = (key, value, hint = '', rows = 0, max = 220) =>
    rows
      ? `<textarea data-field="${key}" rows="${rows}" maxlength="${max}" aria-label="${esc(hint)}" placeholder="${esc(hint)}">${esc(value)}</textarea>`
      : `<input data-field="${key}" value="${esc(value)}" maxlength="${max}" aria-label="${esc(hint)}" placeholder="${esc(hint)}">`
  const option = (v, text, current) =>
    `<option value="${v}" ${v === current ? 'selected' : ''}>${esc(text)}</option>`
  function target(to, i = -1) {
    return `<div class="destination">${ic('fork', 17)}<select data-field="to:${i}" aria-label="Cảnh đích ${i >= 0 ? letter(i) : ''}">${option(0, 'Chọn cảnh đích', to)}${list()
      .filter((s) => s.id !== id)
      .map((s) => option(s.id, seq(s.id) + ' · ' + s.title, to))
      .join(
        '',
      )}${option(-1, '＋ Tạo cảnh đích mới', to)}</select>${btn('scene:' + to, 'go', '', 'mini', 'Mở cảnh đích', find(to) ? '' : 'disabled')}</div>`
  }
  function linkPanel(s) {
    if (s.type === 'end')
      return `<h3>Kết thúc tình huống</h3><p>Trẻ có thể suy ngẫm hoặc bỏ qua câu hỏi. Cả hai cách đều dẫn đến bước bàn giao thiết bị cho phụ huynh.</p>${btn('words', 'pen', 'Sửa câu hỏi', 'border wide')}${btn('guide', 'book', 'Hướng dẫn phụ huynh', 'border wide')}`
    if (s.type !== 'choice')
      return `<h3>Sau lượt thoại cuối</h3><p>Khi người chơi nhấn “Tiếp tục”, câu chuyện chuyển sang cảnh dưới đây.</p>${target(s.to)}${btn('insert', 'add', 'Chèn cảnh tiếp theo', 'dashed wide')}`
    return `<label class="field">Câu hỏi${field('question', s.question, 'Câu hỏi cho trẻ', 0, 105)}</label>
 <div class="row toplabel"><strong>Phương án</strong><small>${s.options.length} lựa chọn</small></div>
 ${s.options.map((o, i) => `<div class="editCard"><div class="entry">${pill(i)}${field('answer:' + i, o.text, 'Phương án ' + letter(i), 2, 180)}${btn('remove-option:' + i, 'trash', '', 'mini del', 'Xóa phương án')}</div>${target(o.to, i)}</div>`).join('')}
 ${s.options.length < 6 ? btn('add-option', 'add', 'Thêm phương án', 'dashed wide') : ''}`
  }
  function voicePanel(s) {
    return `${btn('voices', 'speaker', 'Thư viện giọng nói', 'border wide')}
   <div class="row"><strong>Lượt thoại</strong><small>${s.lines.length}</small></div>
 ${s.lines
   .map(
     (
       l,
       i,
     ) => `<div class="editCard ${line === i ? 'focus' : ''}"><div class="row compact">${btn('turn:' + i, null, pad(i + 1), 'mini', 'Xem lượt thoại')}<select data-field="who:${i}" aria-label="Người nói lượt ${i + 1}">${[-1, 0, 1, 2].map((w) => option(w, names[w] || 'Lời dẫn', l.who)).join('')}</select>${btn('up:' + i, 'up', '', 'mini', 'Đưa lên', i ? '' : 'disabled')}${btn('down:' + i, 'down', '', 'mini', 'Đưa xuống', i === s.lines.length - 1 ? 'disabled' : '')}${btn('delete-line:' + i, 'trash', '', 'mini', 'Xóa thoại', s.lines.length === 1 ? 'disabled' : '')}</div>
 ${field('word:' + i, l.text, 'Nội dung lượt thoại ' + (i + 1), 3, 320)}${btn('speak:' + i, 'speaker', 'Nghe thử', 'soft listen', 'Nghe thử lượt thoại ' + (i + 1))}</div>`,
   )
   .join('')}
 ${btn('new-line', 'add', 'Thêm lượt thoại', 'dashed wide')}
 <p class="muted">Các lượt thoại dùng chung bối cảnh và nhân vật. Sau lượt cuối, người chơi mới thấy lựa chọn hoặc nút chuyển cảnh.</p>`
  }
  function visualPanel(s) {
    const a = s.cast.find((a) => a.who === actor)
    return `<strong>Phông nền</strong><div class="bglist">${bgNames.map((v, i) => `<button data-do="bg:${i}" class="${s.bg === i ? 'picked' : ''}"><span class="scenery bg${i}"></span>${v}</button>`).join('')}</div>
 <strong>Nhân vật trong cảnh</strong>${names
   .map((n, i) => {
     let on = s.cast.some((a) => a.who === i)
     return `<div class="cast ${i === actor ? 'picked' : ''}"><button data-do="person:${i}"><span class="avatar">${sprite({ x: 50, size: 150, who: i })}</span>${esc(n)}</button>${btn(on ? 'hide:' + i : 'person:' + i, on ? 'minus' : 'add', '', on ? '' : 'soft', on ? 'Ẩn nhân vật' : 'Thêm vào cảnh')}</div>`
   })
   .join('')}
 ${
   a
     ? `<div class="controls"><strong>${esc(names[actor])}</strong>${[
         ['x', 'Vị trí ngang', 8, 92],
         ['size', 'Kích thước', 44, 104],
       ]
         .map(
           ([k, t, min, max]) =>
             `<label>${t}<output>${a[k]}%</output><input data-field="range:${k}" type="range" min="${min}" max="${max}" value="${a[k]}"></label>`,
         )
         .join('')}</div>`
     : ''
 }`
  }
  function panel(reset = false) {
    const s = cur(),
      sc = reset ? 0 : $('#props')?.scrollTop || 0
    $('#right').innerHTML =
      `<div class="row strip"><h2>Chỉnh sửa cảnh</h2>${btn('metadata', 'more', '', '', 'Tên, loại và thứ tự cảnh')}${btn('close-pane', 'close', '', 'onlyright', 'Đóng bảng sửa')}</div>
 <div class="tabs">${[
   ['visual', 'Hình ảnh', 'image'],
   ['voice', 'Lời thoại', 'chat'],
   ['links', s.type === 'choice' ? 'Lựa chọn' : s.type === 'end' ? 'Kết thúc' : 'Nối cảnh', 'flow'],
 ]
   .map(([k, t, i]) => btn('tab:' + k, i, t, tab === k ? 'on' : ''))
   .join('')}</div>
 <div id="props">${tab === 'links' ? linkPanel(s) : tab === 'voice' ? voicePanel(s) : visualPanel(s)}</div>`
    $('#props').scrollTop = sc
  }
  function pane(side = '') {
    root.dataset.pane = side
  }
  function editTab(k, f) {
    stopSpeech()
    tab = k
    panel(true)
    redraw()
    pane('right')
    if (f) {
      const el = $('[data-field="' + f + '"]')
      el?.focus()
      el?.scrollIntoView({ block: 'nearest' })
    }
  }
  function go(n) {
    stopSpeech()
    if (!find(n)) return
    pane()
    mode = 'edit'
    id = n
    line = 0
    actor = cur().cast[0]?.who ?? -1
    tab = cur().type === 'choice' ? 'links' : 'voice'
    render()
    $('#props').scrollTop = 0
    $('#desk').scrollTop = 0
    $('.tile.active').scrollIntoView({ block: 'nearest' })
  }
  const dlg = $('#popup')
  function modal(title, body, foot = '', cls = '') {
    stopSpeech()
    dlg.className = cls
    dlg.innerHTML = `<div class="row pophead"><h2 id="dialog-title">${esc(title)}</h2>${btn('dismiss', 'close', '', '', 'Đóng')}</div><div class="popbody">${body}</div>${foot ? '<div class="actions">' + foot + '</div>' : ''}`
    if (!dlg.open) dlg.showModal()
  }
  listen(dlg, 'cancel', closeModal)
  function closeModal() {
    stopSpeech()
    dlg.close()
    dlg.innerHTML = ''
    player = null
  }
  const cancel = () => btn('dismiss', null, 'Hủy', 'border')
  function sceneForm(k = 'metadata', from = -2) {
    const s = cur(),
      create = k === 'new',
      initial = create ? (from >= 0 ? 'effect' : 'talk') : s.type
    modal(
      create ? 'Thêm cảnh' : 'Thông tin cảnh ' + seq(id),
      `<label class="field">Tên cảnh<input id="stitle" maxlength="64" placeholder="Ví dụ: Minh gặp cô giáo" value="${create ? '' : esc(s.title)}"></label>
 <label class="field">Loại cảnh<select id="stype">${Object.keys(kinds)
   .map((t) => option(t, kinds[t][0], initial))
   .join('')}</select></label>
 ${
   create
     ? `<label class="row inherit"><input type="checkbox" checked id="inherit">Dùng lại nền và nhân vật của cảnh ${seq(id)}</label><p>${from >= 0 ? 'Tự nối phương án ' + letter(from) + ' đến cảnh mới.' : from === -1 ? (s.to ? 'Chèn giữa cảnh này và cảnh đích hiện tại.' : 'Nối tự động từ cảnh ' + seq(id) + ' đến cảnh mới.') : 'Bạn có thể nối cảnh mới trong phần Lựa chọn hoặc Nối cảnh.'}</p>`
     : `<label class="field">Vị trí trong danh sách<select id="position">${list()
         .map((e, i) => option(i, i === 0 ? '01 · Mở đầu' : pad(i + 1), list().indexOf(s)))
         .join(
           '',
         )}</select></label><p>Thứ tự danh sách không thay đổi các liên kết. Cảnh 01 luôn mở đầu câu chuyện.</p>`
 }`,
      (!create && list().length > 1 ? btn('delete', 'trash', 'Xóa cảnh', 'danger') : '') +
        cancel() +
        btn(create ? 'create:' + from : 'apply', null, create ? 'Tạo cảnh' : 'Áp dụng', 'purple'),
    )
    $('#stitle').focus()
  }
  function freshId() {
    return Math.max(...list().map((s) => s.id)) + 1
  }
  function addScene(duplicate = false, from = -2) {
    if (list().length >= 150) return note('Bản mẫu hỗ trợ tối đa 150 cảnh.')
    const s = cur(),
      n = freshId(),
      idx = list().indexOf(s) + 1
    let v = duplicate
      ? clone(s)
      : scene(
          n,
          $('#stitle').value.trim() || 'Cảnh mới',
          $('#stype').value,
          $('#inherit').checked ? s.bg : 0,
          [],
          [[-1, '']],
        )
    if (duplicate) {
      v.id = n
      v.title += ' (bản sao)'
    } else {
      if ($('#inherit').checked) v.cast = clone(s.cast)
      if (v.type === 'choice') v.options = [0, 1, 2].map(() => ({ text: '', to: 0 }))
      if (from === -1 && v.type !== 'choice' && v.type !== 'end') v.to = s.to
      if (from >= 0 && v.type === 'effect') v.to = list().find((e) => e.type === 'end')?.id || 0
    }
    keep()
    list().splice(idx, 0, v)
    if (from >= 0) s.options[from].to = n
    if (from === -1) s.to = n
    closeModal()
    save()
    go(n)
    if (!duplicate) {
      editTab('voice', 'word:0')
    }
  }
  function project() {
    modal(
      staff ? 'Kịch bản · Phiên bản ' + staff.revision : 'Kịch bản của bạn',
      `<label class="field">Tên kịch bản<input id="title" value="${esc(doc.title)}" maxlength="88"></label>
 ${staff?.note ? `<p class="result issues">Góp ý từ người duyệt<br>${esc(staff.note)}</p>` : ''}
 <p>${status === 'saved' || status === 'saving' ? 'Kịch bản được tự động lưu trên máy chủ.' : statusText[status] + '.'} Tải tệp JSON để chuyển sang máy khác hoặc giữ một phiên bản riêng.</p>
 <div class="fileactions">${btn('export', 'save', 'Tải bản nháp JSON', 'border')}${btn('import', 'open', 'Mở tệp JSON', 'border')}${btn('blank', 'add', 'Tạo kịch bản mới', 'border')}${btn('sample', 'book', 'Khôi phục mẫu Minh', 'border')}</div>`,
      cancel() + btn('title', null, 'Lưu tên', 'purple'),
    )
  }
  function guide() {
    modal(
      'Hướng dẫn phụ huynh',
      `<p>Ba gợi ý dành cho phụ huynh sau khi trẻ bàn giao thiết bị. Chỉ trò chuyện khi cả hai sẵn sàng.</p>${doc.guide.map((t, i) => `<label class="field">${i + 1}. ${guideNames[i]}<textarea id="guide${i}" rows="3" maxlength="500">${esc(t)}</textarea></label>`).join('')}`,
      cancel() + btn('saveguide', null, 'Lưu hướng dẫn', 'purple'),
    )
  }
  function verify() {
    const issues = validate(doc)
    modal(
      'Kiểm tra kịch bản',
      `<div class="result ${issues.length ? 'issues' : ''}">${ic(issues.length ? 'warn' : 'saved', 23)}<strong>${issues.length ? issues.length + ' điểm cần xem lại' : list().length + ' cảnh đã kết nối đầy đủ'}</strong></div>
 ${issues.map((x) => `<button class="problem" data-do="fix:${x.id}:${x.area}"><b>${x.id ? seq(x.id) : 'PH'}</b><span>${esc(x.msg)}</span>${ic('right', 16)}</button>`).join('')}
 <p>Kiểm tra trường trống, số phương án, đường đi từ cảnh đầu và đường đến phần suy ngẫm. Nội dung vẫn cần chuyên gia rà soát.</p>`,
      btn('map', 'flow', 'Sơ đồ nhánh', 'border') + btn('play', 'play', 'Xem thử', 'purple'),
    )
  }

  function graph() {
    const box = $('#desk'),
      lev = new Map(),
      queue = [[list()[0].id, 0]]
    while (queue.length) {
      const [n, l] = queue.shift()
      if (!find(n) || lev.has(n)) continue
      lev.set(n, l)
      edges(find(n)).forEach((t) => queue.push([t, l + 1]))
    }
    const isolated = Math.max(...lev.values()) + 1
    list().forEach((s) => {
      if (!lev.has(s.id)) lev.set(s.id, isolated)
    })
    const cols = []
    for (const s of list()) (cols[lev.get(s.id)] ??= []).push(s)
    const rows = Math.max(...cols.map((c) => c.length)),
      W = cols.length * 220 - 32,
      H = rows * 178 + 50,
      pts = new Map()
    cols.forEach((col, i) =>
      col.forEach((s, j) => pts.set(s.id, { x: 12 + i * 220, y: 28 + ((rows - col.length) / 2 + j) * 178 })),
    )
    let paths = '',
      nodes = ''
    list().forEach((s) => {
      let { x, y } = pts.get(s.id),
        a = x + 154,
        b = y + 62
      nodes += `<button style="top:${y}px;left:${x}px" class="node ${s.id === id ? 'here' : ''}" data-do="scene:${s.id}" title="${esc(s.title)}">${thumb(s)}<strong>${seq(s.id)} · ${esc(s.title)}</strong>${badge(s)}</button>`
      const targets = edges(s)
      targets.forEach((n, j) => {
        const sourceY = b + (j - (targets.length - 1) / 2) * 22,
          loc = pts.get(n),
          color = loc
            ? s.type === 'choice'
              ? ['#7456e4', '#17987d', '#df894a'][j % 3]
              : '#9b9fb7'
            : '#cf4958'
        let path = 'M' + a + ' ' + sourceY
        if (loc) {
          const z = loc.y + 62
          if (loc.x > a)
            path += ' C' + (a + 38) + ' ' + sourceY + ' ' + (loc.x - 38) + ' ' + z + ' ' + loc.x + ' ' + z
          else
            path +=
              ' Q' +
              (a + 26) +
              ' ' +
              sourceY +
              ' ' +
              (a + 26) +
              ' ' +
              (y - 15) +
              ' H' +
              (loc.x - 10) +
              ' V' +
              z +
              ' H' +
              loc.x
          paths += `<path d="${path}" fill="none" stroke="${color}" stroke-width="2.2"/><path d="M${loc.x - 7} ${z - 5}l7 5-7 5" fill="${color}"/>`
        }
        if (s.type === 'choice' || !loc)
          paths += `<circle fill="${color}" cx="${a + 12}" cy="${sourceY}" r="10"/><text x="${a + 12}" y="${sourceY + 4}" text-anchor="middle" fill="white" font-weight="bold" font-size="12">${loc ? letter(j) : '!'}<title>${esc(s.options[j]?.text)}</title></text>`
      })
    })
    box.className = 'graph'
    box.innerHTML = `<div class="graphlabel"><strong>Luồng câu chuyện</strong><span>Chọn một cảnh để biên tập</span></div><div class="graphscroll"><div class="mapwrap"><div class="mapcanvas"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${paths}</svg>${nodes}</div></div></div>`
    const zone = $('.graphscroll'),
      scale = Math.max(0.62, Math.min(1.2, (zone.clientWidth - 36) / W, (zone.clientHeight - 32) / H)) * zoom
    $('.mapwrap').style.cssText = `width:${W * scale}px;height:${H * scale}px;`
    $('.mapcanvas').style.transform = 'scale(' + scale + ')'
  }
  function play(n) {
    const s = find(n)
    if (!s) {
      modal(
        'Chưa nối cảnh',
        '<p>Chưa có cảnh đích cho thao tác này. Bạn có thể quay lại chỉnh sửa để nối nhánh.</p>',
        btn('dismiss', 'left', 'Về biên tập', 'border'),
      )
      return
    }
    player = { id: n, line: 0 }
    showPlay()
  }
  function showPlay() {
    const s = find(player.id)
    modal(
      'Xem thử · ' + doc.title,
      frame(s, player.line, true) +
        '<p class="audio-status" role="status" data-audio-status>Giọng đọc do AI tạo.</p>',
      `<span class="muted">Cảnh ${seq(s.id)}</span>${btn('sound', voiceOn ? 'speaker' : 'muted', '', 'border', voiceOn ? 'Tắt giọng đọc' : 'Bật giọng đọc')}${btn('play', 'undo', 'Từ đầu', 'border')}${btn('return:' + s.id, 'pen', 'Sửa cảnh', 'border')}`,
      'preview',
    )
    $('.popbody').scrollTop = 0
    if (voiceOn) speak(s.lines[player.line])
  }
  function confirmReplace(d) {
    modal(
      'Thay bản nháp hiện tại?',
      '<p>Bản nháp sẽ được thay bằng “' +
        esc(d.title) +
        '”. Bạn có thể tải bản hiện tại về máy trước khi tiếp tục.</p>',
      btn('export', 'save', 'Tải bản hiện tại', 'border') +
        cancel() +
        btn('replace', null, 'Tiếp tục', 'purple'),
    )
    $('[data-do="replace"]').onclick = () => {
      keep()
      doc = d
      closeModal()
      save()
      go(list()[0].id)
    }
  }
  listen($('#load'), 'change', async (e) => {
    const f = e.target.files[0]
    if (!f) return
    try {
      if (f.size > 2 * 1024 * 1024) throw Error()
      const d = JSON.parse(await f.text())
      if (signal.aborted) return
      if (!valid(d)) throw Error()
      confirmReplace(d)
    } catch {
      if (signal.aborted) return
      modal(
        'Không mở được tệp',
        '<p>Chọn tệp JSON của 12 Giây Studio, dung lượng tối đa 2 MB.</p>',
        btn('project', 'left', 'Quay lại', 'border'),
      )
    }
    e.target.value = ''
  })
  function exportFile() {
    const a = document.createElement('a')
    const url = URL.createObjectURL(new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' }))
    a.href = url
    a.download = '12Giay-' + doc.title.replace(/[^\p{L}\p{N}]+/gu, '-') + '.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }
  listen(root, 'focusin', (e) => {
    if (e.target.dataset.field?.startsWith('word:')) {
      line = +e.target.dataset.field.split(':')[1]
      canvas()
      $$('.editCard').forEach((el, i) => el.classList.toggle('focus', line === i))
    }
  })
  listen(root, 'input', (e) => {
    if (e.target.closest('#voice-library')) return
    const el = e.target,
      key = el.dataset.field
    if (!key || el.tagName === 'SELECT') return
    const [kind, index] = key.split(':'),
      s = cur()
    if (edited !== el) {
      keep()
      edited = el
    }
    if (kind === 'word') s.lines[+index].text = el.value
    if (kind === 'question') s.question = el.value
    if (kind === 'answer') s.options[+index].text = el.value
    if (kind === 'range') {
      const p = s.cast.find((a) => a.who === actor)
      if (p) p[index] = +el.value
      el.previousElementSibling.textContent = el.value + '%'
      sidebar()
    }
    save()
    redraw()
  })
  listen(root, 'focusout', (e) => {
    if (e.target === edited) edited = null
  })
  listen(root, 'change', (e) => {
    if (e.target.closest('#voice-library')) return
    const el = e.target,
      key = el.dataset.field
    if (!key || el.tagName !== 'SELECT') return
    const [kind, index] = key.split(':'),
      s = cur(),
      i = +index,
      v = +el.value
    if (kind === 'to') {
      if (v === -1) {
        panel()
        sceneForm('new', i)
        return
      }
      change(() => {
        ;(i < 0 ? s : s.options[i]).to = v
      })
    }
    if (kind === 'who')
      change(() => {
        line = i
        s.lines[i].who = v
      })
  })
  let drag = null,
    swallow = false
  listen(root, 'pointerdown', (e) => {
    if (!e.target.matches('#frame .actor')) return
    let box = e.target.parentElement.getBoundingClientRect(),
      who = +e.target.dataset.who,
      a = cur().cast.find((a) => a.who === who)
    drag = { el: e.target, x: e.clientX, a, start: a.x, width: box.width, moved: false }
    e.target.setPointerCapture(e.pointerId)
  })
  listen(root, 'pointermove', (e) => {
    if (!drag) return
    let d = e.clientX - drag.x
    if (!drag.moved && Math.abs(d) < 4) return
    if (!drag.moved) {
      drag.moved = true
      keep()
    }
    drag.a.x = Math.min(92, Math.max(8, Math.round(drag.start + (d / drag.width) * 100)))
    drag.el.style.setProperty('--x', drag.a.x + '%')
  })
  function finishDrag() {
    if (drag?.moved) {
      actor = drag.a.who
      tab = 'visual'
      swallow = true
      save()
      panel()
      sidebar()
      redraw()
      clearTimeout(dragTimer)
      dragTimer = setTimeout(() => (swallow = false), 200)
    }
    drag = null
  }
  listen(root, 'pointerup', finishDrag)
  listen(root, 'pointercancel', finishDrag)
  listen(root, 'click', (e) => {
    if (swallow) {
      swallow = false
      return
    }
    if (e.target === dlg && e.target.getBoundingClientRect) {
      const r = dlg.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeModal()
      return
    }
    if (e.target.matches('#frame .actor')) {
      actor = +e.target.dataset.who
      editTab('visual')
      return
    }
    const control = e.target.closest('[data-do]')
    if (!control || control.disabled) return
    const [k, x, y] = control.dataset.do.split(':'),
      i = +x,
      s = cur()
    switch (k) {
      case 'dismiss':
        closeModal()
        break
      case 'voices':
        stopSpeech()
        openVoiceLibrary({
          casting: doc.casting,
          allowRename: true,
          onApply: (casting) => {
            if (signal.aborted) return
            change(() => {
              doc.casting = casting
            })
          },
        })
        voiceDialog = document.getElementById('voice-library')
        break
      case 'speak':
        line = i
        canvas()
        speak(s.lines[i], true)
        break
      case 'sound':
        voiceOn = !voiceOn
        showPlay()
        break
      case 'save':
        if (staff && status === 'error') showSaveError()
        else saveNow()
        break
      case 'retry':
        closeModal()
        saveNow()
        break
      case 'admin':
      case 'home':
        e.preventDefault()
        leaveStudio(k === 'admin' ? adminUrl : '/')
        break
      case 'launch':
        launchGame()
        break
      case 'list':
        pane('left')
        break
      case 'close-pane':
        pane()
        break
      case 'config':
        pane('right')
        break
      case 'scene':
      case 'return':
        closeModal()
        go(i)
        break
      case 'tab':
        editTab(x)
        break
      case 'links':
        editTab('links')
        break
      case 'words':
        editTab('voice', 'word:' + line)
        break
      case 'backdrop':
        editTab('visual')
        break
      case 'option':
        editTab('links', 'answer:' + i)
        break
      case 'question':
        editTab('links', 'question')
        break
      case 'undo':
        restore(undo, redo)
        break
      case 'redo':
        restore(redo, undo)
        break
      case 'project':
        project()
        break
      case 'title':
        change(() => {
          doc.title = $('#title').value.trim() || 'Kịch bản mới'
          closeModal()
        })
        break
      case 'export':
        exportFile()
        break
      case 'import':
        $('#load').click()
        break
      case 'sample':
        confirmReplace(example())
        break
      case 'blank':
        confirmReplace({
          title: 'Kịch bản mới',
          scenes: [scene(1, 'Mở đầu', 'talk', 0, [], [[-1, '']])],
          guide: ['', '', ''],
        })
        break
      case 'map':
      case 'edit':
        closeModal()
        pane()
        mode = k
        zoom = 1
        render()
        break
      case 'fit':
      case 'smaller':
      case 'bigger':
        zoom = k === 'fit' ? 1 : Math.min(2.4, Math.max(0.4, zoom + (k === 'smaller' ? -0.2 : 0.2)))
        graph()
        break
      case 'phone':
      case 'desktop':
        phone = k === 'phone'
        tools()
        canvas()
        break
      case 'preview':
        pane()
        play(id)
        break
      case 'play':
        pane()
        play(list()[0].id)
        break
      case 'advance':
        if (player.line < find(player.id).lines.length - 1) {
          player.line++
          showPlay()
        } else play(find(player.id).to)
        break
      case 'choose':
        play(find(player.id).options[i].to)
        break
      case 'handover':
        modal(
          'Bàn giao thiết bị',
          '<div class="center">' +
            ic('people', 42) +
            '<h2>Cảm ơn bạn đã tham gia!</h2><p>Bạn có thể đưa thiết bị cho bố mẹ khi đã sẵn sàng.</p>' +
            btn('parent', 'book', 'Tôi là phụ huynh', 'purple') +
            '</div>',
        )
        break
      case 'parent':
        modal(
          'Gợi ý trò chuyện cùng con',
          doc.guide.map((t, j) => `<h3>${j + 1}. ${guideNames[j]}</h3><p>${esc(t)}</p>`).join(''),
          btn('play', 'undo', 'Thử lại', 'border') + btn('dismiss', 'check', 'Kết thúc', 'purple'),
        )
        break
      case 'check':
        verify()
        break
      case 'fix':
        closeModal()
        if (!i) {
          guide()
          break
        }
        go(i)
        if (y === 'map') {
          mode = 'map'
          render()
        } else if (y === 'metadata') sceneForm()
        else editTab(y)
        break
      case 'guide':
        pane()
        guide()
        break
      case 'saveguide':
        change(() => {
          doc.guide = guideNames.map((_, j) => $('#guide' + j).value)
          closeModal()
        })
        break
      case 'rename':
      case 'metadata':
        sceneForm()
        break
      case 'apply':
        change(() => {
          s.title = $('#stitle').value.trim() || 'Chưa đặt tên'
          s.type = $('#stype').value
          if (s.type === 'choice' && !s.options.length) s.options = [0, 1, 2].map(() => ({ text: '', to: 0 }))
          const pos = +$('#position').value
          list().splice(list().indexOf(s), 1)
          list().splice(pos, 0, s)
          tab = s.type === 'choice' ? 'links' : 'voice'
          closeModal()
        })
        break
      case 'delete':
        modal(
          'Xóa cảnh ' + seq(id) + '?',
          '<p>Các liên kết đến cảnh này sẽ được bỏ trống. Bạn có thể dùng Kiểm tra để tìm và nối lại.</p>',
          cancel() + btn('yes-delete', 'trash', 'Xóa cảnh', 'danger'),
        )
        break
      case 'yes-delete':
        keep()
        list().splice(list().indexOf(s), 1)
        list().forEach((o) => {
          if (o.to === id) o.to = 0
          o.options.forEach((c) => {
            if (c.to === id) c.to = 0
          })
        })
        closeModal()
        save()
        go(list()[0].id)
        break
      case 'new':
        sceneForm('new', ['talk', 'effect'].includes(s.type) && !s.to ? -1 : -2)
        break
      case 'insert':
        sceneForm('new', -1)
        break
      case 'duplicate':
        addScene(true)
        break
      case 'create':
        addScene(false, i)
        break
      case 'moreline':
      case 'lessline':
      case 'turn':
        line = k === 'turn' ? i : line + (k === 'moreline' ? 1 : -1)
        render()
        break
      case 'up':
      case 'down':
        change(() => {
          const j = i + (k === 'up' ? -1 : 1)
          ;[s.lines[j], s.lines[i]] = [s.lines[i], s.lines[j]]
          line = j
        })
        break
      case 'delete-line':
        change(() => s.lines.splice(i, 1))
        break
      case 'new-line':
        if (s.lines.length >= 299) {
          note('Hãy chia nhỏ phân cảnh để dễ biên tập.')
          break
        }
        change(() => {
          s.lines.push({ who: s.lines.at(-1).who, text: '' })
          line = s.lines.length - 1
        })
        editTab('voice', 'word:' + line)
        break
      case 'remove-option':
        change(() => s.options.splice(i, 1))
        break
      case 'add-option':
        change(() => s.options.push({ text: '', to: 0 }))
        editTab('links', 'answer:' + (s.options.length - 1))
        break
      case 'bg':
        change(() => (s.bg = i))
        break
      case 'person':
        actor = i
        if (s.cast.some((a) => a.who === i)) {
          panel()
          redraw()
        } else
          change(() => {
            const x = [22, 78, 50].find((t) => !s.cast.some((a) => Math.abs(a.x - t) < 18))
            s.cast.push({ who: i, x: x || 50, size: 84 })
          })
        break
      case 'hide':
        change(() => {
          s.cast = s.cast.filter((a) => a.who !== i)
        })
        break
    }
  })
  listen(document, 'keydown', (e) => {
    if (dlg.open || document.getElementById('voice-library')) return
    if (e.key === 'Escape') pane()
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault()
      saveNow()
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.target.matches('textarea,input')) {
      e.preventDefault()
      if (e.shiftKey) restore(redo, undo)
      else restore(undo, redo)
    }
  })
  if (staff) {
    listen(window, 'beforeunload', (event) => {
      if (status === 'saved') return
      if (status === 'saving') saver.flush()
      event.preventDefault()
      event.returnValue = true
    })
  }
  listen(window, 'pagehide', () => {
    stopSpeech()
    if (status === 'saving') saver.flush()
  })
  listen(window, 'resize', () => {
    if (mode === 'map') graph()
    else redraw()
  })
  signal.addEventListener(
    'abort',
    () => {
      clearTimeout(timer)
      clearTimeout(dragTimer)
      stopSpeech()
      if (status === 'saving') void saver.flush()
      if (voiceDialog?.open) voiceDialog.close()
      if (dlg.open) dlg.close()
      dlg.replaceChildren()
      root.classList.remove('staff')
      delete root.dataset.pane
      $('#toast')?.classList.remove('on')
    },
    { once: true },
  )
  render()

  if (initial.recovery) {
    modal(
      'Tìm thấy bản nháp trên máy',
      '<p>Bản nháp trên máy chưa được đồng bộ với máy chủ. Bạn muốn dùng bản nào?</p>',
      btn('server', null, 'Dùng bản trên máy chủ', 'border') +
        btn('recover', null, 'Mở bản trên máy', 'purple'),
    )
    $('[data-do="recover"]').onclick = () => {
      keep()
      doc = initial.recovery
      status = 'local'
      closeModal()
      go(list()[0].id)
      note('Nhấn Ctrl + S để lưu bản nháp này lên máy chủ.')
    }
    $('[data-do="server"]').onclick = () => {
      initial.useServer()
      closeModal()
    }
  }
}
