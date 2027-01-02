import { useState } from 'react'
import { WorkspaceLink } from '@/components/workspace/WorkspaceLink'
import type { Report } from '@shared/project'
import { safetyReason } from '@shared/family'
import { Heading, Button } from '../Controls'
import { Icon } from '@game/ui/Icon'
import { formatDate, normalize, type Office } from '../model'

export function Support({ office, onResolve }: { office: Office; onResolve: (id: string, decision?: Report['decision']) => void }) {
  const { reports, projects, user } = office
  const [filter, setFilter] = useState('')
  const [search, setSearch] = useState('')
  const status = (r: Report) => r.resolved ? 'done' : r.decision ? 'active' : 'new'
  const labels = { new: 'Chưa xử lý', active: 'Đang xử lý', done: 'Đã xử lý' }
  const titles = new Map(projects.map(p => [p.id, p.title]))
  const sorted = reports.filter(r => (!filter || status(r) === filter) &&
    normalize(r.reason + ' ' + (titles.get(r.story ?? '') ?? '')).includes(normalize(search)))
    .sort((a, b) => Number(a.resolved) - Number(b.resolved))
  return (
    <>
      <Heading
        title="Báo cáo an toàn"
        subtitle="Kiểm duyệt viên rà soát nội dung. Quản trị viên có thể thu hồi truyện và xác nhận xử lý."
      />
      <div className="stat-grid overview-stats">
        {Object.entries(labels).map(([key, label]) =>
          <button key={key} className="stat text-left" aria-pressed={filter === key}
            onClick={() => setFilter(key === filter ? '' : key)}>
            <div className="flex items-center justify-between gap-2"><strong>{label}</strong>
              <span className="topic-icon"><Icon name={key === 'done' ? 'check' : key === 'active' ? 'clock' : 'chat'} /></span>
            </div>
            <span className="number">{reports.filter(r => status(r) === key).length}</span>
          </button>)}
      </div>
      <div className="project-filters">
        <div className="form-row"><input type="search" aria-label="Tìm báo cáo" placeholder="Tìm lý do hoặc tên kịch bản"
          value={search} onChange={event => setSearch(event.target.value)} /></div>
        <div className="form-row"><select aria-label="Trạng thái xử lý" value={filter} onChange={event => setFilter(event.target.value)}>
          <option value="">Tất cả trạng thái</option>
          {Object.entries(labels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select></div>
      </div>
      <section className="panel list-group">
        {sorted.map((r) => (
          <div className="list-item" key={r.id}>
            <span className={'topic-icon ' + (r.resolved ? 'green' : 'pink')}>
              <Icon name={r.resolved ? 'check' : 'alert'} />
            </span>
            <div className="body">
              <h3>{r.reason}</h3>
              <p>{formatDate(r.createdAt)} · {r.reason === safetyReason ? 'An toàn nội dung' : 'Hỗ trợ'}</p>
              {r.decision && <p><strong>{{review:'Đang xem xét', urgent:'Cần tạm ẩn', safe:'Đã rà soát'}[r.decision]}</strong> · {r.assigned}</p>}
              {!r.resolved && <div className="actions mt-2">
                <Button action="assign" kind="secondary" onClick={() => onResolve(r.id,'review')}>Nhận xử lý</Button>
                <Button action="escalate" kind="secondary" onClick={() => onResolve(r.id,'urgent')}>Đề nghị tạm ẩn</Button>
                <Button action="checked" kind="ghost" onClick={() => onResolve(r.id,'safe')}>Đã rà soát</Button>
              </div>}
              {r.story && (projects.some(p => p.id === r.story) ?
                <WorkspaceLink className="text-btn" href={'?project=' + encodeURIComponent(r.story)}>Rà soát · {projects.find(p => p.id === r.story)?.title}</WorkspaceLink>
                : <p>Truyện · {r.story}</p>)}
            </div>
            {r.resolved ? (
              <span className="chip">Đã xử lý</span>
            ) : user.role === 'admin' ? (
              <Button
                action={'resolve:' + encodeURIComponent(r.id)}
                kind="secondary"
                icon="check"
                onClick={() => onResolve(r.id)}
              >
                Đánh dấu đã xử lý
              </Button>
            ) : <span>Chờ xử lý</span>}
          </div>
        ))}
        {!sorted.length && <div className="empty"><span className="topic-icon"><Icon name="chat" /></span>
          <h2>{reports.length ? 'Không có báo cáo phù hợp' : 'Chưa có báo cáo an toàn'}</h2></div>}
      </section>
    </>
  )
}
