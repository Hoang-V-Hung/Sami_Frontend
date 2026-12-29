import { SectionNav } from '@game/ui/SectionNav'
import Permissions from './Permissions'
import Schools from './Schools'
import Billing from './Billing'
import Configuration from './Configuration'
import { useEffect, useState } from 'react'
import { staffRequest, signInAgain } from '@/lib/staff'
import { Heading, Button } from '../Controls'
import { formatDate } from '../model'
import { failure } from '../loadWorkspace'
import { Staff } from './Staff'
import { labels, exportSummary, type Change, type Data } from './data'

const sections = { stats: 'Thống kê', users: 'Hồ sơ và xóa dữ liệu', trials: 'Lịch thử nghiệm', tickets: 'Yêu cầu', employees: 'Nhân sự', log: 'Nhật ký', billing:'Gói và giao dịch', permissions:'Phân quyền', settings:'Cấu hình', schools:'Trường và lớp' }
const states = { pending: 'Chờ xác nhận', confirmed: 'Đã xác nhận', done: 'Đã hoàn tất', cancelled: 'Đã hủy' }
const short = (id: string) => id.length === 36 ? id.slice(0,8) : id
function issue(error: unknown) {
  const detail = failure(error)
  if (detail.status === 401) signInAgain()
  return detail.message
}
export default function Operations() {
  const [retry, setRetry] = useState(0)
  const [data, set] = useState<Data>()
  const [view, show] = useState<keyof typeof sections>('stats')
  const [busy, wait] = useState(false)
  const [error, warn] = useState('')
  const [confirm, ask] = useState('')
  useEffect(() => {
    let active = true
    staffRequest<Data>('/operations').then(result => { if (active) set(result) })
      .catch(e => { if (active) warn(issue(e)) })
    return () => { active = false }
  }, [retry])
  const change: Change = async (action, id, extra) => {
    if (busy) return false
    wait(true)
    warn('')
    try {
      set(await staffRequest<Data>('/operations', 'PUT', { action, id, ...extra }))
      ask('')
      return true
    } catch (e) { warn(issue(e)); return false }
    finally { wait(false) }
  }
  return <div className="operations">
    <Heading title="Gia đình và vận hành" subtitle="Quản lý quyền truy cập và theo dõi hoạt động thử nghiệm.">
      {data && view === 'stats' && <Button action="export" onClick={() => void staffRequest<Data['stats']>('/operations/report').then(exportSummary).catch(e => warn(issue(e)))}>Xuất CSV tổng hợp</Button>}
    </Heading>
    <fieldset disabled={busy} className="stack">
      <SectionNav<keyof typeof sections> admin label="Chọn mục quản lý" options={sections} selected={view}
        onSelect={key => { show(key); ask('') }}/>
      {error && <p className="error" role="alert">{error} <button className="text-btn" onClick={() => { warn(''); setRetry(n => n + 1) }}>Tải lại</button></p>}
      {!data && !error && <p role="status">Đang tải…</p>}
      {data && view === 'stats' && <>
        <p className="meta">Tính theo hồ sơ còn lưu. Lượt chưa hoàn thành gồm cả lượt đang chơi. Trước và sau dùng bài gần nhất mỗi truyện của mỗi học sinh, ẩn tỷ lệ dưới 5 mẫu. Kết quả mô phỏng không phản ánh hành vi thực tế.</p>
        <div className="stat-grid">{Object.entries(data.stats).map(([k,v]) => <div className="stat" key={k}>
          <p className="meta">{k}</p><strong className="text-2xl">{v}</strong>
        </div>)}</div>
      </>}
      {data && view === 'employees' && <Staff employees={data.employees} change={change}/>}
      {view === 'schools' && <Schools/>}
      {view === 'permissions' && <Permissions/>}
      {view === 'billing' && <Billing/>}
      {view === 'settings' && <Configuration/>}
      {data && (view === 'log' || view === 'trials' || view === 'tickets' || view === 'users') && <section className="panel">
        <h2>{sections[view]} · {data[view].length}</h2>
        {!data[view].length && <p>Chưa có dữ liệu.</p>}
        {view === 'users' && [...data.users].sort((a,b) => Number(!!b.deletion) - Number(!!a.deletion)).map(u =>
          <div className="list-item" key={u.id}>
            <div className="body"><h3>{u.role === 'parent' ? 'Phụ huynh' : 'Học sinh'} · {short(u.id)}</h3>
              <p>{u.disabled ? 'Đã khóa' : 'Đã tạo'} · {formatDate(u.created)}</p>
              {u.deletion && <p>Yêu cầu xóa ngày {formatDate(u.deletion)}</p>}
            </div>
            {u.deletion && (confirm === u.id ? <>
              <p>{u.role === 'parent' ? 'Xóa cả gia đình và các hồ sơ con?' : 'Xóa hẳn hồ sơ này?'}</p>
              <Button action="erase" kind="danger" onClick={() => void change('erase', u.id)}>Xác nhận xóa</Button>
              <Button action="cancel" kind="secondary" onClick={() => ask('')}>Hủy</Button>
            </> : <Button kind="secondary" action="delete" onClick={() => ask(u.id)}>Xử lý xóa</Button>)}
            <Button action="disable" kind="secondary" onClick={() => void change(u.disabled ? 'enable' : 'disable', u.id)}>{u.disabled ? 'Mở khóa' : 'Khóa'}</Button>
          </div>)}
        {view === 'trials' && data.trials.map(t => <div className="list-item" key={t.id}>
          <div className="body"><h3>{formatDate(t.date)} · {short(t.id)}</h3><p>{states[t.status]} · {t.repeat ? 'Nhiều buổi' : 'Một buổi'}</p></div>
          {['pending','confirmed'].includes(t.status) && <Button action="trial" onClick={() => void change(t.status === 'pending' ? 'confirm' : 'complete', t.id, { date: t.date })}>
            {t.status === 'pending' ? 'Xác nhận lịch' : 'Đánh dấu đã tham gia'}
          </Button>}
        </div>)}
        {view === 'tickets' && data.tickets.map(t => <div className="list-item" key={t.id}>
          <div className="body"><h3>{t.reason}</h3><p>{formatDate(t.at)} · {short(t.id)}</p></div>
          {t.resolved ? <span className="chip">Đã xử lý</span> : <Button action="resolve" onClick={() => void change('resolve', t.id)}>Đã xử lý</Button>}
        </div>)}
        {view === 'log' && data.log.map((l,i) => <div className="list-item" key={i}>
          <div className="body"><h3>{labels[l.action] ?? l.action} · {short(l.target)}</h3>
            <p>{formatDate(l.at)} · {short(l.actor)}</p></div><span className="chip">Hoàn tất</span>
        </div>)}
      </section>}
    </fieldset>
  </div>
}
