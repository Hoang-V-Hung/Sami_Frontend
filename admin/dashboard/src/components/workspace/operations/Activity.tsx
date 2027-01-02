import { useState } from 'react'
import { Button } from '../Controls'
import { formatDate } from '../model'
import { Records } from './Records'
import { labels, type Change, type Data } from './data'
import { sections } from './sections'

const states = { pending: 'Chờ xác nhận', confirmed: 'Đã xác nhận', done: 'Đã hoàn tất', cancelled: 'Đã hủy' }
const short = (id: string) => id.length === 36 ? id.slice(0, 8) : id
type Props = { view: 'log' | 'users' | 'tickets' | 'trials'; data: Data; change: Change }

function ProfileActions({ user, change }: { user: Data['users'][number]; change: Change }) {
  const [confirm, ask] = useState(false)
  const { role, id, disabled, deletion } = user
  if (deletion && confirm) return <div className="record-actions">
    <p>{role === 'parent' ? 'Xóa cả gia đình và các hồ sơ con?' : 'Xóa hẳn hồ sơ này?'}</p>
    <Button action="erase" kind="danger" onClick={() => void change('erase', id)}>Xác nhận xóa</Button>
    <Button action="cancel" kind="secondary" onClick={() => ask(false)}>Hủy</Button>
  </div>
  return <div className="record-actions">
    {deletion && <Button kind="secondary" action="delete" onClick={() => ask(true)}>Xử lý xóa</Button>}
    <Button action="disable" kind="secondary" onClick={() => void change(disabled ? 'enable' : 'disable', id)}>
      {disabled ? 'Mở khóa' : 'Khóa'}
    </Button>
  </div>
}

export function Activity({ view, data, change }: Props) {
  const title = sections[view]
  if (view === 'log') return <Records title={title} filter="Thao tác" columns={['Thời gian', 'Người thực hiện', 'Thao tác', 'Đối tượng']} rows={
    data.log.map((entry, i) => {
      const action = labels[entry.action] ?? entry.action
      return { key: entry.at + i, search: [entry.actor, action, entry.target, formatDate(entry.at)].join(' '),
        category: action, cells: [formatDate(entry.at), short(entry.actor), action, short(entry.target)] }
    })
  } />
  if (view === 'users') return <Records title={title} filter="Trạng thái"
    columns={['Hồ sơ', 'Vai trò', 'Ngày tạo', 'Trạng thái', 'Thao tác']} rows={
      [...data.users].sort((a, b) => Number(!!b.deletion) - Number(!!a.deletion)).map(u => {
        const role = u.role === 'parent' ? 'Phụ huynh' : 'Học sinh'
        const status = u.disabled ? 'Đã khóa' : 'Hoạt động'
        return { key: u.id, search: [u.id, role, status].join(' '), category: u.deletion ? 'Yêu cầu xóa' : status,
          cells: [short(u.id), role, formatDate(u.created), <div key="status"><span className="chip">{status}</span>
            {u.deletion && <p>Yêu cầu xóa ngày {formatDate(u.deletion)}</p>}</div>,
          <ProfileActions key={u.id} user={u} change={change} />] }
      })
    } />
  if (view === 'tickets') return <Records title={title} filter="Trạng thái"
    columns={['Phiếu', 'Yêu cầu', 'Ngày gửi', 'Xử lý']} rows={data.tickets.map(t => ({
      key: t.id, category: t.resolved ? 'Đã xử lý' : 'Chờ xử lý', search: [t.id, t.reason, formatDate(t.at)].join(' '),
      cells: [short(t.id), t.reason, formatDate(t.at), t.resolved ? <span key="done" className="chip">Đã xử lý</span> :
        <Button key="resolve" action="resolve" onClick={() => void change('resolve', t.id)}>Đã xử lý</Button>],
    }))} />
  return <Records title={title} filter="Trạng thái"
    columns={['Ngày hẹn', 'Mã lịch', 'Hình thức', 'Trạng thái', 'Thao tác']} rows={data.trials.map(t => ({
      key: t.id, category: states[t.status], search: [t.id, formatDate(t.date), states[t.status]].join(' '),
      cells: [formatDate(t.date), short(t.id), t.repeat ? 'Nhiều buổi' : 'Một buổi',
        <span key="state" className="chip">{states[t.status]}</span>,
        ['pending', 'confirmed'].includes(t.status)
          ? <Button key="confirm" action="trial" onClick={() => void change(t.status === 'pending' ? 'confirm' : 'complete', t.id, { date: t.date })}>
              {t.status === 'pending' ? 'Xác nhận lịch' : 'Đánh dấu đã tham gia'}
            </Button> : '—'],
    }))} />
}
