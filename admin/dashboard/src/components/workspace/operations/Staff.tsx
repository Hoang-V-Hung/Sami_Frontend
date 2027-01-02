import { useState } from 'react'
import { Records } from './Records'
import { Button } from '../Controls'
import type { Change, Employee } from './data'

const roles = { editor: 'Biên tập viên', reviewer: 'Kiểm duyệt viên', admin: 'Quản trị viên' }
export function Staff({ employees, change }: { employees: Employee[]; change: Change }) {
  const [current, select] = useState<Employee>()
  return <div className="stack">
    <Records title="Nhân sự" filter="Vai trò" columns={['Tài khoản', 'Vai trò', 'Trạng thái', 'Thao tác']}
      rows={employees.map(e => ({
        key: e.identity, search: e.identity + ' ' + roles[e.role], category: roles[e.role],
        cells: [e.identity, roles[e.role], <span key="status" className="chip">{e.disabled ? 'Đã khóa' : 'Đang hoạt động'}</span>,
          <div key="actions" className="record-actions">
            <Button action="edit" kind="secondary" onClick={() => {
              select(e)
              document.getElementById('staff-form')?.scrollIntoView({ block: 'center' })
            }}>Sửa</Button>
            <Button action="lock" kind="secondary" onClick={() => void change(e.disabled ? 'unlock' : 'lock', e.identity)}>
              {e.disabled ? 'Mở khóa' : 'Khóa'}
            </Button>
          </div>],
      }))} />
    <section className="panel" id="staff-form">
      <h2>{current ? 'Sửa quyền truy cập' : 'Thêm nhân sự'}</h2>
      <p className="meta">Đổi quyền sẽ kết thúc các phiên của tài khoản được sửa.</p>
      <form key={current?.identity ?? 'new'} onSubmit={async e => {
        e.preventDefault()
        const form = e.currentTarget
        const data = new FormData(form)
        const id = String(data.get('identity'))
        if (!current && employees.some(e => e.identity === id)) {
          select(employees.find(e => e.identity === id))
          return
        }
        if (await change('employee', id, { role: String(data.get('role')), password: String(data.get('password')) })) {
          form.reset()
          select(undefined)
        }
      }}>
        <div className="form-row"><label htmlFor="staffId">Tài khoản</label>
          <input id="staffId" name="identity" required minLength={4} maxLength={32} readOnly={!!current} defaultValue={current?.identity} /></div>
        <div className="form-row"><label htmlFor="staffRole">Vai trò</label>
          <select id="staffRole" name="role" defaultValue={current?.role}>{Object.entries(roles).map(([k,v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <div className="form-row"><label htmlFor="staffSecret">{current ? 'Mật khẩu mới (nếu đổi)' : 'Mật khẩu'}</label>
          <input id="staffSecret" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required={!current}/></div>
        <div className="actions">
          <button className="btn primary">{current ? 'Lưu thay đổi' : 'Tạo tài khoản'}</button>
          {current && <Button action="cancel" kind="secondary" onClick={() => select(undefined)}>Hủy</Button>}
        </div>
      </form>
    </section>
  </div>
}
