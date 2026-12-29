import { modal, cancel, closeModal } from '../dialogs/modal'
import { esc, btn } from '../view/controls'
import { keep } from '../core/history'
import { save } from './persistence'
import { go } from '../core/navigation'
import { list } from '../core/selection'
import { type Editor } from '../core/context'
import { valid } from '@shared/schema'
import { type StudioDoc } from '@shared/model'

export function confirmReplace(ctx: Editor, d: StudioDoc) {
  function replace() {
    keep(ctx)
    ctx.doc = d
    closeModal(ctx)
    save(ctx)
    go(ctx, list(ctx)[0].id)
  }
  if (ctx.status === 'new') return replace()
  modal(
    ctx,
    'Thay bản nháp hiện tại?',
    '<p>Bản nháp sẽ được thay bằng “' +
      esc(d.title) +
      '”. Bạn có thể tải bản hiện tại về máy trước khi tiếp tục.</p>',
    btn('export', 'save', 'Tải bản hiện tại', 'border') +
      cancel() +
      btn('replace', null, 'Tiếp tục', 'purple'),
  )
  ctx.$('[data-do="replace"]').onclick = replace
}

export function bindImport(ctx: Editor) {
  ctx.listen(ctx.$('#load'), 'change', async (e) => {
    const f = (e.target as HTMLInputElement).files?.[0]
    if (!f) return
    try {
      if (f.size > 2 * 1024 * 1024) throw Error()
      const d = JSON.parse(await f.text())
      if (ctx.signal.aborted) return
      if (!valid(d)) throw Error()
      confirmReplace(ctx, d)
    } catch {
      if (ctx.signal.aborted) return
      modal(
        ctx,
        'Không mở được tệp',
        '<p>Chọn tệp JSON của SAMI Studio, dung lượng tối đa 2 MB.</p>',
        btn('project', 'left', 'Quay lại', 'border'),
      )
    }
    ;(e.target as HTMLInputElement).value = ''
  })
}

export function exportFile(ctx: Editor) {
  const a = document.createElement('a')
  const url = URL.createObjectURL(new Blob([JSON.stringify(ctx.doc, null, 2)], { type: 'application/json' }))
  a.href = url
  a.download = '12Giay-' + ctx.doc.title.replace(/[^\p{L}\p{N}]+/gu, '-') + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
