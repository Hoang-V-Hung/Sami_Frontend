import { formatDate, type Project } from '../model'

export function Timeline({ history }: { history: Project['history'] }) {
  return (
    <section className="panel timeline">
      <h2>Lịch sử phiên bản</h2>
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
