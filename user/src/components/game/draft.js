// Follow the saved links by scene ID. Studio drafts may still contain unfinished links.
export function draftPlayer(doc, ui, { projectId, published = false } = {}) {
  const {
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
  } = ui
  const title = esc(doc.title.trim() || 'Kịch bản chưa đặt tên')
  const preview = projectId && !published
  const label = published ? 'Đã xuất bản' : preview ? 'Xem trước' : 'Bản nháp'
  const back = published
    ? btn('Về thư viện', 'return-library', 'outline', 'book')
    : preview
      ? '<a class="btn outline" href="/admin?project=' + encodeURIComponent(projectId) + '">Về quản trị</a>'
      : '<a class="btn outline" href="/admin/studio">Về Studio</a>'
  let scene = doc.scenes[0],
    line = 0,
    selected = -1,
    complete = false
  const last = () => line === scene.lines.length - 1
  const choice = () => scene.type === 'choice' && last()
  function consent() {
    return `<article class="family-paper"><div class="paper-art"><div class="chapter-box"><span>${ico('book', 19)} ${published ? 'Dấu Chân' : '12 Giây Studio'}</span><h2>${title}</h2><p>${doc.scenes.length} cảnh · ${label}</p></div></div>
  <div class="paper-copy"><div class="kicker">Dành cho phụ huynh</div><h1 id="page-title" tabindex="-1">${published ? 'Trước khi bắt đầu' : 'Chơi thử kịch bản'}</h1>
  <p>${published ? 'Câu chuyện có nhiều cách kết thúc. Bạn và trẻ có thể cùng chọn cách ứng xử.' : 'Đây là bản xem trước từ Studio. Hãy đọc nội dung và các lựa chọn trước khi chơi.'} Bạn có thể tạm dừng hoặc thoát bất cứ lúc nào.</p>
  <label class="check-row"><input type="checkbox" id="allow">Tôi đã xem kịch bản và đồng ý để trẻ tự quyết định tham gia.</label>
  <div class="actions">${btn('Xác nhận và đưa máy cho trẻ', 'allow', 'primary', 'check', true)}${back}</div></div></article>`
  }
  function start() {
    return `<article class="invite-card"><div class="kicker">Đến lượt bạn</div><h1 id="page-title" tabindex="-1">${title}</h1><p>Bạn có thể nghỉ hoặc dừng khi muốn. Mình bắt đầu nhé?</p><small>Một số câu có giọng đọc do AI tạo.</small><div class="actions equal">${btn('Mình muốn bắt đầu', 'assent', 'outline', 'play')}${btn('Mình chưa muốn', 'quit', 'outline', 'close')}</div></article>`
  }
  function guide() {
    return `<article class="invite-card"><div class="kicker">Gợi ý cho gia đình</div><h1 id="page-title" tabindex="-1">${title}</h1>
  ${doc.guide.map((text, index) => `<div class="guide-step"><span class="step-num">${index + 1}</span><p>${esc(text)}</p></div>`).join('')}
  <div class="actions">${btn('Kết thúc', 'quit', 'primary', 'check')}${back}</div></article>`
  }
  function action(key, x) {
    if (key === 'draft-replay') {
      scene = doc.scenes[0]
      complete = false
      line = 0
      selected = -1
    } else if (complete) return
    else if (key === 'draft-option' && choice() && scene.options[x]) {
      selected = Number(x)
      render()
      return
    } else if (key === 'draft-back' && line > 0) {
      line--
      selected = -1
    } else if (key === 'draft-next') {
      if (!last()) line++
      else if (scene.type === 'end') complete = true
      else {
        const id = choice() ? scene.options[selected]?.to : scene.to
        const next = doc.scenes.find((s) => s.id === id)
        if (!next) {
          showModal(
            'Cảnh chưa được nối',
            '<p>Chọn cảnh đích trong mục Liên kết của Studio để chơi tiếp.</p>',
            btn('Quay lại', 'dismiss', 'outline') + back,
          )
          return
        }
        scene = next
        line = 0
        selected = -1
      }
    }
    render(true)
  }
  function cue() {
    if (complete) return null
    const entry = scene.lines[line]
    return ['studio-' + scene.id + '-' + line, entry.text, studioRole(entry)]
  }
  function novel(balloons) {
    const entry = scene.lines[line]
    const place = bgNames[scene.bg]
    const name = esc(doc.casting?.[entry.who]?.label || actors[entry.who] || place)
    const speaker = scene.cast.find((a) => a.who === entry.who)
    const hero = scene.cast
      .map(
        (a) =>
          `<div class="player-cutout draft-actor ${speaker && speaker !== a ? 'faded' : ''}" style="--at:${a.x}%;--scale:${a.size / 100}">${fig(a.who, 50, 100)}</div>`,
      )
      .join('')
    const speech = `<div class="speaker">${name}</div>${lineText(entry.text)}`
    const bubble =
      !complete && balloons && speaker && !choice() && entry.text.length < 80
        ? `<section class="quote-box who-${speaker.x > 50 ? 1 : 0}">${speech}</section>`
        : ''
    const options = choice()
      ? `<h2>${esc(scene.question)}</h2><div class="answers">${scene.options.map((o, i) => `<button class="answer ${selected === i ? 'selected' : ''}" data-a="draft-option:${i}" aria-pressed="${selected === i}"><span class="letter">${String.fromCharCode(65 + i)}</span><span>${esc(o.text)}</span></button>`).join('')}</div>`
      : ''
    const footer = `<div class="dialog-actions"><span class="scene-caption">${place} · ${line + 1}/${scene.lines.length}</span>${echoButton()}${line ? btn('Câu trước', 'draft-back', 'text', 'back') : ''}${btn(last() && scene.type === 'end' ? 'Hoàn thành' : choice() ? 'Xem điều xảy ra' : 'Tiếp tục', 'draft-next', 'primary', 'play', choice() && scene.options.length > 0 && selected < 0)}</div>`
    const end = `<div class="paper-emblem">${ico('plane', 38)}</div><h2>Bạn đã đi hết câu chuyện!</h2><p>${title}</p><div class="actions">${btn('Bàn giao thiết bị', 'handover', 'primary', 'people')}${btn('Chơi lại', 'draft-replay', 'outline', 'play')}${back}</div>`
    return `<main id="main" class="visual-novel draft-game scene-${complete ? 7 : choice() ? 3 : 2} ${bubble ? 'balloon-mode' : ''}"><div aria-hidden="true" class="set-back bg${scene.bg}"></div>
   <header class="play-hud"><div class="scene-status"><h1 id="page-title" tabindex="-1">${complete ? 'Hoàn thành' : esc(scene.title)} <span>${published ? '12 Giây' : label}</span></h1></div><div class="game-tools">${voiceButton()}${gearButton()}${gIcon('help', 'help-story', 'Cần trợ giúp')}${btn('Tạm dừng', 'pause', 'outline', 'pause')}${btn('Thoát', 'exit', 'outline', 'close')}</div></header>
   <div class="stage-floor ${complete ? 'clear-floor' : ''}">${bubble}<div class="performers" aria-hidden="true">${complete ? '' : hero}</div><section class="scene-dialog" aria-live="polite">${complete ? end : (bubble ? '' : speech) + options + footer}</section></div></main>`
  }
  return {
    casting: doc.casting,
    projectId,
    published,
    consent,
    start,
    guide,
    action,
    cue,
    novel,
    get complete() {
      return complete
    },
  }
}
