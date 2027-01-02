import type { Project } from '../model'
import { Icon } from '@game/ui/Icon'

interface Props {
  project: Project
  issueCount: number
  busy: boolean
  submit: (note: string) => void
}

export function SubmitPanel({ project, issueCount, busy, submit }: Props) {
  const { doc } = project
  const cards = [
    ['Phân cảnh và liên kết', issueCount ? issueCount + ' mục cần sửa' : 'Đã kiểm tra'],
    ['Cảnh có lưu ý trước khi xem', doc.scenes.filter(s => s.caution).length + ' cảnh'],
    ['Hướng dẫn phụ huynh', doc.guide.filter(line => line.trim()).length + ' gợi ý'],
    ['Thẩm định tâm lý và pháp lý', 'Chưa thẩm định'],
  ]
  return <section id="checklist" tabIndex={-1} className="panel checklist">
    <h2>Kiểm tra và gửi duyệt</h2>
    <p className="meta">Bản lưu v{project.revision} · {doc.scenes.length} cảnh</p>
    <div className="list-group">
      {cards.map(([title, state]) => <div className="list-item" key={title}>
        <span className="grow">{title}</span><strong>{state}</strong>
      </div>)}
    </div>
    <p className="notice"><Icon name="lock"/>Khi gửi, bản mới nhất sẽ được khóa để kiểm duyệt viên đánh giá riêng từng phạm vi. Mọi thay đổi nội dung cần được duyệt lại.</p>
    <form className="form-row" onSubmit={e => {
      e.preventDefault()
      submit(String(new FormData(e.currentTarget).get('note') ?? '').trim())
    }}>
      <label htmlFor="submit-note">Ghi chú gửi duyệt</label>
      <textarea id="submit-note" name="note" rows={3} maxLength={2000} placeholder="Cảnh hoặc lựa chọn cần xem kỹ"/>
      <button type="submit" className="btn primary" data-action="submit" disabled={busy || issueCount > 0}>
        <Icon name="shield"/>Gửi thẩm định
      </button>
    </form>
  </section>
}
