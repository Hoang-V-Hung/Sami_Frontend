import {
  getStory,
  getPublished,
  listPublished,
  report,
  loadFamily,
  syncFamily,
  loginDemo,
} from '../../lib/api/game.js'
import { playLine, stopLine, isPlaying, preferences } from '@/voice/player.js'
import { openVoiceLibrary } from '@/voice/library.js'
import { bookQuestion, shortQuestion, shortReflection, shortEnding } from '@shared/narration.js'
import { profiles } from '@shared/catalog.js'
import { valid } from '@shared/schema.js'
import { draftPlayer } from './draft.js'

/**
 * @param {AbortSignal} signal
 * @param {null | ((path: string) => Promise<any>)} staffRequest
 */
export async function initGame(signal, staffRequest = null) {
  const {
    T,
    opts,
    effects,
    guides,
    spokenLines,
    bookTitle,
    bookSummary,
    bookGuide,
    bookNames,
    chapters,
    bio,
    chaptersByRole,
    afterthought,
    handoffs,
  } = await getStory().catch(async () => (await import('@shared/story.js')).story)
  if (signal.aborted) return
  const listen = (target, event, handler) => target.addEventListener(event, handler, { signal })
  const $ = (q) => document.querySelector(q),
    $$ = (q) => Array.from(document.querySelectorAll(q)),
    root = $('#root'),
    modal = $('#modal')
  const esc = (x) =>
    String(x ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    )
  const K = {
    home: 'M3 10 12 3l9 7v11H3zM9 21v-8h6v8',
    book: 'M2 4q5-1 10 2 5-3 10-2v15q-5-1-10 2-5-3-10-2ZM12 6v15',
    heart: 'M12 21 4 13C-2 6 7-1 12 6c5-7 14 0 8 7z',
    chart: 'M4 20h16M7 16v-4m5 4V8m5 8V4',
    user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21q0-7 8-7t8 7',
    shield: 'm12 2 9 4v6q0 7-9 10Q3 19 3 12V6Zm-4 10 3 3 5-6',
    help: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9 9a3 3 0 1 1 4 3q-1 1-1 2m0 3h.01',
    lock: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3',
    exit: 'M10 4H4v16h6m5-13 5 5-5 5m-7-5h12',
    play: 'M7 4l14 8-14 8z',
    clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l4 2',
    check: 'm5 12 4 4L19 6',
    pause: 'M9 5v14m6-14v14',
    close: 'm6 6 12 12M18 6 6 18',
    back: 'M12 5 5 12l7 7M5 12h15',
    plus: 'M5 12h14M12 5v14',
    file: 'M5 2h9l5 5v15H5zM14 2v6h5M8 13h8m-8 4h8',
    edit: 'm4 16 12-12 4 4L8 20H4ZM14 6l4 4',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    chat: 'M3 4h18v13H9l-6 4ZM7 9h10M7 13h6',
    flow: 'M3 9h6v6H3zM15 3h6v6h-6zM15 15h6v6h-6zM9 12h3m3-6h-3v12h3',
    image: 'M3 3h18v18H3zM3 17l5-5 4 4 5-6 4 5M8 8h.1',
    warn: 'M12 3 2 21h20zM12 10v4m0 3h.01',
    people: 'M12 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M1 21q0-7 7-7t7 7M16 4a4 4 0 0 1 0 8m2 2q5 0 5 7',
    download: 'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6',
    settings: 'M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-7 2v4',
  }
  const ico = (n, sz = 20) =>
    `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${K[n] || K.book}"/></svg>`
  const btn = (label, a, kind = 'primary', icon = '', disabled = false) =>
    `<button type="button" class="btn ${kind}" data-a="${a}" ${disabled ? 'disabled' : ''}>${icon ? ico(icon) : ''}<span>${label}</span></button>`
  const tag = (t, c = 'neutral') => `<span class="pill ${c}">${esc(t)}</span>`
  const notice = (t, c = 'info') =>
    `<div class="notice ${c}">${ico(c === 'warn' ? 'warn' : c === 'success' ? 'shield' : 'help', 21)}<div>${t}</div></div>`
  const title = (a, b = '', right = '') =>
    `<div class="heading"><div><h1 tabindex="-1" id="page-title">${a}</h1>${b ? '<p>' + b + '</p>' : ''}</div>${right}</div>`
  const panel = (a, b, cls = '') =>
    `<section class="panel ${cls}">${a ? '<h2>' + a + '</h2>' : ''}${b}</section>`
  const logo = () =>
    `<div class="logo"><span class="mark"><svg viewBox="0 0 40 40" width="28" height="28" fill="currentColor"><ellipse cx="23" cy="10" rx="6" ry="8" transform="rotate(22 23 10)"/><ellipse cx="12" cy="23" rx="5" ry="7" transform="rotate(-18 12 23)"/><ellipse cx="29" cy="25" rx="4.5" ry="6" transform="rotate(20 29 25)"/></svg></span><span><b>12 Giây<span class="dot">.</span></b><small>DẤU CHÂN</small></span></div>`
  const image = (cl = '') =>
    `<img class="hero-img ${cl}" src="/game/friends.webp" alt="Các bạn học sinh trò chuyện và lắng nghe nhau ở trường">`

  const roleLabel = { guest: 'Khách', child: 'Trẻ em', parent: 'Phụ huynh' }
  const accounts = { 'be.minh': { name: 'Minh' }, phuhuynh: { name: 'Phụ huynh Minh' } }

  const menus = {
    guest: [
      ['home', 'home', 'Trang chủ'],
      ['library', 'book', 'Câu chuyện mẫu'],
      ['guide', 'help', 'Hướng dẫn'],
    ],
    child: [
      ['home', 'home', 'Trang chủ'],
      ['library', 'book', 'Khám phá'],
      ['journey', 'chart', 'Hành trình'],
      ['profile', 'user', 'Của mình'],
    ],
    parent: [
      ['home', 'home', 'Tổng quan'],
      ['family', 'heart', 'Đồng hành'],
      ['journey', 'chart', 'Tiến độ'],
      ['profile', 'settings', 'Hồ sơ & riêng tư'],
    ],
  }

  const blankChild = () => ({
    consent: false,
    assent: false,
    step: 0,
    persp: '',
    choice: -1,
    done: false,
    shared: false,
    invited: false,
    paused: false,
    quiz: -1,
    emotion: -1,
    familyDone: false,
    feedback: '',
    notifications: false,
  })

  let user = null,
    page = 'home',
    navOpen = false,
    mode = 'account',
    age = '10–12',
    child = blankChild(),
    filter = 'all'
  const role = () => user?.role || 'guest',
    isChild = () => role() === 'child' || page === 'story' || page === 'start'
  let draft = null
  function resetTrial() {
    draft = null
    book = null
    child = blankChild()
    mode = 'account'
  }

  const permitted = (r, p) =>
    (
      ({
        guest: [
          'home',
          'library',
          'guide',
          'support',
          'login',
          'details',
          'consent',
          'start',
          'story',
          'handover',
          'family',
        ],
        child: [
          'home',
          'library',
          'details',
          'story',
          'start',
          'guide',
          'support',
          'journey',
          'profile',
          'handover',
        ],
        parent: [
          'home',
          'library',
          'details',
          'family',
          'journey',
          'profile',
          'guide',
          'support',
          'consent',
          'start',
          'story',
          'handover',
        ],
      })[r] || []
    ).includes(p)

  function nav(p) {
    if (!permitted(role(), p)) return
    if (p === 'story' && (!child.consent || !child.assent)) return
    if (mode === 'trial' && p === 'home') {
      finishTrial()
      return
    }
    if (p === 'library' && page !== p) refreshLibrary()
    page = p
    navOpen = false
    render(true)
  }
  function toast(t) {
    const el = $('#toast')
    el.textContent = t
    el.classList.add('visible')
    clearTimeout(toast.t)
    toast.t = setTimeout(() => el.classList.remove('visible'), 2800)
  }
  function showModal(a, b, actions = '') {
    silence()
    modal.innerHTML = `<header><h2 id="modal-title">${a}</h2><button class="icon-btn" aria-label="Đóng" data-a="dismiss">${ico('close')}</button></header><div class="modal-body">${b}</div><footer>${actions}</footer>`
    if (!modal.open) modal.showModal()
  }
  function closeModal() {
    silence()
    if (modal.open) modal.close()
    if (page === 'story') child.paused = false
  }
  const minimap = (items) =>
    items
      .map(
        ([p, i, l]) =>
          `<button data-a="nav:${p}" ${page === p ? 'aria-current="page"' : ''} class="nav-item ${page === p ? 'active' : ''}">${ico(i)}<span>${l}</span></button>`,
      )
      .join('')
  function shell(content) {
    const r = role(),
      special =
        ['story', 'start', 'handover', 'consent'].includes(page) || (mode === 'trial' && page === 'family')
    document.body.className =
      (isChild() ? 'child' : 'consumer') +
      ' ' +
      (age === '13–15' ? 'teen' : '') +
      ' ' +
      (navOpen ? 'drawer' : '')
    document.body.className += ' page-' + page + ' role-' + r + (mode === 'trial' ? ' in-trial' : '')

    if (page === 'login') return login()
    {
      if (page === 'home' && (r === 'child' || r === 'guest')) return titleMenu()
      if (page === 'story') return content
      if (special || r === 'guest') return worldScreen(content)
    }

    return `<div class="shell"><aside id="side"><div class="side-brand">${logo()}<button class="icon-btn hide-wide" data-a="menu" aria-label="Đóng menu">${ico('close')}</button></div><div class="space-title">${r === 'parent' ? 'GIA ĐÌNH' : 'KHÔNG GIAN CỦA BẠN'}</div><nav aria-label="Điều hướng">${minimap(menus[r])}</nav><div class="side-bottom">${btn('Trợ giúp', 'nav:support', 'text', 'help')}${notice('Bạn có thể nghỉ hoặc dừng bất cứ lúc nào.', 'success')}</div></aside><div class="workspace"><header class="app-top"><button class="icon-btn hide-wide" aria-label="Mở menu" data-a="menu">${ico('grid')}</button><span class="breadcrumb">${roleLabel[r]} <span> / </span> ${esc(menus[r].find((x) => x[0] === page)?.[2] || 'Chi tiết')}</span><div class="top-actions"><span class="account"><span class="avatar">${esc(user.name[0])}</span><span><b>${esc(user.name)}</b><small>${roleLabel[r]}</small></span></span>${btn('Đăng xuất', 'logout', 'outline', 'exit')}</div></header><main id="main" class="main">${content}</main></div></div>`
  }

  function login() {
    const ids = Object.keys(accounts)
    return `<main id="main" class="login-view"><div class="login-visual">${image()}<div class="login-caption">Một bước nhỏ để hiểu nhau hơn.</div></div><section class="login-form">${logo()}${btn('Về màn hình chính', 'nav:home', 'text', 'home')}<div><h1 tabindex="-1" id="page-title">Đăng nhập 12 Giây</h1><p>Dành cho phụ huynh và trẻ có hồ sơ được cấp.</p></div><form id="login-form"><label for="identity">Tên đăng nhập</label><input id="identity" autocomplete="username" required placeholder="Nhập tài khoản mẫu"><label for="pass">Mật khẩu</label><input id="pass" type="password" autocomplete="current-password" required placeholder="Nhập mật khẩu mẫu"><div id="login-error" class="error" role="alert" hidden></div><button type="submit" class="btn primary full">Đăng nhập</button></form><details class="demo-accounts"><summary>Tài khoản để kiểm thử</summary><p>Chọn để điền mẫu. Mật khẩu chung <b>12giay-demo</b>.</p>${ids.map((k) => `<button class="credential" data-a="fill:${k}"><span>${esc(accounts[k].name)}</span><code>${k}</code></button>`).join('')}</details>${btn('Trải nghiệm không cần tài khoản', 'trial', 'outline', 'play')}<p class="caption">Đây là bản thử nghiệm. Chỉ dùng tài khoản mẫu, không nhập mật khẩu thật.</p></section></main>`
  }

  Object.assign(K, {
    sound: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
    muted: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
    expand: 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
    shrink: 'M4 9h5V4m6 0v5h5M9 20v-5H4m16 0h-5v5',
    controller: 'M6 5h12q3 0 4 11 0 5-4 2l-2-2H8l-2 2q-4 3-4-2Q3 5 6 5zM6 11h4m-2-2v4m7-2h.1M18 9h.1',
    plane: 'M3 11 22 3l-7 18-4-7-8-3zm8 3L22 3',
    info: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20M12 11v6m0-10v.2',
    leaf: 'M20 3C12 6 3 4 3 14a7 7 0 0 0 7 7c10 0 11-10 10-18ZM3 21l11-11',
    gear: 'M10 3h4l1 3 3-1 2 3-1 3 2 2-1 4-3 .5-1 3.5H8l-1-3.5-3-.5-1-4 2-2-1-3 2-3 3 1zM12 9a3 3 0 1 0 .01 6A3 3 0 0 0 12 9',
  })
  let soundOn = false,
    fxContext = null,
    quiet = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    bigger = false,
    beat = 0
  function clickFx() {
    if (!soundOn) return
    try {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return
      fxContext = fxContext || new AC()
      if (fxContext.state === 'suspended') fxContext.resume()
      const a = fxContext,
        n = Math.floor(a.sampleRate * 0.062),
        buf = a.createBuffer(1, n, a.sampleRate),
        data = buf.getChannelData(0)
      for (let i = 0; i < n; i++) data[i] = (Math.random() - 0.5) * Math.exp((-6 * i) / n) * 0.4
      let source = a.createBufferSource(),
        f = a.createBiquadFilter()
      source.buffer = buf
      f.type = 'bandpass'
      f.Q.value = 1.9
      f.frequency.value = 1250
      source.connect(f)
      f.connect(a.destination)
      source.start()
    } catch {}
  }
  const gIcon = (key, action, label, state = '') =>
    `<button type="button" class="hud-icon" aria-label="${label}" title="${label}" data-a="${action}" ${state}>${ico(key, 23)}</button>`

  const fullButton = () =>
    document.fullscreenEnabled
      ? gIcon(
          document.fullscreenElement ? 'shrink' : 'expand',
          'game-full',
          document.fullscreenElement ? 'Thoát toàn màn hình' : 'Toàn màn hình',
        )
      : ''
  const gearButton = () => gIcon('settings', 'game-prefs', 'Cài đặt trải nghiệm')
  const smallBrand = () => `<div class="game-stamp"><i>${ico('plane', 26)}</i>12 Giây</div>`
  const titleArt = () =>
    `<h1 class="title-art" id="page-title" tabindex="-1"><img src="/game/title.webp" width="2166" height="724" alt="Dấu Chân"></h1>`
  const drift = () =>
    `<div class="summer" aria-hidden="true">${Array.from({ length: 8 }, (_, i) => `<i style="--start:${[76, 97, 12, 64, 81, 57, 99, 46][i]}%;--delay:-${i * 3.1}s;--duration:${12 + (i % 4) * 2.7}s"></i>`).join('')}</div>`
  const menuButton = (label, act, icon, cl = '') =>
    `<button data-a="${act}" class="menu-choice ${cl}">${ico(icon, cl === 'gold' ? 28 : 22)}<span>${label}</span></button>`

  const chapterOf = (id) => (id < 7 ? 0 : id < 14 ? 1 : 2)

  let book = null
  const isBook = () => mode === 'trial' && !!book
  const otherPOV = (p) => (p === 'minh' ? 'an' : 'minh')
  const miniature = (i) =>
    `<span aria-hidden="true" class="cast-avatar cast-${i ? 'an' : 'minh'}">${fig(i, 50, 167)}</span>`
  function bookButton() {
    return `<button class="menu-choice blue-book" data-a="book-open"><span class="mini-duo">${miniature(0)}${miniature(1)}</span><span>Chơi đổi vai</span><small>3 chương</small></button>`
  }
  function bookConsent() {
    return `<article class="family-paper"><div class="paper-art"><div class="chapter-box"><span>${ico('book', 19)} Đổi vai · 3 chương</span><h2>${bookTitle}</h2><p>10–15 tuổi · Đọc theo nhịp riêng</p></div></div>
 <div class="paper-copy"><div class="kicker">Dành cho phụ huynh · Chơi thử</div><h1 tabindex="-1" id="page-title">Một chuyện, hai góc nhìn</h1><p>${bookSummary}</p>
 <div class="paper-row">${ico('heart', 24)}<span>Có cảnh bị từ chối và nguy cơ lộ trang sổ riêng. Con có thể từ chối, nghỉ hoặc dừng bất cứ lúc nào.</span></div>
 <div class="paper-row">${ico('lock', 24)}<span>Không yêu cầu kể chuyện thật. Các lựa chọn chỉ dùng để nối cảnh trong lượt chơi.</span></div>
 <p class="book-note">Câu chuyện mẫu có ba chương. Bạn có thể đổi vai giữa các chương.</p>
 <label class="check-row"><input type="checkbox" id="allow">Tôi đã đọc thông tin và đồng ý để người chơi tự quyết định tham gia.</label>
 <div class="actions">${btn('Xác nhận và đưa máy cho trẻ', 'allow', 'primary', 'check', true)}${btn('Để lúc khác', 'quit', 'text')}</div></div></article>`
  }
  function bookStart() {
    return `<article class="invite-card"><div class="mini-duo big">${miniature(0)}${miniature(1)}</div><div class="kicker">Đến lượt bạn</div>${title('Chiếc ghế xanh')}<p>Xem chuyện ở lớp 6B rồi chọn làm Minh hoặc An. Bạn có thể đổi vai khi đang chơi, nghỉ một lát, hoặc dừng hẳn.</p><p>Bạn không cần nói hay viết điều riêng tư nào cả.</p><small>Một số câu có giọng đọc do AI tạo.</small><div class="actions equal">${btn('Mình muốn bắt đầu', 'assent', 'outline', 'play')}${btn('Mình chưa muốn', 'quit', 'outline', 'close')}</div></article>`
  }
  function bookParent() {
    return `<div class="companion">${title('Sau khi khép cuốn sổ', '5 phút cùng con · Chiếc ghế xanh')}<div class="two family-layout">${panel('Cùng con nói về hai người bạn', bookGuide.map((v, i) => `<div class="guide-step"><span class="step-num">${i + 1}</span><div><h3>${['Mở lời', 'Lắng nghe', 'Kết nối'][i]}</h3><p>“${v}”</p></div></div>`).join('') + `<div class="actions">${btn('Kết thúc trải nghiệm', 'quit', 'primary', 'check')}${btn('Để lúc khác', 'quit', 'outline')}</div>`)}<div class="stack">${panel('Nếu con muốn kể chuyện thật', `<p>Lắng nghe, cảm ơn con đã kể và hỏi xem con có đang an toàn. Tránh truy hỏi, gán nhãn hay buộc con gặp bạn để làm hòa.</p><p>Nếu con vẫn bị cô lập, bị đe dọa hoặc thấy không an toàn, hãy cùng con tìm người lớn tin cậy, báo nhà trường để được hỗ trợ và hỏi lại con sau đó.</p>` + notice('Con có thể chọn không nói. Chọn vai nào cũng không nói lên tính cách của con.'))}</div></div></div>`
  }
  const bookStage = () =>
    book.id === 0
      ? 'pick'
      : book.id === 21
        ? 'end'
        : book.id === 22
          ? 'thought'
          : book.id === 20
            ? 'reflect'
            : [3, 10, 15].includes(book.id)
              ? 'pick-action'
              : 'show'
  function bookScene() {
    const p = book.lock || child.persp || 'minh'
    const s = chaptersByRole[p].find((v) => v.id === book.id)
    if (!s) return null
    let j = [7, 14, 19].indexOf(s.id)
    if (j === -1 || !book.steps[j]) return s
    const previous = book.steps[j]
    return { ...s, lines: [{ who: -1, text: handoffs[j][previous.p][previous.i] }, ...s.lines] }
  }
  function bookThought(p) {
    const step = book.steps.at(-1)
    return afterthought[step.p][step.to][p === 'minh' ? 0 : 1]
  }
  const bookChapter = () => (book.id === 22 ? book.steps.length - 1 : chapterOf(book.id))
  function bookLine() {
    const kind = bookStage(),
      p = child.persp
    if (kind === 'thought') return { who: p === 'minh' ? 0 : 1, text: bookThought(p), inner: true }
    const s = bookScene()
    if (!s) return null
    if (kind === 'pick-action') return { who: -1, text: bookQuestion(s) }
    return s.lines[book.line]
  }
  function bookSpeech() {
    const l = bookLine()
    if (!l) return null
    const actor = studioRole(l)
    return ['book-' + book.id + '-' + book.line + '-' + child.persp + '-' + book.steps.length, l.text, actor]
  }

  function bookEcho() {
    return bookSpeech() ? echoButton() : ''
  }

  function povChoices(ch, now = '') {
    return `<div class="portraits book-cards">${['minh', 'an'].map((p, i) => `<button type="button" class="person-option pov-${p}" data-a="book-role:${p}"><span class="actor-portrait">${fig(i, 50, 150)}</span><strong>${bookNames[p]}</strong><p>${esc(book.id === 22 ? bookThought(p) : bio[p][ch])}</p><span class="pick-label">${p === now ? 'Giữ vai' : now ? 'Đổi sang' : 'Vào vai'} ${bookNames[p]} ${ico('play', 14)}</span></button>`).join('')}</div>`
  }
  function bookMove(id) {
    book.id = id
    book.line = 0
    book.selected = -1
    book.lock = null
    child.step = [3, 10, 15].includes(id) ? 3 : 2
    if (id === 21) child.done = true
    render(true)
  }
  function bookAction(k, x) {
    if (k === 'book-open') {
      if (['home', 'library', 'details', 'guide'].includes(page) && mode !== 'trial') launchTrial(true)
      return
    }
    if (!isBook() || page !== 'story' || !child.assent || !child.consent) return
    const kind = bookStage(),
      s = bookScene(),
      p = child.persp
    if (k === 'book-role-flip' && kind === 'thought') {
      child.persp = otherPOV(p)
      render(true)
      return
    }
    if (k === 'book-role' && ['minh', 'an'].includes(x)) {
      if (kind !== 'pick' && !modal.open) return
      closeModal()
      child.persp = x
      if (kind === 'pick') return bookMove(3)
      if (p !== x) {
        book.selected = -1
        render(true)
        toast('Bạn đang nhập vai ' + bookNames[x] + '.')
      }
      return
    }
    if (k === 'book-switch' && p && kind !== 'end') {
      showModal(
        'Bạn muốn nhìn từ phía ai?',
        `<p class="switch-note">Đổi vai để hiểu bạn kia và chọn cách ứng xử ở lượt tiếp theo. Chuyện đã xảy ra vẫn giữ nguyên.</p>` +
          povChoices(bookChapter(), p),
        btn('Quay lại', 'dismiss', 'outline'),
      )
      return
    }
    if (k === 'book-option' && kind === 'pick-action' && ['0', '1', '2'].includes(x)) {
      book.selected = +x
      render()
      return
    }
    if (k === 'book-commit' && kind === 'pick-action' && s.options[book.selected]) {
      const i = book.selected,
        to = s.options[i].to
      book.steps.push({ p, i, to, title: chaptersByRole[p][to - 1].title })
      book.id = to
      book.line = 0
      book.lock = p
      book.selected = -1
      child.step = 2
      render(true)
      return
    }
    if (k === 'book-back' && kind === 'show' && book.line) {
      book.line--
      render(true)
      return
    }
    if (k === 'book-go') {
      if (kind === 'show') {
        if (book.line < s.lines.length - 1) {
          book.line++
          render(true)
          return
        }
        if (s.type === 'effect') return bookMove(22)
        if (book.id === 2) return bookMove(0)
        return bookMove(s.to)
      }
      if (kind === 'thought') return bookMove([7, 14, 19][book.steps.length - 1])
      if (kind === 'reflect') return bookMove(21)
    }
    if (k === 'book-again' && kind === 'end') {
      finishTrial()
      launchTrial(true)
    }
  }
  function bookNovel() {
    const p = child.persp,
      name = bookNames[p],
      ch = bookChapter(),
      kind = bookStage(),
      s = bookScene(),
      l = bookLine()
    const bg =
      s?.bg ??
      (kind === 'thought'
        ? chaptersByRole[book.steps.at(-1).p][book.steps.at(-1).to - 1].bg
        : kind === 'pick'
          ? 0
          : 1)
    let bubble = '',
      hero = '',
      copy = '',
      state = 2
    const showWho = (arr, lit = -1) =>
      arr
        .map(
          (v, i) =>
            `<div class="player-cutout ${arr.length === 1 ? 'solo' : i ? 'right' : 'left'} ${lit >= 0 && lit !== v ? 'faded' : ''}">${fig(v, 50, 100)}</div>`,
        )
        .join('')
    if (kind === 'pick') {
      state = 1
      copy = `<div class="kicker">Khoảnh khắc đầu tiên</div><h2>Bạn muốn là ai?</h2><p>Chọn một bạn để khám phá điều bạn ấy đang nghĩ. Sau đó, bạn có thể đổi vai.</p>${povChoices(0)}`
    } else if (kind === 'pick-action') {
      state = 3
      hero = showWho([p === 'minh' ? 0 : 1])
      copy = `<div class="speaker">${name} nghĩ thầm</div><p class="inward">“${esc(s.lines[0].text)}”</p><div class="speak-heading"><h2>${s.question}</h2>${bookEcho()}</div><div class="answers">${s.options.map((o, i) => `<button class="answer ${i === book.selected ? 'selected' : ''}" data-a="book-option:${i}" aria-pressed="${book.selected === i}"><span class="letter">${'ABC'[i]}</span><span>${esc(o.text)}</span>${book.selected === i ? ico('check') : ''}</button>`).join('')}</div><div class="dialog-actions"><span class="scene-caption">Bạn có thể chọn lại trước khi tiếp tục.</span>${btn('Xem điều xảy ra', 'book-commit', 'primary', 'play', book.selected < 0)}</div>`
    } else if (kind === 'show') {
      const cast = s.cast.map((a) => a.who)
      hero = showWho(cast, l.who)
      const saying = `<div class="speaker">${l.who < 0 ? bgNames[bg] : actors[l.who] + (l.inner ? ' nghĩ thầm' : '')}</div>${lineText(l.text)}`
      if (balloons && !l.inner && l.who >= 0 && cast.length === 2 && l.text.length < 78)
        bubble = `<section class="quote-box who-${cast.indexOf(l.who)}" aria-live="polite">${saying}</section>`
      const last = book.line === s.lines.length - 1
      copy = `${bubble ? '' : saying}<div class="dialog-actions"><span class="line-tally">${s.title} · ${book.line + 1}/${s.lines.length}</span>${bookEcho()}${book.line ? btn('Câu trước', 'book-back', 'text', 'back') : ''}${btn(!last ? 'Tiếp tục' : s.id === 2 ? 'Chọn vai' : s.type === 'effect' ? 'Xem suy nghĩ' : s.id === 19 ? 'Suy ngẫm' : 'Tiếp tục', 'book-go', 'primary', 'play')}</div>`
    } else if (kind === 'thought') {
      hero = showWho([l.who])
      state = 4
      copy = `<div class="speaker">${name} nghĩ thầm</div>${lineText(l.text)}<div class="dialog-actions">${bookEcho()}${btn('Xem phía ' + bookNames[otherPOV(p)], 'book-role-flip', 'outline', 'people')}${btn(ch === 2 ? 'Sáng hôm sau' : 'Sang chương ' + (ch + 2), 'book-go', 'primary', 'play')}</div>`
    } else if (kind === 'reflect') {
      hero = showWho([p === 'minh' ? 0 : 1])
      state = 5
      copy = `<div class="speak-heading"><h2>${esc(l.text)}</h2>${bookEcho()}</div><p>Bạn có thể nghĩ trong đầu hoặc bỏ qua. Không cần kể chuyện của mình.</p><div class="actions equal">${btn('Tiếp tục', 'book-go', 'outline', 'play')}${btn('Bỏ qua câu hỏi', 'book-go', 'outline')}</div>`
    } else {
      state = 7
      copy = `<div class="kicker">Chiếc ghế xanh · Hết truyện</div><h2>Chừa một chỗ cho nhau</h2><div class="trace">${book.steps.map((it, i) => `<div>${miniature(it.p === 'minh' ? 0 : 1)}<span><small>${bookNames[it.p]} · Chương ${i + 1}</small><strong>${it.title}</strong></span></div>`).join('')}</div><p>Người muốn ngồi cạnh bạn và người muốn ngồi riêng đều có thể góp phần vào tấm bản đồ.</p><div class="actions">${btn('Bàn giao thiết bị', 'handover', 'primary', 'people')}${btn('Chơi lại từ đầu', 'book-again', 'outline')}${btn('Kết thúc', 'quit', 'text')}</div>`
    }
    return `<main class="visual-novel long-play scene-${state} ${bubble ? 'balloon-mode' : ''}" id="main"><div class="set-back bg${bg}" aria-hidden="true"></div><header class="play-hud"><div class="scene-status"><h1 id="page-title" tabindex="-1">${kind === 'end' ? bookTitle : chapters[ch]} <span>${ch + 1}/3</span></h1><div class="chapter-track">${chapters.map((_, i) => `<i class="${i <= ch ? 'on' : ''}"></i>`).join('')}</div></div>
 <div class="game-tools">${voiceButton()}${gearButton()}${gIcon('help', 'help-story', 'Cần trợ giúp')}${btn('Tạm dừng', 'pause', 'outline', 'pause')}${btn('Thoát', 'exit', 'outline', 'close')}</div></header>
 ${name && kind !== 'end' ? `<div class="role-band"><button type="button" data-a="book-switch">${miniature(p === 'minh' ? 0 : 1)} <b>Bạn là ${name}</b><span>${ico('people', 17)} Đổi vai</span></button></div>` : ''}
 <div class="stage-floor ${[1, 7].includes(state) ? 'clear-floor' : ''}">${bubble}<div class="performers" aria-hidden="true">${hero}</div><section class="scene-dialog" aria-live="polite" aria-atomic="true">${copy}</section></div></main>`
  }

  function titleMenu() {
    const account = role() === 'child'
    return `<main id="main" class="title-screen">${drift()}
 <header class="game-head">${smallBrand()}<div class="game-tools">${voiceButton()}${fullButton()}${gearButton()}${account ? menuButton('Đăng xuất', 'logout', 'exit', 'user-pill') : menuButton('Đăng nhập', 'login', 'user', 'user-pill')}</div></header>
 <div class="game-title">${titleArt()}
 <nav aria-label="Menu trò chơi" class="main-choices">
 ${menuButton(account ? (child.paused ? 'Tiếp tục' : 'Vào câu chuyện') : 'Chơi cùng gia đình', account ? 'begin' : 'trial', 'play', 'gold')}
 ${bookButton()}<div class="side-choices">${menuButton('Thư viện', 'nav:library', 'book')}${menuButton(account ? 'Hành trình' : 'Cách chơi', account ? 'nav:journey' : 'nav:guide', account ? 'chart' : 'controller')}</div>
 </nav></div>
 <footer class="game-foot"><div class="edition">${ico('book', 18)}<span>${account ? 'Hồ sơ mẫu · Minh' : '<span class=edition-label>Bản thử nghiệm · </span>10–15 tuổi'}</span></div>
 ${account ? btn('Hồ sơ của mình', 'nav:profile', 'text', 'user') : btn('<span class=edition-label>Thông tin cho </span><span class=parent-text>phụ huynh</span>', 'game-info', 'text', 'info')}</footer></main>`
  }

  let voicesEnabled = true,
    speechUnavailable = '',
    preparing = false,
    replayOnClose = false,
    balloons = true,
    printWords = true,
    spokenCue = '',
    audioSerial = 0
  const castFor = (key) => (key === 'minh' || key === 'an' ? key : 'narrator')
  const studioRole = (line) => ['minh', 'an', 'teacher'][line.who] || 'narrator'

  const voiceButton = () =>
    gIcon(
      voicesEnabled ? 'sound' : 'muted',
      'game-voice',
      voicesEnabled ? 'Tắt giọng kể' : 'Bật giọng kể',
      'aria-pressed="' + voicesEnabled + '"',
    )
  function voiceCue() {
    if (page !== 'story') return null
    if (draft) return draft.cue()
    if (isBook()) return bookSpeech()
    const p = child.persp || 'minh',
      who = p === 'minh' ? 'Minh' : 'An'
    switch (child.step) {
      case 2:
        return [['opening', 'minh', 'an'][beat], spokenLines[beat][1]]
      case 3:
        return ['choose-' + p, shortQuestion(who)]
      case 4:
        return [p + '-' + child.choice, effects[p][child.choice]]
      case 5:
        return ['reflect', shortReflection]
      case 7:
        return ['end-' + p, shortEnding(who)]
      default:
        return null
    }
  }
  function cueRole(cue) {
    return ['minh', 'an', 'teacher'].indexOf(cue[2] || castFor(cue[0]))
  }

  function voiceIndicator(playing) {
    document.querySelector('.visual-novel')?.classList.toggle('voiced', playing)
    const b = document.querySelector('[data-a="game-echo"]')
    if (!b) return
    const loading = playing && preparing
    b.title = loading ? 'Dừng tạo giọng' : playing ? 'Dừng đọc' : 'Nghe lại'
    b.setAttribute('aria-label', b.title)
    b.innerHTML = playing
      ? '<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span>' +
        (loading ? 'Đang tạo giọng…' : 'Dừng đọc') + '</span>'
      : ico('sound', 20) + '<span>Nghe lại</span>'
  }

  function silence() {
    audioSerial++
    preparing = false
    stopLine()
    voiceIndicator(false)
  }
  async function playSpeech(manual = false) {
    const cue = voiceCue()
    if (!cue || modal.open || document.hidden || (!manual && speechUnavailable)) return
    silence()
    const seq = audioSerial
    const who = cueRole(cue)
    preparing = true
    voiceIndicator(true)
    await playLine(who, cue[1], {
      source: draft ? undefined : who === -1 ? 'story' : 'dialogue',
      casting: draft?.casting,
      projectId: draft?.projectId,
      published: draft?.published,
      onReady: () => {
        if (seq !== audioSerial) return
        preparing = false
        speechUnavailable = ''
        voiceIndicator(true)
      },
      onError: (message, status) => {
        if (seq !== audioSerial) return
        if (status === 503) speechUnavailable = message
        toast(message)
      },
    })
    if (seq !== audioSerial) return
    preparing = false
    voiceIndicator(false)
  }
  function syncSpeech() {
    const key = voiceCue()?.[0] || ''
    if (key !== spokenCue) {
      silence()
      spokenCue = key
      if (key && voicesEnabled) playSpeech()
    } else if (key && isPlaying()) voiceIndicator(true)
  }

  function echoButton() {
    if (!voiceCue()) return ''
    return `<button class="echo" data-a="game-echo" title="Nghe lại" aria-label="Nghe lại">${ico('sound', 20)}<span>Nghe lại</span></button>`
  }
  function lineText(words) {
    if (!printWords || quiet) return `<p class="spoken">${esc(words)}</p>`
    const ms = words.length > 80 ? 86 : words.length > 45 ? 110 : 138
    return `<button class="spoken word-reveal" data-a="game-show" aria-label="${esc(words)} Hiện cả câu" title="Hiện cả câu"><span aria-hidden="true">${words
      .split(' ')
      .map((w, i) => `<span style="--delay:${i * ms}ms">${esc(w)} </span>`)
      .join('')}</span></button>`
  }
  function changeVoice(key) {
    const modalWasOpen = modal.open
    if (key === 'game-echo') {
      if (isPlaying()) silence()
      else playSpeech(true)
      return
    }
    if (key === 'game-show') {
      $$('.word-reveal').forEach((b) => b.classList.add('shown'))
      return
    }
    if (key === 'game-voice') {
      voicesEnabled = !voicesEnabled
      if (voicesEnabled) speechUnavailable = ''
      const b = $('.game-tools [data-a="game-voice"]')
      if (b) {
        b.outerHTML = voiceButton()
        if (!modalWasOpen) $('.game-tools [data-a="game-voice"]')?.focus({ preventScroll: true })
      }
      if (!voicesEnabled) silence()
      else if (modalWasOpen) replayOnClose = true
      else playSpeech()
      if (!modalWasOpen && page !== 'story') toast(voicesEnabled ? 'Đã bật tự đọc.' : 'Đã tắt tự đọc.')
    }
    if (key === 'game-balloons') balloons = !balloons
    if (key === 'game-print') printWords = !printWords

    if (modalWasOpen) {
      const sw = modal.querySelector('[data-a="' + key + '"]')
      if (sw)
        sw.setAttribute(
          'aria-checked',
          String({ 'game-voice': voicesEnabled, 'game-balloons': balloons, 'game-print': printWords }[key]),
        )
    }
    if (page === 'story' && modalWasOpen && ['game-balloons', 'game-print'].includes(key)) render()
  }
  listen(document, 'visibilitychange', () => {
    if (document.hidden) silence()
  })
  listen(window, 'pagehide', silence)
  listen(modal, 'close', () => {
    const replay = replayOnClose
    replayOnClose = false
    if (replay && voicesEnabled && !modal.open && !document.querySelector('#voice-library[open]')) playSpeech()
  })

  function gameInfo() {
    showModal(
      'Dành cho phụ huynh',
      `<div class="info-brief"><h3>${T}</h3><p>Trẻ nhập vai Minh khi bị một người bạn từ chối cho vào nhóm. Trẻ có thể thử một trong ba cách ứng xử, xem diễn biến và suy ngẫm nếu muốn.</p>
 <p>Chọn “Chơi cùng gia đình” để đọc thông tin và đồng ý trước khi đưa thiết bị cho trẻ. Luồng này không cần tài khoản, không yêu cầu nhập câu trả lời và không chấm điểm cảm xúc.</p>
 <p>Sau câu chuyện, phụ huynh có thể mở hướng dẫn trò chuyện trong 5 phút. Đây là bản thử nghiệm giáo dục, không dùng để chẩn đoán tâm lý.</p></div>`,
      btn('Đã hiểu', 'dismiss', 'outline'),
    )
  }
  function gamePrefs() {
    replayOnClose = isPlaying()
    const voice = draft?.casting?.[-1] ?? preferences()[-1]
    const narrator = profiles.find((profile) => profile.id === voice.profile)
    let setting = (label, key, v) =>
      `<div class="setting"><b>${label}</b><button data-a="${key}" class="switch" aria-label="${label}" role="switch" aria-checked="${v}"><span></span></button></div>`
    showModal(
      'Cài đặt trải nghiệm',
      setting('Tự đọc lời kể và lời thoại', 'game-voice', voicesEnabled) +
        `<button class="pick-cast" type="button" data-a="cast-open" aria-label="Chọn giọng theo vai">${ico('sound', 27)}<span><strong>Chọn giọng theo vai</strong><small>Người kể · ${esc(narrator.name)} · ${String(voice.rate).replace('.', ',')}×</small></span></button>` +
        '<div class="voice-note" data-narration>Đang kiểm tra VieNeu…</div>' +
        setting('Bong bóng lời thoại', 'game-balloons', balloons) +
        setting('Hiện lần lượt từng từ', 'game-print', printWords) +
        setting('Âm thanh khi bấm', 'game-sound', soundOn) +
        setting('Chữ lớn trong câu chuyện', 'game-type', bigger) +
        setting('Giảm chuyển động', 'game-calm', quiet),
      btn('Xong', 'dismiss', 'primary', 'check'),
    )
    const note = modal.querySelector('[data-narration]')
    if (!note) return
    fetch('/api/speech', { cache: 'no-store', signal: AbortSignal.any([signal, AbortSignal.timeout(4000)]) })
      .then((response) => response.json())
      .then(({ enabled }) => {
        if (!note.isConnected) return
        note.textContent = speechUnavailable || (enabled
          ? 'VieNeu đọc từng câu theo giọng đã chọn. Lần đầu có thể mất vài giây.'
          : 'Chưa cấu hình VieNeu. Bạn vẫn có thể đọc lời thoại trên màn hình.')
      })
      .catch(() => {
        note.textContent = 'Chưa kết nối được máy chủ giọng nói.'
      })
  }
  function prefUpdate(k) {
    if (['game-voice', 'game-balloons', 'game-print', 'game-echo', 'game-show'].includes(k))
      return changeVoice(k)
    if (k === 'game-full') {
      ;(document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen()
      )?.catch(() => toast('Trình duyệt chưa hỗ trợ toàn màn hình.'))
      return
    }
    if (k === 'game-prefs') return gamePrefs()
    if (k === 'game-info') return gameInfo()
    if (k === 'game-sound') {
      soundOn = !soundOn
      if (soundOn) clickFx()
    }
    if (k === 'game-type') bigger = !bigger
    if (k === 'game-calm') {
      quiet = !quiet
      if (page === 'story') render()
    }
    document.documentElement?.classList.toggle('quiet', quiet)
    document.documentElement?.classList.toggle('large', bigger)
    if (modal.open) {
      const sw = modal.querySelector('[data-a="' + k + '"]')
      if (sw)
        sw.setAttribute(
          'aria-checked',
          String(k === 'game-sound' ? soundOn : k === 'game-type' ? bigger : quiet),
        )
    }
  }
  listen(document, 'fullscreenchange', () => {
    let b = $('[data-a="game-full"]')
    if (b) b.outerHTML = fullButton()
  })
  function worldScreen(content) {
    return `<div class="world-screen"><header class="game-head"><button class="back-home" data-a="quit" aria-label="12 Giây · Trang chính">${smallBrand()}</button><div class="game-tools">${gearButton()}${btn('Về trang chủ', 'quit', 'outline', 'home')}</div></header><main id="main" class="world-content">${content}</main></div>`
  }
  function consent() {
    if (draft) return draft.consent()
    if (isBook()) return bookConsent()
    return `<article class="family-paper"><div class="paper-art"><div class="chapter-box"><span>${ico('book', 19)} Câu chuyện tương tác</span><h2>${T}</h2><p>10–15 tuổi · 6–8 phút</p></div></div>
 <div class="paper-copy"><div class="kicker">Dành cho phụ huynh</div><h1 tabindex="-1" id="page-title">Trước khi bắt đầu</h1><p>Minh bị một bạn từ chối cho vào nhóm. Trẻ sẽ chọn cách ứng xử và xem điều gì xảy ra tiếp theo.</p>
 <div class="paper-row">${ico('heart', 24)}<span>Trẻ có thể từ chối, bỏ qua câu hỏi hoặc dừng bất cứ lúc nào.</span></div>
 <div class="paper-row">${ico('lock', 24)}<span>Không cần tài khoản. Phần suy ngẫm không yêu cầu nhập câu trả lời.</span></div>
 <label class="check-row"><input type="checkbox" id="allow">Tôi đã đọc thông tin và đồng ý để trẻ tự quyết định tham gia.</label>
 <div class="actions">${btn('Xác nhận và đưa máy cho trẻ', 'allow', 'primary', 'check', true)}${btn('Để lúc khác', 'quit', 'text')}</div></div></article>`
  }
  function start() {
    if (draft) return draft.start()
    if (isBook()) return bookStart()
    return `<article class="invite-card"><div class="round-portrait">${fig(0, 50, 130)}</div><div class="kicker">Đến lượt bạn</div><h1 tabindex="-1" id="page-title">Bạn muốn thử không?</h1><p>Cùng Minh trải qua một buổi học nhóm nhé. Bạn có thể dừng bất cứ lúc nào và không cần kể chuyện riêng của mình.</p><small>Một số câu có giọng đọc do AI tạo.</small><div class="actions equal">${btn('Mình muốn bắt đầu', 'assent', 'outline', 'play')}${btn('Mình chưa muốn', 'quit', 'outline', 'close')}</div></article>`
  }
  function handover() {
    return `<article class="invite-card"><div class="paper-emblem">${ico('people', 40)}</div><div class="kicker">Bàn giao thiết bị</div><h1 tabindex="-1" id="page-title">Đến lượt phụ huynh</h1><p>Nếu muốn trò chuyện, bạn có thể đưa máy cho bố mẹ hoặc người giám hộ. Bạn có thể giữ những suy nghĩ của riêng mình.</p><div class="actions equal">${btn('Tôi là phụ huynh', 'parent-guide', 'outline', 'user')}${btn('Kết thúc', 'quit', 'outline', 'check')}</div></article>`
  }
  function littleGuide() {
    return `<section class="invite-card learning"><div class="kicker">Dấu Chân</div>${title('Cách chơi')}${['Phụ huynh đọc thông tin và xác nhận, sau đó đưa máy cho trẻ.', 'Ở bản ngắn, trẻ nhập vai Minh. Trong “Chơi đổi vai”, xem đoạn mở đầu rồi chọn Minh hoặc An.', 'Xem điều xảy ra tiếp theo. Có thể bỏ qua câu hỏi hoặc dừng bất cứ lúc nào.', 'Sau câu chuyện, đưa máy lại cho phụ huynh nếu muốn trò chuyện.'].map((v, i) => `<div class="guide-step"><span class="step-num">${i + 1}</span><p>${v}</p></div>`).join('')}${btn('Chơi cùng gia đình', 'trial', 'primary', 'play')}</section>`
  }

  function details() {
    return `<div class="narrow">${btn('Về thư viện', 'nav:library', 'text', 'back')}${title(T, 'Tình bạn và ứng xử học đường')}<article class="story-card detail">${image()}<div class="card-content"><div class="chips">${tag('10–15 tuổi', 'green')}${tag('6–8 phút')}${tag('Nội dung mẫu', 'amber')}</div><h2>Minh muốn cùng nhóm làm bài</h2><p>Nhưng một lời nói từ An khiến bạn thấy bị bỏ lại. Hãy thử đặt mình vào tình huống và khám phá điều có thể xảy ra.</p><ul class="checklist"><li>${ico('check')}Nhận ra cảm xúc nhân vật</li><li>${ico('check')}Nhìn nhận các cách ứng xử an toàn</li><li>${ico('check')}Tìm người hỗ trợ khi cần</li></ul>${notice('Có tình huống bị gạt ra khỏi nhóm. Bạn có thể bỏ qua, tạm dừng hoặc thoát bất cứ lúc nào.', 'warn')}<div class="actions">${btn(child.paused ? 'Tiếp tục' : 'Mình muốn trải nghiệm', 'begin', 'primary', 'play')}${btn('Để lúc khác', 'nav:library', 'outline')}</div></div></article></div>`
  }

  const fig = (idx, x, sz = 90) =>
    `<span class="figure f${idx}" style="--x:${x}%;--size:${sz}%" aria-hidden="true"></span>`

  const answer = (t, i, key) =>
    `<button class="answer ${child[key] === i ? 'selected' : ''}" data-a="answer:${key}:${i}" aria-pressed="${child[key] === i}"><span class="letter">${String.fromCharCode(65 + i)}</span><span>${esc(t)}</span>${child[key] === i ? ico('check') : ''}</button>`
  function novel() {
    if (draft) return draft.novel(balloons)
    if (isBook()) return bookNovel()
    const trial = mode === 'trial',
      s = child.step,
      p = child.persp || 'minh',
      who = p === 'minh' ? 'Minh' : 'An',
      no = trial ? Math.min(5, s - 1) : s,
      total = trial ? 5 : 7
    const label = ['', 'Góc nhìn', 'Bối cảnh', 'Lựa chọn', 'Hệ quả', 'Suy ngẫm', 'Ôn lại', 'Hoàn thành'][s]
    let hero = '',
      content = '',
      bg = 0,
      bubble = ''
    const cast = (i, j = -1, lit = -1) =>
      [i, j]
        .map((v, n) =>
          v < 0
            ? ''
            : `<div class="player-cutout ${j < 0 ? 'solo' : n ? 'right' : 'left'} ${lit > -1 && lit !== v ? 'faded' : ''}">${fig(v, 50, 100)}</div>`,
        )
        .join('')
    if (s === 1)
      content = `<h2>Góc nhìn của ai?</h2><p>Cùng một câu chuyện, mỗi người có thể có cảm xúc khác nhau.</p><div class="portraits">${['minh', 'an'].map((v, i) => `<button class="person-option ${child.persp === v ? 'selected' : ''}" data-a="persp:${v}" aria-pressed="${child.persp === v}"><span class="actor-portrait">${fig(i, 50, 145)}</span><strong>${i ? 'An' : 'Minh'}</strong><p>${i ? 'Đang cùng các bạn làm bài' : 'Muốn tham gia nhóm'}</p></button>`).join('')}</div>${btn('Tiếp tục', 'next', 'primary', 'play', !child.persp)}`
    if (s === 2) {
      const lines = spokenLines
      let [speaker, words, focus] = lines[beat]
      hero = cast(0, 1, focus)
      const copy = `<div class="speaker">${speaker}</div>${lineText(words)}`
      if (focus > -1 && balloons)
        bubble = `<section class="quote-box who-${focus}" aria-live="polite" aria-atomic="true">${copy}</section>`
      content = `${bubble ? '' : copy}<div class="dialog-actions"><div class="turns" aria-label="Đoạn ${beat + 1} trên 3">${lines.map((v, i) => `<i class="${i === beat ? 'on' : ''}"></i>`).join('')}</div>${echoButton()}${beat > 0 ? btn('Câu trước', 'reread', 'text', 'book') : ''}${btn('Tiếp tục', beat === 2 ? 'next' : 'read-next', 'primary', 'play')}</div>`
    }
    if (s === 3) {
      hero = cast(0, 1)
      content = `<div class="speak-heading"><h2>Nếu là ${who}, bạn sẽ làm gì?</h2>${echoButton()}</div><div class="answers">${opts[p].map((v, i) => answer(v, i, 'choice')).join('')}</div><div class="dialog-actions"><span class="scene-caption">${child.choice < 0 ? 'Chọn một cách bạn muốn thử.' : 'Bạn có thể thay đổi lựa chọn.'}</span>${btn('Xem điều xảy ra', 'next', 'primary', 'play', child.choice < 0)}</div>`
    }
    if (s === 4) {
      const teacher = p === 'minh' ? child.choice === 1 : child.choice === 2
      bg = teacher ? 1 : 0
      hero = teacher ? cast(p === 'minh' ? 0 : 1, 2) : child.choice === 2 ? cast(0) : cast(0, 1)
      content = `<div class="speaker">Điều xảy ra tiếp theo</div>${lineText(effects[p][child.choice])}<div class="dialog-actions"><span class="scene-caption">Không ai đáng bị đối xử thiếu tôn trọng.</span>${echoButton()}${btn('Tiếp tục', 'next', 'primary', 'play')}</div>`
    }
    if (s === 5) {
      hero = cast(0)
      bg = 2
      content = `<div class="speak-heading"><h2>Minh có thể đang cảm thấy thế nào?</h2>${echoButton()}</div><p>Mỗi người có thể cảm thấy khác nhau.</p>${trial ? '<p>Bạn chỉ cần nghĩ trong đầu, không cần nói ra hay viết lại.</p>' : `<div class="answers emotion-grid">${['Buồn hoặc bị bỏ rơi', 'Bối rối', 'Lo lắng', 'Mình chưa chắc'].map((t, i) => answer(t, i, 'emotion')).join('')}</div>`}<div class="actions equal">${btn('Tiếp tục', 'reflect', 'outline', 'play')}${btn('Bỏ qua câu hỏi', 'reflect', 'outline')}</div>`
    }
    if (s === 6) {
      bg = 2
      hero = cast(2)
      content = `<h2>Khi thấy một bạn bị gạt ra khỏi nhóm, bạn có thể làm gì?</h2><div class="answers">${['Cười theo nhóm', 'Lắng nghe, tôn trọng và tìm người lớn hỗ trợ nếu cần.', 'Buộc bạn ấy kể lại trước lớp.'].map((t, i) => answer(t, i, 'quiz')).join('')}</div>${child.quiz >= 0 ? '<p>Lắng nghe, tôn trọng lựa chọn và tìm trợ giúp có thể giúp bạn ấy thấy an toàn hơn.</p>' : ''}<div class="actions equal">${btn('Hoàn thành', 'finish', 'outline', 'check', child.quiz < 0)}${btn('Bỏ qua bài ôn', 'finish', 'outline')}</div>`
    }
    if (s === 7) {
      bg = 1
      content = `<div class="paper-emblem">${ico('plane', 38)}</div><h2>Bạn đã đi hết câu chuyện!</h2><p>Cảm ơn bạn đã thử nhìn câu chuyện qua đôi mắt của ${who}.</p>${echoButton()}${trial ? btn('Bàn giao thiết bị', 'handover', 'primary', 'people') : `<div class="actions">${btn('Mời người thân trò chuyện', 'handover', 'primary', 'heart')}${btn('Để lúc khác', 'nav:home', 'outline')}${btn('Thử góc nhìn khác', 'replay', 'text')}</div>`}`
    }
    return `<main id="main" class="visual-novel scene-${s} ${bubble ? 'balloon-mode' : ''} beat-${beat}"><div aria-hidden="true" class="set-back bg${bg}"></div>
 <header class="play-hud"><div class="scene-status"><h1 id="page-title" tabindex="-1">${label} <span>${no}/${total}</span></h1><div class="chapter-track">${Array.from({ length: total }, (_, i) => `<i class="${i < no ? 'on' : ''}"></i>`).join('')}</div></div><div class="game-tools">${voiceButton()}${gearButton()}${gIcon('help', 'help-story', 'Cần trợ giúp')}${btn('Tạm dừng', 'pause', 'outline', 'pause')}${btn('Thoát', 'exit', 'outline', 'close')}</div></header>
 ${s === 2 ? `<div class="viewpoint">${ico('user', 17)} Bạn là ${who}</div>` : ''}
 <div class="stage-floor ${s === 1 || s === 7 ? 'clear-floor' : ''}">${bubble}<div class="performers" aria-hidden="true">${hero}</div><section class="scene-dialog" aria-live="polite" aria-atomic="true">${content}</section></div></main>`
  }

  function parentHome() {
    return (
      title(
        'Đồng hành cùng Minh',
        'Theo dõi hoạt động được chia sẻ và chuẩn bị cuộc trò chuyện.',
        tag('Hồ sơ mẫu · ' + age + ' tuổi', 'green'),
      ) +
      `<div class="parent-hero"><div><div class="eyebrow">HƯỚNG DẪN PHỤ HUYNH</div><h2>5 phút để hiểu nhau hơn</h2><p>Hướng dẫn ba bước dành cho phụ huynh sau câu chuyện về tình bạn.</p><div class="actions">${btn('Mở hướng dẫn', 'nav:family', 'primary', 'heart')}${btn('Cùng trải nghiệm', 'begin', 'outline', 'play')}${btn('Chơi đổi vai', 'book-open', 'outline', 'people')}</div></div>${image()}</div><div class="three stats">${[
        ['Tiến độ chia sẻ', child.shared ? (child.done ? '1/1' : '0/1') : 'Riêng tư', 'chart'],
        ['Lời mời từ con', child.invited ? '1' : '0', 'chat'],
        ['Hoạt động đồng hành', child.familyDone ? '1' : '0', 'heart'],
      ]
        .map(
          ([l, v, i]) =>
            `<div class="stat"><span>${ico(i)}${l}</span><strong>${v}</strong><small>Trong phiên minh họa</small></div>`,
        )
        .join(
          '',
        )}</div><div class="two">${panel('Tình huống đề xuất', `<p>${T}</p>${btn('Xem tình huống', 'nav:library', 'text', 'book')}`)}${panel('Quyền riêng tư của trẻ', notice('Phụ huynh chỉ thấy tiến độ trẻ cho phép chia sẻ.', 'success') + btn('Cài đặt hồ sơ', 'nav:profile', 'text', 'settings'))}</div>`
    )
  }
  function family() {
    if (draft) return draft.guide()
    if (isBook()) return bookParent()
    const trial = mode === 'trial'
    return (
      '<div class="companion">' +
      title('5 phút cùng con', 'Hãy trò chuyện khi cả hai sẵn sàng.') +
      `<div class="two family-layout">${panel(T, `<p>Minh bị gạt khỏi nhóm học tập. Câu chuyện khuyến khích tôn trọng cảm xúc và tìm trợ giúp khi cần.</p>${['Mở lời', 'Lắng nghe', 'Kết nối'].map((t, i) => `<div class="guide-step"><span class="step-num">${i + 1}</span><div><h3>${t}</h3><p>“${guides[i]}”</p></div></div>`).join('')}<div class="actions">${trial ? btn('Kết thúc trải nghiệm', 'quit', 'primary', 'check') : btn(child.familyDone ? 'Bỏ ghi nhận hoạt động' : 'Đã cùng trò chuyện', 'familyDone', 'outline', 'check')}${btn('Để lúc khác', trial ? 'quit' : 'nav:home', 'outline')}</div>`)}<div class="stack">${panel('Ghi nhớ', notice('Không ép con trả lời hoặc kể tên bạn bè. Có thể dừng hoặc chuyển chủ đề bất kỳ lúc nào.', 'success') + `<p>12 Giây là hoạt động giáo dục, không chẩn đoán tâm lý.</p>`)}${trial ? '' : panel('Gợi ý có hữu ích không?', `<p>Phản hồi cho bản mẫu, không cần kể chuyện riêng tư.</p><div class="actions">${['Hữu ích', 'Cần cải thiện'].map((t) => btn(t, 'feedback:' + t, child.feedback === t ? 'primary' : 'outline')).join('')}</div>`)}</div></div></div>`
    )
  }
  function journey() {
    let c = role() === 'child',
      v = c || child.shared
    return (
      title(
        c ? 'Hành trình của mình' : 'Tiến độ được chia sẻ',
        c ? 'Bạn có thể học theo nhịp riêng.' : 'Không hiển thị nội dung suy ngẫm riêng tư.',
      ) +
      (v
        ? `<div class="three stats">${[
            ['Câu chuyện hoàn thành', child.done ? 1 : 0],
            ['Chủ đề khám phá', child.step || child.done ? 1 : 0],
            ['Trò chuyện cùng gia đình', child.familyDone ? 1 : 0],
          ]
            .map(([t, n]) => `<div class="stat"><span>${t}</span><strong>${n}</strong></div>`)
            .join(
              '',
            )}</div>${panel('Tình huống', `<div class="list-row">${image('small-img')}<div><h3>${T}</h3><p>${child.done ? 'Hoàn thành' : child.step ? 'Đang trải nghiệm' : 'Chưa bắt đầu'}</p></div>${btn(c ? 'Mở câu chuyện' : 'Xem gợi ý', c ? 'nav:details' : 'nav:family', 'outline')}</div>`)}`
        : panel(
            'Tiến độ được giữ riêng',
            notice('Trẻ chưa bật chia sẻ tiến độ. Phụ huynh vẫn có thể sử dụng hướng dẫn chung.', 'success') +
              btn('Mở học liệu', 'nav:family', 'outline', 'book'),
          )) +
      notice('Đây là tiến độ hoạt động, không phải điểm sức khỏe tâm lý.')
    )
  }
  const toggle = (k, t, sub) =>
    `<div class="setting"><div><b>${t}</b><p>${sub}</p></div><button class="switch" role="switch" aria-label="${t}" aria-checked="${child[k]}" data-a="toggle:${k}"><span></span></button></div>`
  function profile() {
    let c = role() === 'child'
    return (
      title(c ? 'Hồ sơ của mình' : 'Hồ sơ & quyền riêng tư', 'Quản lý thiết lập của gia đình mẫu.') +
      `<div class="two">${panel('Hồ sơ mẫu', `<div class="account big"><span class="avatar">M</span><div><h3>Minh</h3><p>${age} tuổi</p></div></div><label for="age">Nhóm tuổi mẫu</label><select id="age"><option ${age === '10–12' ? 'selected' : ''}>10–12</option><option ${age === '13–15' ? 'selected' : ''}>13–15</option></select><p class="caption">Không nhập thông tin cá nhân thật.</p>`)}${panel('Quyền riêng tư', c ? toggle('shared', 'Chia sẻ tiến độ', 'Chỉ số hoạt động, không có phản tư') + notice('Suy nghĩ riêng của bạn không được gửi đi.', 'success') + btn('Ngừng tham gia', 'withdraw', 'danger') : toggle('consent', 'Đồng ý cho trẻ tham gia', 'Trạng thái mẫu, có thể thu hồi') + toggle('notifications', 'Nhắc trò chuyện', 'Tự chọn, có thể tắt') + notice(child.shared ? 'Trẻ cho phép chia sẻ tiến độ.' : 'Trẻ đang giữ tiến độ riêng.') + btn('Đặt lại dữ liệu mẫu', 'clear', 'danger'))}</div>`
    )
  }

  function support() {
    return (
      title('Bạn có thể tìm trợ giúp', 'An toàn luôn quan trọng hơn việc hoàn thành câu chuyện.') +
      `<div class="two">${panel('Khi bạn thấy không thoải mái', `<p>Bạn có thể dừng, nghỉ một chút và tìm một người lớn đáng tin cậy như cha mẹ hoặc thầy cô.</p><div class="actions">${btn('Về trang chủ', 'quit', 'outline')}${child.step && child.consent && child.assent ? btn('Tiếp tục khi sẵn sàng', 'nav:story', 'outline') : ''}</div>`)}${panel('Báo cáo nội dung', `<p>Chỉ lý do và thời điểm báo cáo sẽ được gửi đến quản trị viên của bản mẫu.</p>${btn('Báo cáo nội dung mẫu', 'report', 'outline', 'warn')}`)}</div>`
    )
  }

  const actors = ['Minh', 'An', 'Cô Lan'],
    bgNames = ['Lớp học', 'Sân trường', 'Thư viện']

  function render(focus = false) {
    const old = document.activeElement?.dataset?.a,
      oldId = document.activeElement?.id
    let r = role(),
      html = ''

    if (page === 'login') html = login()
    else {
      switch (page) {
        case 'home':
          html = r === 'parent' ? parentHome() : ''
          break
        case 'library':
          html = childShelf()
          break
        case 'details':
          html = details()
          break
        case 'consent':
          html = consent()
          break
        case 'start':
          html = start()
          break
        case 'story':
          html = novel()
          break
        case 'handover':
          html = handover()
          break
        case 'family':
          html = family()
          break
        case 'journey':
          html = journey()
          break
        case 'profile':
          html = profile()
          break
        case 'support':
          html = support()
          break
        case 'guide':
          html = littleGuide()
          break
        default:
          html = titleMenu()
      }
    }

    root.innerHTML = shell(html)
    syncSpeech()
    if (focus) {
      window.scrollTo(0, 0)
      $('#page-title')?.focus({ preventScroll: true })
    } else if (old) {
      $$('[data-a]')
        .find((x) => x.dataset.a === old && !x.disabled)
        ?.focus({ preventScroll: true })
    } else if (oldId) document.getElementById(oldId)?.focus({ preventScroll: true })
  }
  let accountSnapshot = null
  function launchTrial(long = false, project = null) {
    beat = 0
    if (accountSnapshot === null) accountSnapshot = { ...child }
    resetTrial()
    draft = project
    mode = 'trial'
    if (long) book = { id: 1, line: 0, steps: [], selected: -1, lock: null }
    page = 'consent'
    render(true)
  }
  function finishTrial() {
    if (staffRequest) {
      const id = params.get('preview')
      location.assign(id ? '/admin?project=' + encodeURIComponent(id) : '/admin/studio')
      return
    }
    beat = 0
    if (mode === 'trial') {
      resetTrial()
      if (accountSnapshot) {
        child = accountSnapshot
        accountSnapshot = null
      }
    }
    page = 'home'
    render(true)
  }
  function begin() {
    if (role() === 'guest' || role() === 'parent') {
      launchTrial()
      return
    }
    if (!child.consent) {
      showModal(
        'Cần xác nhận của phụ huynh',
        '<p>Hãy đăng xuất, đăng nhập bằng tài khoản phụ huynh và bật đồng ý trong Hồ sơ & riêng tư. Sau đó đăng nhập lại tài khoản trẻ.</p>',
        btn('Đăng xuất', 'logout', 'primary') + btn('Để lúc khác', 'dismiss', 'outline'),
      )
      return
    }
    if (child.paused && child.assent) {
      child.paused = false
      page = 'story'
      render(true)
      return
    }
    child.step = 0
    child.persp = ''
    child.assent = false
    child.choice = child.emotion = child.quiz = -1
    nav('start')
  }

  function logout() {
    beat = 0
    closeModal()
    if (mode === 'trial') finishTrial()
    child.step = 0
    child.assent = false
    child.persp = ''
    child.choice = child.emotion = child.quiz = -1
    child.paused = false
    user = null
    page = 'home'
    render(true)
  }
  function userAction(a, k, x) {
    if (staffRequest && k === 'quit' && !draft) {
      location.assign('/admin')
      return
    }
    if (k === 'legacy') {
      location.assign('/khung-hinh')
      return
    }
    if (k === 'published') return openDraft(x, true)
    if (k === 'return-library') {
      finishTrial()
      nav('library')
      return
    }
    if (k.startsWith('draft-')) return draft?.action(k, x)
    if (k.startsWith('book-')) return bookAction(k, x)
    if (
      (isBook() || draft) &&
      ['answer', 'next', 'finish', 'reflect', 'reread', 'read-next', 'persp', 'replay'].includes(k)
    )
      return
    switch (k) {
      case 'fill':
        $('#identity').value = x
        $('#pass').value = '12giay-demo'
        $('#identity').focus()
        break
      case 'login':
        page = 'login'
        render(true)
        break
      case 'trial':
        launchTrial()
        break
      case 'filter':
        filter = x
        nav('library')
        break
      case 'begin':
        begin()
        break
      case 'allow':
        if (mode === 'trial' && page === 'consent' && $('#allow')?.checked) {
          child.consent = true
          nav('start')
        }
        break
      case 'reread':
        if (page === 'story' && child.step === 2) {
          beat = Math.max(0, beat - 1)
          render(true)
        }
        break
      case 'read-next':
        if (page === 'story' && child.step === 2) {
          beat = Math.min(2, beat + 1)
          render(true)
        }
        break
      case 'assent':
        beat = 0
        if (page === 'start' && child.consent) {
          child.assent = true
          child.step = mode === 'trial' ? 2 : 1
          child.persp = mode === 'trial' && !book ? 'minh' : ''
          nav('story')
        }
        break
      case 'quit':
        closeModal()
        if (mode === 'trial') finishTrial()
        else {
          child.step = 0
          child.assent = false
          child.paused = false
          child.choice = child.emotion = child.quiz = -1
          child.persp = ''
          nav('home')
        }
        break
      case 'persp':
        if (page === 'story' && mode !== 'trial') {
          child.persp = x
          render()
        }
        break
      case 'answer':
        if (page === 'story') {
          const [, key, n] = a.split(':')
          if (['choice', 'emotion', 'quiz'].includes(key) && (key === 'choice' || mode !== 'trial')) {
            child[key] = +n
            render()
          }
        }
        break
      case 'next':
        if (
          page === 'story' &&
          child.consent &&
          child.assent &&
          !(child.step === 1 && !child.persp) &&
          !(child.step === 3 && child.choice < 0)
        ) {
          child.step++
          render(true)
        }
        break
      case 'reflect':
        if (page === 'story' && child.step === 5) {
          child.emotion = -1
          child.step = mode === 'trial' ? 7 : 6
          if (mode === 'trial') child.done = true
          render(true)
        }
        break
      case 'finish':
        if (page === 'story' && child.step === 6) {
          child.quiz = -1
          child.done = true
          child.step = 7
          render(true)
        }
        break
      case 'pause':
        if (page === 'story') {
          showModal(
            'Tạm dừng một chút?',
            '<p>Bạn có thể quay lại khi sẵn sàng. Tiến trình tạm thời chỉ tồn tại trong phiên này.</p>',
            btn('Nghỉ một chút', 'pause-ok', 'outline') + btn('Ở lại câu chuyện', 'dismiss', 'outline'),
          )
        }
        break
      case 'pause-ok':
        closeModal()
        child.paused = true
        showModal(
          'Đã tạm dừng',
          '<p>Khi nào sẵn sàng bạn có thể tiếp tục hoặc kết thúc.</p>',
          btn('Tiếp tục', 'resume', 'outline') + btn('Kết thúc', 'quit', 'outline'),
        )
        break
      case 'resume':
        child.paused = false
        closeModal()
        render()
        break
      case 'exit':
        showModal(
          'Bạn muốn dừng câu chuyện?',
          '<p>Không cần giải thích lý do. Tiến trình chưa hoàn thành sẽ được đặt lại.</p>',
          btn('Thoát câu chuyện', 'quit', 'outline') + btn('Ở lại', 'dismiss', 'outline'),
        )
        break
      case 'help-story':
        showModal(
          'Bạn có thể tìm trợ giúp',
          '<p>Nếu không thoải mái, hãy nghỉ hoặc tìm một người lớn đáng tin cậy. Bạn có quyền dừng.</p>',
          btn('Báo cáo', 'report', 'outline', 'warn') +
            btn('Kết thúc', 'quit', 'outline') +
            btn('Quay lại', 'dismiss', 'outline'),
        )
        break
      case 'handover':
        if (page === 'story' && (child.done || draft?.complete)) {
          if (mode !== 'trial') child.invited = true
          nav('handover')
        }
        break
      case 'parent-guide':
        if (page === 'handover') {
          if (mode === 'trial') {
            page = 'family'
            render(true)
          } else {
            showModal(
              'Đăng nhập phụ huynh',
              '<p>Lời mời mẫu đã được tạo. Phụ huynh cần đăng nhập tài khoản của mình để xem khu vực đồng hành.</p>',
              btn('Đăng xuất để bàn giao', 'logout', 'primary') + btn('Đóng', 'dismiss', 'outline'),
            )
          }
        }
        break
      case 'replay':
        child.assent = false
        child.step = 0
        child.persp = ''
        child.choice = child.quiz = child.emotion = -1
        begin()
        break
      case 'familyDone':
        if (role() === 'parent' && mode !== 'trial') {
          child.familyDone = !child.familyDone
          render()
        }
        break
      case 'feedback':
        if (role() === 'parent' && mode !== 'trial') {
          child.feedback = x
          render()
          toast('Đã cập nhật phản hồi mẫu.')
        }
        break
      case 'toggle':
        if (
          page === 'profile' &&
          ((role() === 'child' && x === 'shared') ||
            (role() === 'parent' && ['consent', 'notifications'].includes(x)))
        ) {
          child[x] = !child[x]
          if (x === 'consent' && !child.consent) {
            child.assent = false
            child.step = 0
            child.choice = child.quiz = child.emotion = -1
            child.paused = false
          }
          render()
        }
        break
      case 'withdraw':
      case 'clear':
        showModal(
          'Đặt lại dữ liệu mẫu?',
          '<p>Tiến độ, lựa chọn, đồng ý và ghi nhận của gia đình mẫu sẽ được đặt lại.</p>',
          btn('Đặt lại', 'clear-ok', 'danger') + btn('Hủy', 'dismiss', 'outline'),
        )
        break
      case 'clear-ok':
        closeModal()
        resetTrial()
        nav('home')
        toast('Đã đặt lại dữ liệu mẫu.')
        break
      case 'report':
        showModal(
          'Báo cáo nội dung mẫu',
          '<p>Chỉ lý do và thời điểm gửi được chuyển đến quản trị viên trong bản mẫu.</p><label for="reason">Lý do báo cáo</label><select id="reason"><option>Nội dung chưa phù hợp</option><option>Lỗi khi chơi</option><option>Cần hỗ trợ khác</option></select>',
          btn('Gửi báo cáo', 'report-ok', 'outline') + btn('Quay lại', 'dismiss', 'outline'),
        )
        break
      case 'report-ok': {
        const reason = $('#reason')?.value
        if (!reason) return
        closeModal()
        report(reason)
          .then(() => toast('Đã gửi báo cáo cho quản trị viên.'))
          .catch(() => toast('Không gửi được báo cáo. Hãy thử lại.'))
        break
      }
    }
  }

  listen(document, 'keydown', (e) => {
    if (
      modal.open ||
      document.getElementById('voice-library') ||
      e.ctrlKey ||
      e.shiftKey ||
      e.metaKey ||
      e.altKey ||
      e.repeat ||
      /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)
    )
      return
    if (e.key === 'Escape' && navOpen) {
      navOpen = false
      render()
      return
    }
    if (e.key === 'Escape' && page === 'story') {
      e.preventDefault()
      userAction('pause', 'pause')
      return
    }
    if (draft && page === 'story' && /^[1-6a-f]$/i.test(e.key)) {
      const i = '123456abcdef'.indexOf(e.key.toLowerCase()) % 6
      const button = $('[data-a="draft-option:' + i + '"]')
      if (button) {
        button.click()
        return
      }
    }
    if (
      page === 'story' &&
      child.step === 3 &&
      ['1', '2', '3', 'a', 'b', 'c'].includes(e.key.toLowerCase())
    ) {
      let n = '123abc'.indexOf(e.key.toLowerCase()) % 3
      const q = '[data-a="' + (isBook() ? 'book-option:' : 'answer:choice:') + n + '"]'
      $(q)?.click()
      $(q)?.focus()
    }
  })

  listen(document, 'submit', async (e) => {
    if (e.target.id !== 'login-form') return
    e.preventDefault()
    const form = e.target,
      submit = form.querySelector('button[type=submit]')
    submit.disabled = true
    try {
      const account = await loginDemo($('#identity').value.trim(), $('#pass').value)
      const family = await loadFamily()
      if (!form.isConnected) return
      user = account
      child = { ...blankChild(), ...family }
      page = 'home'
      render(true)
    } catch (error) {
      if (!form.isConnected) return
      const err = $('#login-error')
      err.hidden = false
      err.textContent = error.message.includes('mẫu')
        ? error.message
        : 'Chưa kết nối được máy chủ. Vui lòng thử lại.'
      err.tabIndex = -1
      err.focus()
    } finally {
      submit.disabled = false
    }
  })

  listen(document, 'click', (e) => {
    let b = e.target.closest('[data-a]')
    if (!b || b.disabled) return
    const a = b.dataset.a,
      [k, x] = a.split(':')
    if (k === 'cast-open') {
      replayOnClose = false
      silence()
      closeModal()
      openVoiceLibrary({
        casting: draft?.casting,
        onApply: (casting) => {
          if (signal.aborted) return
          if (draft) draft.casting = casting
          speechUnavailable = ''
          spokenCue = ''
          render()
          if (!voicesEnabled) toast('Đã lưu giọng. Bấm biểu tượng loa để bật tự đọc.')
        },
      })
      return
    }
    if (k.startsWith('game-')) {
      prefUpdate(k)
      return
    }
    clickFx()
    if (k === 'dismiss') {
      closeModal()
      return
    }
    if (k === 'logout') {
      logout()
      return
    }
    if (k === 'menu') {
      navOpen = !navOpen
      render()
      return
    }
    if (k === 'nav') {
      closeModal()
      if (x === 'family' && role() !== 'parent' && mode !== 'trial') return
      nav(x)
      return
    }
    if (page === 'login' && k !== 'fill' && k !== 'trial') return
    const householdChange =
      user &&
      mode === 'account' &&
      ['toggle', 'feedback', 'familyDone', 'clear-ok', 'finish', 'handover'].includes(k)
    userAction(a, k, x)
    if (householdChange)
      syncFamily(child, () => toast('Chưa lưu được thay đổi. Kiểm tra kết nối và thử lại.'))
  })

  listen(document, 'input', (e) => {
    if (e.target.id === 'allow') $('[data-a="allow"]').disabled = !e.target.checked
  })
  listen(document, 'change', (e) => {
    if (e.target.id === 'age') {
      age = e.target.value
      render()
    }
  })
  listen(modal, 'cancel', () => {
    silence()
    if (page === 'story') child.paused = false
  })

  listen(document.querySelector('.skip'), 'click', (e) => {
    e.preventDefault()
    const m = document.getElementById('main')
    if (m) {
      m.tabIndex = -1
      m.focus()
      m.scrollIntoView()
    }
  })
  let published = []
  let loading = false
  async function refreshLibrary() {
    if (loading || signal.aborted) return
    loading = true
    try {
      const current = await listPublished()
      if (signal.aborted || !Array.isArray(current)) return
      published = current
      if (!published.length && filter === 'Mới xuất bản') filter = 'all'
      if (page === 'library') render()
    } catch {
      if (page === 'library') toast('Chỉ mở được các truyện có sẵn trên máy.')
    } finally {
      loading = false
    }
  }
  function childShelf() {
    const cards = [
      ...published.map((p) => [
        'draft',
        p.title,
        'Mới xuất bản',
        p.sceneCount + ' cảnh · 10–15 tuổi',
        'Vào câu chuyện',
        'published:' + encodeURIComponent(p.id),
        'play',
      ]),
      ['bully', T, 'Tình bạn', '10–15 tuổi · 6–8 phút', 'Xem câu chuyện', 'nav:details', 'book'],
      ['long', bookTitle, 'Đổi vai', 'Minh và An · 3 chương', 'Chơi đổi vai', 'book-open', 'people'],
      [
        'social',
        'Sự thật ngoài khung hình',
        'Cảm xúc',
        'An và Khải · Hai góc nhìn',
        'Vào câu chuyện',
        'legacy',
        'play',
      ],
      ['emotion', 'Gọi tên cảm xúc', 'Cảm xúc', 'Đang chuẩn bị'],
      ['communication', 'Lắng nghe để hiểu', 'Giao tiếp', 'Đang chuẩn bị'],
    ]
    const filters = [
      'Tất cả',
      'Tình bạn',
      'Đổi vai',
      'Cảm xúc',
      'Giao tiếp',
      ...(published.length ? ['Mới xuất bản'] : []),
    ]
    const shown = cards.filter((c) => filter === 'all' || filter === c[2])
    return `<section class="shelf-main">${title('Thư viện câu chuyện', 'Chọn chủ đề bạn muốn khám phá.')}
 <div class="filters">${filters
   .map((label, i) => {
     const key = i ? label : 'all'
     return `<button data-a="filter:${key}" class="filter ${filter === key ? 'on' : ''}" aria-pressed="${filter === key}">${label}</button>`
   })
   .join('')}</div>
 <div class="book-row">${shown.map(([image, name, category, description, action, target, icon]) => `<article class="shelf-book"><div class="book-cover cover-${image}"><div class="cover-stripe">${ico('book', 16)} ${category}</div></div><div class="book-copy"><h2>${esc(name)}</h2><p>${action ? '' : ico('lock', 17)} ${description}</p>${action ? btn(action, target, 'primary', icon) : ''}</div></article>`).join('')}</div></section>`
  }

  async function openDraft(projectId, published = false) {
    const initialPage = page
    try {
      if (projectId && !/^[\w-]+$/.test(projectId)) throw Error()
      const doc = published
        ? await getPublished(projectId)
        : projectId
          ? (await staffRequest('/projects/' + encodeURIComponent(projectId))).doc
          : await staffRequest('/sandbox')
      if (!valid(doc)) throw new Error()
      if (signal.aborted || page !== initialPage) return
      launchTrial(
        false,
        draftPlayer(
          doc,
          {
            esc,
            btn,
            ico,
            fig,
            actors,
            bgNames,
            render,
            showModal,
            voiceButton,
            gearButton,
            gIcon,
            echoButton,
            lineText,
            studioRole,
          },
          { projectId, published },
        ),
      )
    } catch {
      showModal(
        'Không mở được kịch bản',
        published
          ? '<p>Câu chuyện này hiện không còn trong thư viện.</p>'
          : '<p>Kiểm tra kết nối và phiên làm việc, sau đó thử lại.</p>',
        btn('Quay lại', 'dismiss', 'outline') +
          (published ? '' : '<a class="btn primary" href="/admin">Mở quản trị</a>'),
      )
    }
  }
  const params = new URLSearchParams(location.search)
  if (params.get('page') === 'library' || params.get('play') === 'studio' || params.has('preview'))
    page = 'library'
  listen(window, 'focus', () => {
    if (page === 'library') refreshLibrary()
  })
  signal.addEventListener(
    'abort',
    () => {
      silence()
      clearTimeout(toast.t)
      fxContext?.close()
      document.getElementById('voice-library')?.remove()
      document.body.className = ''
      document.documentElement.classList.remove('large', 'quiet')
    },
    { once: true },
  )
  render()
  if (page === 'library') refreshLibrary()
  if (staffRequest && params.get('preview')) openDraft(params.get('preview'))
  else if (staffRequest && params.get('play') === 'studio') openDraft()
}
