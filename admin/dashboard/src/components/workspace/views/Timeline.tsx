import { formatDate, type Project } from '../model'

export function Timeline({ history }: { history: Project['history'] }) {
  return (
    <section id="versions" tabIndex={-1} className="panel timeline">
      <h2>Lịch sử phiên bản</h2>
      {!history.length && <p className="meta">Chưa có thay đổi.</p>}
      <ol>
        {history.map((item, index) => (
          <li key={index}>
            <strong>{item.action}</strong>
            <p className="meta">
              {item.actor} · {formatDate(item.at)}
            </p>
            {item.note && <p>{item.note}</p>}
          </li>
        ))}
      </ol>
    </section>
  )
}
