import type { Editor } from '../core/context'
import { staffRequest } from '@/lib/staff'
import { formatDate, normalize, states, type ProjectRow } from '@/components/workspace/model'
import { projectError } from '../data/project'
import { leaveStudio } from '../data/persistence'
import { btn, esc, ic } from '../view/controls'
import { modal } from './modal'
import { copyProject, signOut, studioUrl } from './projects'

function entry(row: ProjectRow, current: boolean) {
  const editable = row.status === 'draft' || row.status === 'changes'
  const label = current ? 'Đang mở' : editable ? 'Biên tập' : 'Chi tiết'
  return `<li>
    <button type="button" class="script-row" ${current ? 'disabled' : ''}>
      <span><strong>${esc(row.title)}</strong>
      <small><b class="status-${row.status}">${states[row.status]}</b> · ${row.sceneCount} cảnh · ${formatDate(row.updatedAt)}</small></span>
      <span>${label} ${ic(current ? 'check' : 'right', 16)}</span>
    </button>
    ${btn('copy-version', 'copy', '', 'border', 'Nhân bản ' + row.title)}
  </li>`
}

export async function library(ctx: Editor) {
  modal(ctx, 'Kịch bản', `<div class="script-tools">
      ${ctx.isNew ? btn('draft', 'save', 'Lưu bản nháp', 'purple') : btn('new-project', 'add', 'Tạo kịch bản mới', 'purple')}
      ${btn('project', 'pen', 'Đổi tên và tệp JSON', 'border')}
      ${ctx.staff ? btn('admin', 'book', 'Thông tin và học liệu', 'border') : ''}
      ${!ctx.isNew && !ctx.doc.chapters ? btn('launch', 'go', 'Vào game', 'border') : ''}
    </div>
    <input type="search" placeholder="Tìm theo tên kịch bản" aria-label="Tìm theo tên kịch bản">
    <ul class="script-list" aria-live="polite">Đang tải kịch bản…</ul>
    <p role="alert"></p>`,
    btn('home', 'left', 'Về tổng quan', 'border') +
    (ctx.staff || ctx.isNew ? btn('sandbox', 'pen', 'Bản thử chung', 'border') : '') +
    btn('signout', 'go', 'Đăng xuất', 'border'), 'script-library')
  const list = ctx.$<HTMLUListElement>('.script-list')
  const search = ctx.$<HTMLInputElement>('.script-library input')
  ctx.$('[data-do="signout"]').onclick = () => signOut(ctx)
  if (ctx.staff || ctx.isNew) ctx.$('[data-do="sandbox"]').onclick = () => leaveStudio(ctx, '/admin/studio')
  try {
    const projects = await staffRequest<ProjectRow[]>('/projects')
    if (!list.isConnected) return
    list.innerHTML = projects.map(p => entry(p, p.id === ctx.staff?.id)).join('') +
      '<li class="muted">Chưa có kịch bản phù hợp.</li>'
    const rows = Array.from(list.querySelectorAll('li'))
    projects.forEach((p, index) => {
      const editable = p.status === 'draft' || p.status === 'changes'
      rows[index].querySelector('button')!.onclick = () => leaveStudio(ctx,
        editable ? studioUrl(p.id) : '/admin?project=' + encodeURIComponent(p.id))
      rows[index].querySelector<HTMLButtonElement>('[data-do="copy-version"]')!.onclick =
        () => copyProject(ctx, p.id, p.revision)
    })
    function filter() {
      const term = normalize(search.value)
      let count = 0
      projects.forEach((p, index) => {
        rows[index].hidden = !normalize(p.title).includes(term)
        if (!rows[index].hidden) count++
      })
      rows[projects.length].hidden = count > 0
    }
    search.oninput = filter
    filter()
  } catch (error) {
    list.textContent = projectError(error)
  }
}
