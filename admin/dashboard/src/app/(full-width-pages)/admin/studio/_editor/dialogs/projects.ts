import { samples } from '@shared/stories'
import { validate } from '@shared/branches'
import { defaultTopic, type TopicRow } from '@shared/topics'
import { logoutStaff, staffRequest } from '@/lib/staff'
import { readMetadata, type Project } from '@/components/workspace/model'
import type { Editor } from '../core/context'
import { leaveStudio, showSaveError, syncDraft } from '../data/persistence'
import { projectError } from '../data/project'
import { btn, esc, ic } from '../view/controls'
import { verify } from './dialogs'
import { cancel, modal } from './modal'

export function studioUrl(id: string) {
  return '/admin/studio?project=' + encodeURIComponent(id)
}

// Flush any pending scene edits before using the current revision or leaving Studio.
async function run(ctx: Editor, action: () => Promise<string>, creating = false) {
  if (ctx.dlg.inert) return
  if (ctx.status === 'pending' && !creating) {
    ctx.dlg.querySelector('[role=alert]')!.textContent = 'Hãy lưu bản nháp trước khi tiếp tục.'
    return
  }
  ctx.dlg.inert = true
  ctx.dlg.setAttribute('aria-busy', 'true')
  try {
    if (!(await syncDraft(ctx))) {
      if (!ctx.signal.aborted) showSaveError(ctx)
      return
    }
    if (ctx.signal.aborted) return
    const url = await action()
    if (ctx.signal.aborted) return
    if (ctx.isNew && creating) ctx.status = 'saved'
    if (url === '/signin') location.replace(url)
    else ctx.router.replace(url)
  } catch (error) {
    if (!ctx.signal.aborted) {
      const alert = ctx.dlg.querySelector<HTMLElement>('[role=alert]')!
      alert.textContent = projectError(error)
      alert.scrollIntoView({ block: 'nearest' })
    }
  } finally {
    ctx.dlg.inert = false
    ctx.dlg.removeAttribute('aria-busy')
  }
}

export function signOut(ctx: Editor) {
  return run(ctx, async () => {
    await logoutStaff()
    return '/signin'
  })
}

export function copyProject(ctx: Editor, id: string, revision: number) {
  return run(ctx, async () => {
    const version = ctx.staff?.id === id ? ctx.staff.revision : revision
    const path = '/projects/' + encodeURIComponent(id) + '/versions/' + version + '/copies'
    const copy = await staffRequest<Project>(path, 'POST')
    return studioUrl(copy.id)
  })
}

export function templates(ctx: Editor) {
  const warning = ctx.status === 'pending'
    ? 'Nội dung đang soạn chưa lưu. Nếu tạo bản nháp từ mẫu, bạn sẽ rời trang này và mất các thay đổi.'
    : 'Chọn một mẫu để tạo bản nháp riêng rồi chỉnh sửa trong Studio.'
  modal(ctx, 'Dùng mẫu', `<p>${warning}</p><div class="script-templates">${samples.map(s =>
    `<button class="script-row border" type="button">
      <span><strong>${esc(s.title)}</strong> · ${s.chapterCount} chương, 2 vai
      <small>${esc(s.summary)}</small></span><span>Tạo bản nháp ${ic('right')}</span>
    </button>`).join('')}</div><p role="alert"></p>`, cancel())
  ctx.dlg.querySelectorAll<HTMLButtonElement>('.script-templates button').forEach((button, i) => {
    button.onclick = () => run(ctx, async () => {
      const { id: template, title, summary, topic } = samples[i]
      const draft = await staffRequest<Project>('/projects', 'POST', { template, title, summary, topic })
      return studioUrl(draft.id)
    }, true)
  })
}

export function returnToOverview(ctx: Editor) {
  if (ctx.status !== 'pending') return leaveStudio(ctx, '/admin')
  modal(ctx, 'Lưu trước khi về tổng quan?',
    '<p>Kịch bản mới chưa được lưu. Bạn có thể lưu bản nháp để tiếp tục biên tập sau.</p>',
    btn('discard-new', null, 'Bỏ thay đổi', 'danger') +
    btn('dismiss', null, 'Ở lại', 'border') +
    btn('save-and-leave', 'save', 'Lưu và về tổng quan', 'purple'), 'leave-script')
  ctx.$('[data-do="save-and-leave"]').onclick = () => createDraft(ctx, true)
  ctx.$('[data-do="discard-new"]').onclick = () => {
    ctx.status = 'new'
    ctx.router.replace('/admin')
  }
}

