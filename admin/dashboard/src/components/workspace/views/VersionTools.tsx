import { useState } from 'react'
import { useStaff } from '@/context/StaffContext'
import { staffRequest } from '@/lib/staff'
import type { Project } from '../model'
import { Button } from '../Controls'

export function VersionTools({project,busy}:{project:Project;busy:boolean}) {
  const { navigate, refresh } = useStaff()
  const [version,set] = useState(project.revision)
  const [error,warn] = useState('')
  const [working,wait] = useState(false)
  const base = '/projects/'+encodeURIComponent(project.id)
  async function run(remove = false) {
    if (busy || working) return
    wait(true)
    try {
      if (remove) {
        await staffRequest(base+'?revision='+project.revision,'DELETE')
        navigate('/admin?page=cms', true)
      } else {
        const copy = await staffRequest<Project>(base+'/versions/'+version+'/copies','POST')
        navigate('/admin?project='+encodeURIComponent(copy.id))
      }
      void refresh()
    } catch (e) { warn(e instanceof Error ? e.message : 'Chưa thể cập nhật kịch bản.') }
    finally { wait(false) }
  }
  return <details className="panel">
    <summary>Nhân bản và quản lý phiên bản</summary>
    <div className="stack mt-4">
      <label className="form-row">Phiên bản đã lưu
        <select value={version} onChange={e => set(Number(e.target.value))}>
          {project.history.map((h,i) => <option key={i} value={project.revision-i}>v{project.revision-i} · {h.action}</option>)}
        </select>
      </label>
      <p className="meta">Bản sao sẽ mở dưới dạng nháp riêng. Hãy lưu các thay đổi trước khi sao chép.</p>
      <Button action="copy" kind="secondary" onClick={() => void run()} disabled={busy || working}>Tạo bản sao</Button>
      {project.status === 'draft' && <details><summary>Xóa bản nháp</summary>
        <p>Lưu trữ bản nháp này và ẩn khỏi danh sách?</p>
        <Button action="archive" kind="danger" disabled={busy || working} onClick={() => void run(true)}>Xác nhận xóa</Button>
      </details>}
      {error && <p role="alert">{error}</p>}
    </div>
  </details>
}
