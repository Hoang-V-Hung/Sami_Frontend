import { Button } from '../ui/Controls'
import { Icon } from '../ui/Icon'

export function PassageNotice({ caution, skip, proceed, exit }: {
  caution: string; skip: () => void; proceed: () => void; exit: () => void
}) {
  return <main className="world-screen" id="main">
    <div className="world-content">
      <section className="invite-card">
        <h1 id="page-title" tabIndex={-1}>Bạn muốn xem tiếp đoạn này?</h1>
        <p>Bạn có thể bỏ qua đoạn này mà vẫn tiếp tục câu chuyện.</p>
        <p className="family-note passage-caution">
          <Icon name="heart" size={24}/>{caution}
        </p>
        <div className="passage-actions">
          <Button action="skip-passage" onClick={skip}>Bỏ qua đoạn này</Button>
          <Button action="read-passage" kind="outline" icon="play" onClick={proceed}>Xem tiếp</Button>
          <Button kind="text" icon="close" onClick={exit}>Dừng ở đây</Button>
        </div>
      </section>
    </div>
  </main>
}