export async function createDraft(ctx: Editor, returnHome = false) {
  modal(ctx, 'Lưu bản nháp', `<form id="new-script" class="script-form">
    <p>${ctx.doc.scenes.length} cảnh · Sau lần lưu đầu tiên, Studio sẽ tự động lưu mỗi khi bạn chỉnh sửa.</p>
    <label class="field">Tên kịch bản<input name="title" required maxlength="88" autofocus
      placeholder="Đặt tên cho câu chuyện" value="${ctx.doc.title === 'Kịch bản mới' ? '' : esc(ctx.doc.title)}"></label>
    <label class="field">Chủ đề<select name="topic" required disabled><option>Đang tải chủ đề…</option></select></label>
    <label class="field">Tóm tắt<textarea name="summary" rows="3" required maxlength="1000" placeholder="Giới thiệu ngắn để người chơi chọn truyện"></textarea></label>
    <p role="alert"></p>
  </form>`, cancel() + `<button type="submit" form="new-script" class="btn purple" disabled>${ic(returnHome ? 'save' : 'add')} ${returnHome ? 'Lưu và về tổng quan' : 'Tạo bản nháp'}</button>`, 'save-script')
  const form = ctx.$<HTMLFormElement>('#new-script')
  const select = form.querySelector('select')!
  const submit = ctx.$<HTMLButtonElement>('[form="new-script"]')
  form.oninput = e => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) e.target.setCustomValidity('')
  }
  form.onsubmit = e => {
    e.preventDefault()
    if (submit.disabled) return
    const data = readMetadata(form)
    if (!data) return
    void run(ctx, async () => {
      const draft = await staffRequest<Project>('/projects', 'POST', {
        ...data, doc: ctx.doc,
      })
      return returnHome ? '/admin' : studioUrl(draft.id)
    }, true)
  }
  try {
    const topics = await staffRequest<TopicRow[]>('/topics')
    if (!form.isConnected) return
    const visible = topics.filter(t => t.visible)
    if (!visible.length) throw Error('Chưa có chủ đề đang hiển thị. Hãy kiểm tra danh sách chủ đề.')
    select.replaceChildren(...visible.map(t => new Option(t.title, t.code, false, t.code === defaultTopic)))
    select.disabled = submit.disabled = false
  } catch (error) {
    select.replaceChildren(new Option('Chưa tải được chủ đề'))
    form.querySelector('[role=alert]')!.textContent = projectError(error)
  }
}

export function submitDraft(ctx: Editor) {
  const project = ctx.staff
  if (!project) return
  if (validate(ctx.doc).length) return verify(ctx)
  modal(ctx, 'Kiểm tra và gửi duyệt', `<p><strong>${esc(ctx.doc.title)}</strong> · ${ctx.doc.scenes.length} cảnh</p>
    <p>Đã kiểm tra liên kết cảnh. Có ${ctx.doc.scenes.filter(s => s.caution).length} cảnh kèm lưu ý và ${ctx.doc.guide.filter(t => t.trim()).length} gợi ý cho gia đình.</p>
    <p>Bản lưu mới nhất sẽ được khóa để thẩm định tâm lý và pháp lý. Chỉ quản trị viên có thể xuất bản sau khi đủ hai phiếu.</p>
    <label class="field">Ghi chú gửi duyệt<textarea id="submit-note" rows="3" maxlength="2000" placeholder="Cảnh hoặc lựa chọn cần xem kỹ"></textarea></label>
    <p role="alert"></p>`, cancel() + btn('admin', 'book', 'Xem học liệu', 'border') +
    btn('confirm-submit', 'next', 'Xác nhận gửi', 'purple'), 'send-script')
  ctx.$('[data-do="confirm-submit"]').onclick = () => run(ctx, async () => {
    await staffRequest('/projects/' + encodeURIComponent(project.id) + '/submit', 'POST', {
      revision: project.revision, note: ctx.$<HTMLTextAreaElement>('#submit-note').value.trim(),
    })
    return ctx.adminUrl
  })
}
