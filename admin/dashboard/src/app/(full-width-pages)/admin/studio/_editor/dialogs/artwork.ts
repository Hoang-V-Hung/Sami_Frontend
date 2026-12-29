import { actorNames, backgrounds } from '@shared/model'
import { appearance, backdrop } from '@shared/artwork'
import { profiles, roles } from '@shared/catalog'
import type { Editor } from '../core/context'
import { change } from '../core/history'
import { cur } from '../core/selection'
import { addToScene, assignVoice, checkBudget, editableArt, removeVisual } from '../data/artwork'
import { prepareImage } from '../data/images'
import { btn, esc, ic } from '../view/controls'
import { option } from '../view/fields'
import { cancel, closeModal, modal } from './modal'

function remove(ctx: Editor, person: boolean, id: number) {
  const label = person ? ctx.names[id] : ctx.bgNames[id]
  const impact = person
    ? 'Nhân vật sẽ được gỡ khỏi tất cả các cảnh. Người kể sẽ đọc các câu thoại của nhân vật này.'
    : 'Các cảnh dùng ảnh này sẽ chuyển về phông nền lớp học.'
  modal(ctx, 'Xóa “' + label + '”?', `<p>${impact}</p>`,
    cancel() + btn('confirm-remove', 'trash', 'Xóa khỏi kịch bản', 'danger'))
  ctx.$('[data-do="confirm-remove"]').onclick = () => change(ctx, () => {
    removeVisual(ctx.doc, person, id)
    ctx.actor = -1
    closeModal(ctx)
  })
}

export function artworkDialog(ctx: Editor, person: boolean, index: number) {
  const create = !Number.isInteger(index)
  const kind = person ? 'nhân vật' : 'phông nền'
  const id = create ? (person ? ctx.names.length : ctx.bgNames.length) : index
  const place = person ? undefined : backdrop(ctx.doc.art, id)
  const photo = !person ? place?.image : create ? undefined : appearance(ctx.doc.art, id)
  const name = create ? '' : person ? ctx.names[id] : place?.label
  const profile = ctx.doc.casting?.[id]?.profile ?? roles.find(r => r.who === id)?.defaultId ?? 'bacnu'
  const canRemove = !create && (!person || id >= actorNames.length)
  const voice = profiles.map(p => option(p.id, p.name + ' · ' + p.tone, profile)).join('')
  const title = (create ? 'Thêm ' : 'Sửa ') + kind
  modal(ctx, title, `<form id="art-form">
    <label class="field">Tên ${kind}<input name="label" required maxlength="${person ? 24 : 60}" autofocus
      placeholder="${person ? 'Ví dụ: Mai' : 'Ví dụ: Vườn trường'}" value="${esc(name)}"></label>
    <label class="image-picker">
      <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" aria-label="Chọn ảnh ${kind}">
      <span class="image-preview" hidden></span>
      <span>${ic('open')} Chọn ảnh hoặc thả vào đây</span>
      <small>JPG, PNG, WebP · Tối đa 12 MB${person ? ' · Nên dùng PNG nền trong suốt' : ''}</small>
    </label>
    ${person ? `<label class="field">Hình nhân vật<select name="look">
      ${option(-1, 'Ảnh tải lên', typeof photo === 'number' ? photo : -1)}
      ${actorNames.map((label, i) => option(i, 'Mẫu ' + label, typeof photo === 'number' ? photo : -1)).join('')}
    </select></label><label class="field">Giọng nói<select name="voice">${voice}</select></label>` : ''}
    <small>${create ? 'Tự động thêm vào cảnh hiện tại. Bạn có thể dùng lại ở cảnh khác.' : 'Thay đổi áp dụng cho mọi cảnh dùng ' + kind + ' này.'}</small>
    <p role="alert"></p>
  </form>`, (canRemove ? btn('remove-art', 'trash', 'Xóa', 'danger') : '') + cancel() +
    `<button type="submit" class="btn purple" form="art-form">${create ? 'Thêm vào cảnh' : 'Lưu thay đổi'}</button>`, 'art-dialog')
  const form = ctx.$<HTMLFormElement>('#art-form')
  const picker = form.querySelector('label.image-picker')!
  const input = form.querySelector<HTMLInputElement>('[name=photo]')!
  const label = form.querySelector<HTMLInputElement>('[name=label]')!
  const look = form.querySelector<HTMLSelectElement>('[name=look]')
  const preview = form.querySelector<HTMLElement>('.image-preview')!
  const submit = ctx.$<HTMLButtonElement>('[form="art-form"]')
  const error = form.querySelector('[role=alert]')!
  let upload = typeof photo === 'string' ? { image: photo, preview: place?.preview ?? '' } : undefined
  let request = 0

  function show() {
    const preset = Number(look?.value ?? -1)
    preview.hidden = preset < 0 && !upload
    preview.style.background = preset >= 0
      ? `url("/studio/characters.png") ${preset * 50}% top / 300% 100% no-repeat`
      : upload ? `url("${upload.image}") center / contain no-repeat` : ''
    preview.classList.toggle('preset', preset >= 0)
  }
  show()
  if (look) look.onchange = show
  if (canRemove) ctx.$('[data-do="remove-art"]').onclick = () => remove(ctx, person, id)

  async function read(file?: File) {
    if (!file) return
    const token = ++request
    submit.disabled = true
    error.textContent = ''
    picker.classList.add('processing')
    try {
      const image = await prepareImage(file, person)
      if (token !== request || !form.isConnected) return
      upload = image
      if (look) look.value = '-1'
      if (!label.value.trim()) label.value = file.name.replace(/\.[^.]+$/, '').slice(0, label.maxLength)
      show()
    } catch (e) {
      if (token === request) error.textContent = e instanceof Error ? e.message : 'Không tải được ảnh.'
    } finally {
      if (token === request) {
        picker.classList.remove('processing')
        submit.disabled = false
      }
    }
  }
  input.onchange = () => { void read(input.files?.[0]); input.value = '' }
  picker.addEventListener('dragover', e => e.preventDefault())
  picker.addEventListener('drop', e => {
    e.preventDefault()
    void read((e as DragEvent).dataTransfer?.files[0])
  })

  form.onsubmit = event => {
    event.preventDefault()
    if (submit.disabled) return
    const text = label.value.trim()
    if (!text) { error.textContent = 'Hãy nhập tên ' + kind + '.'; return }
    const art = editableArt(ctx.doc)
    const preset = Number(look?.value ?? -1)
    if (preset < 0 && !upload) {
      error.textContent = person ? 'Chọn ảnh tải lên hoặc một hình mẫu.' : 'Hãy chọn ảnh phông nền.'
      return
    }
    if (person) art.characters[id] = preset >= 0 ? preset : upload!.image
    else art.backgrounds[id - backgrounds.length] = { label: text, ...upload! }
    try { checkBudget(art) } catch (e) {
      error.textContent = e instanceof Error ? e.message : 'Không lưu được ảnh.'
      return
    }
    change(ctx, () => {
      ctx.doc.art = art
      const scene = cur(ctx)
      if (person) {
        assignVoice(ctx.doc, id, text, String(new FormData(form).get('voice')))
        if (create) addToScene(scene, id)
        ctx.actor = id
      } else scene.bg = id
      closeModal(ctx)
    })
    ctx.$('[data-do="' + (person ? 'person:' : 'bg:') + id + '"]')?.scrollIntoView({ block: 'nearest' })
  }
}
