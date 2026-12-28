import { Heading, Button } from '../Controls'
import { Icon } from '../Icon'
import { formatDate, type Report } from '../model'

export function Support({ reports, onResolve }: { reports: Report[]; onResolve: (id: string) => void }) {
  const sorted = [...reports].sort((a, b) => Number(a.resolved) - Number(b.resolved))
  return (
    <>
      <Heading
        title="Hỗ trợ và an toàn"
        subtitle="Báo cáo từ trò chơi chỉ ghi nhận lý do và thời gian gửi."
      />
      <section className="panel list-group">
        {sorted.map((r) => (
          <div className="list-item" key={r.id}>
            <span className={'topic-icon ' + (r.resolved ? 'green' : 'pink')}>
              <Icon name={r.resolved ? 'check' : 'alert'} />
            </span>
            <div className="body">
              <h3>{r.reason}</h3>
              <p>{formatDate(r.createdAt)}</p>
            </div>
            {r.resolved ? (
              <span className="chip">Đã xử lý</span>
            ) : (
              <Button
                action={'resolve:' + encodeURIComponent(r.id)}
                kind="secondary"
                icon="check"
                onClick={() => onResolve(r.id)}
              >
                Đánh dấu đã xử lý
              </Button>
            )}
          </div>
        ))}
        {!reports.length && <p>Chưa có báo cáo.</p>}
      </section>
    </>
  )
}
