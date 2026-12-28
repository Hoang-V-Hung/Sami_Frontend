import type { Casting } from '@shared/model'
interface VoiceLibraryOptions {
  casting?: Casting
  allowRename?: boolean
  onApply?: (selection: Casting) => void
}
import { profiles, roles, speeds, voicePreview } from '@shared/catalog'
import { preferences, savePreferences, playSample, stopLine } from './player'

export function openVoiceLibrary({ casting, allowRename = false, onApply }: VoiceLibraryOptions = {}) {
  if (document.getElementById('voice-library')) return
  const dialog = document.createElement('dialog')
  dialog.id = 'voice-library'
  dialog.setAttribute('aria-labelledby', 'voice-title')
  const selection = casting ? structuredClone(casting) : preferences()
  const options = (who: number) =>
    profiles
      .map(
        (p) =>
          `<option value="${p.id}" ${selection[who].profile === p.id ? 'selected' : ''}>${p.name} · ${p.tone}</option>`,
      )
      .join('')
  const rates = (who: number) =>
    speeds
      .map(
        (n) =>
          `<option value="${n}" ${n === selection[who].rate ? 'selected' : ''}>${String(n).replace('.', ',')}×</option>`,
      )
      .join('')
  dialog.innerHTML = `
  <div class="vl-top"><div><h2 id="voice-title">Thư viện giọng nói</h2><p>Chọn giọng AI và tốc độ riêng cho từng vai.</p></div><button aria-label="Đóng" data-close>×</button></div>
  <div class="vl-body">
  ${roles
    .map(
      ({ who, label }) => `<div class="vl-row" data-role="${who}">
    <strong><span class="vl-photo" data-face="${who}" aria-hidden="true">${who < 0 ? '♫' : ''}</span><span data-label></span></strong>
    <select aria-label="Giọng của ${label}" data-field="profile">${options(who)}</select>
    <select aria-label="Tốc độ của ${label}" data-field="rate">${rates(who)}</select>
    <button data-sample aria-label="Nghe thử ${label}">▶ Nghe thử</button></div>`,
    )
    .join('')}
  <p class="vl-status" aria-live="polite">Bạn có thể dùng một giọng cho nhiều vai.</p>
  <p class="vl-note">VieNeu tạo giọng ngay trên máy chủ của trò chơi. Bạn có thể dùng lại giọng đã chọn cho kịch bản khác.</p>
  <p class="vl-note" data-availability></p>
  </div>
  <div class="vl-bottom"><button type="button" data-close>Hủy</button><button type="button" data-save>Áp dụng</button></div>`
  document.body.append(dialog)
  for (const { who, label } of roles) {
    const row = dialog.querySelector('[data-role="' + who + '"]')!
    const name = casting?.[who]?.label || label
    const target = row.querySelector('[data-label]')!
    if (allowRename && who >= 0) {
      const input = document.createElement('input')
      input.value = name
      input.maxLength = 24
      input.setAttribute('aria-label', 'Tên nhân vật ' + (who + 1))
      input.dataset.field = 'label'
      input.autocomplete = 'off'
      target.replaceWith(input)
    } else target.textContent = name
    row.querySelector('[data-field=profile]')!.setAttribute('aria-label', 'Giọng của ' + name)
    row.querySelector('[data-field=rate]')!.setAttribute('aria-label', 'Tốc độ của ' + name)
    row.querySelector('[data-sample]')!.setAttribute('aria-label', 'Nghe thử ' + name)
    selection[who].label = name
  }
  const status = dialog.querySelector('.vl-status')!
  if (allowRename)
    status.textContent = 'Đổi tên nhân vật trong ô bên cạnh ảnh. Tên và giọng sẽ được lưu với kịch bản.'
  const hint = dialog.querySelector('[data-availability]')!
  fetch('/api/speech')
    .then((r) => r.json())
    .then((result) => {
      hint.textContent = result.enabled
        ? 'Lần đọc đầu tiên có thể mất vài giây để tải mô hình.'
        : 'Máy chủ chưa bật VieNeu. Bạn có thể lưu phân vai trước khi nghe thử.'
    })
    .catch(() => {
      hint.textContent = 'Máy chủ giọng nói chưa kết nối.'
    })
  let playing: HTMLButtonElement | null = null
  function stop() {
    if (playing) {
      playing.textContent = '▶ Nghe thử'
      playing.removeAttribute('aria-pressed')
    }
    playing = null
    stopLine()
  }
  dialog.onclose = () => {
    stop()
    dialog.remove()
    if (dialog.returnValue === 'apply') onApply?.(selection)
  }
  dialog.addEventListener('change', (e) => {
    if (!(e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement)) return
    const field = e.target.dataset.field
    const who = e.target.closest<HTMLElement>('.vl-row')?.dataset.role
    if (!who || !selection[who]) return
    stop()
    if (field === 'rate') selection[who].rate = Number(e.target.value)
    else if (field === 'label' || field === 'profile') selection[who][field] = e.target.value
    status.textContent = 'Bấm Nghe thử để kiểm tra lựa chọn.'
  })
  dialog.addEventListener('click', async (e) => {
    if (!(e.target instanceof Element)) return
    const button = e.target.closest('button')
    if (!button) return
    if (button.hasAttribute('data-close')) return dialog.close()
    if (button.hasAttribute('data-save')) {
      for (const input of dialog.querySelectorAll<HTMLInputElement>('[data-field=label]')) {
        const who = input.closest<HTMLElement>('.vl-row')!.dataset.role!
        if (!input.value.trim()) {
          status.textContent = 'Hãy nhập tên cho từng nhân vật.'
          input.focus()
          return
        }
        selection[who].label = input.value.trim()
      }
      const defaults = Object.fromEntries(
        roles.map(({ who }) => {
          const { profile, rate } = selection[who]
          return [who, { profile, rate }]
        }),
      )
      if (!savePreferences(defaults)) console.warn('Cài đặt giọng nói chỉ có hiệu lực trong phiên này.')
      dialog.close('apply')
      return
    }
    const again = playing === button
    stop()
    if (again) {
      status.textContent = 'Đã dừng.'
      return
    }
    const { profile, rate } = selection[button.closest<HTMLElement>('.vl-row')!.dataset.role!]
    const item = profiles.find((p) => p.id === profile)
    status.textContent = `Đang tạo giọng ${item!.name} · “${voicePreview}”`
    button.textContent = '■ Dừng'
    button.setAttribute('aria-pressed', 'true')
    playing = button
    let problem = 'Không thể phát giọng thử. Kiểm tra thiết bị và kết nối.'
    const ok = await playSample(profile, rate, (message) => {
      problem = message
    })
    if (playing === button) {
      stop()
      status.textContent = ok ? `Đã phát giọng ${item!.name}.` : problem
    }
  })
  dialog.showModal()
}
