import { WorkspaceLink } from '@/components/workspace/WorkspaceLink'
import type { Report } from '@shared/project'
import { safetyReason } from '@shared/family'
import { Heading, Button } from '../Controls'
import { Icon } from '@game/ui/Icon'
import { formatDate, type Office } from '../model'

export function Support({ office, onResolve }: { office: Office; onResolve: (id: string, decision?: Report['decision']) => void }) {
  const { reports, projects, user } = office
  const sorted = [...reports].sort((a, b) => Number(a.resolved) - Number(b.resolved))
  return (
    <>
      <Heading
        title="Hỗ trợ và an toàn"
        subtitle="Kiểm duyệt viên rà soát nội dung. Quản trị viên có thể thu hồi truyện và xác nhận xử lý."
      />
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
        {!reports.length && <p>Chưa có báo cáo.</p>}
      </section>
    </>
  )
}
