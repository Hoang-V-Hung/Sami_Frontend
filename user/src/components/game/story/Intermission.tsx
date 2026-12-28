import { useState } from 'react'
import { Avatar, Button, Brand } from '../ui/Controls'
import { Icon } from '../ui/Icon'
import { Tools } from '../ui/Settings'
import type { Preferences } from '../ui/useSettings'
import type { Script } from './progress'

export type Screen = 'consent' | 'start' | 'story' | 'handover' | 'guide'
interface Props {
  screen: Screen
  script: Script
  prefs: Preferences
  go: (s: Screen) => void
  quit: () => void
}
export function Intermission({ screen, script, prefs, go, quit }: Props) {
  const [allowed, set] = useState(false)
  const { book, doc } = script
  const title = book?.bookTitle ?? doc?.title
  const guide = book?.bookGuide ?? doc?.guide ?? []
  const back = (
    <Button kind="outline" action="quit" onClick={quit}>
      Về trang chủ
    </Button>
  )
  return (
    <div className="world-screen">
      <header className="game-head">
        <button className="back-home" aria-label="12 Giây · Trang chính" onClick={quit}>
          <Brand />
        </button>
        <Tools prefs={prefs}>{back}</Tools>
      </header>
      <main id="main" className="world-content">
        {screen === 'consent' && (
          <article className="family-paper">
            <div className="paper-art">
              <div className="chapter-box">
                <span>
                  <Icon name="book" size={19} />
                  {book ? 'Đổi vai · 3 chương' : script.published ? 'Đã phát hành' : 'Xem thử Studio'}
                </span>
                <h2>{title}</h2>
                <p>10–15 tuổi · Đọc theo nhịp riêng</p>
              </div>
            </div>
            <div className="paper-copy">
              <div className="kicker">Dành cho phụ huynh</div>
              <h1 tabIndex={-1} id="page-title">
                {book ? 'Một chuyện, hai góc nhìn' : 'Trước khi bắt đầu'}
              </h1>
              <p>{book?.bookSummary ?? 'Bạn và trẻ có thể cùng chọn cách ứng xử trong câu chuyện.'}</p>
              <div className="paper-row">
                <Icon name="heart" size={24} />
                <span>
                  {book && 'Có cảnh bị từ chối và nguy cơ lộ trang sổ riêng. '}Con có thể từ chối, nghỉ hoặc
                  dừng bất cứ lúc nào.
                </span>
              </div>
              <div className="paper-row">
                <Icon name="lock" size={24} />
                <span>Không yêu cầu kể chuyện thật. Các lựa chọn chỉ dùng để nối cảnh trong lượt chơi.</span>
              </div>
              <label className="check-row">
                <input type="checkbox" id="allow" checked={allowed} onChange={(e) => set(e.target.checked)} />
                Tôi đã đọc thông tin và đồng ý để người chơi tự quyết định tham gia.
              </label>
              <div className="actions">
                <Button action="allow" icon="check" disabled={!allowed} onClick={() => go('start')}>
                  Xác nhận và đưa máy cho trẻ
                </Button>
                <Button kind="text" onClick={quit}>
                  Để lúc khác
                </Button>
              </div>
            </div>
          </article>
        )}
        {screen === 'start' && (
          <article className="invite-card">
            {book && (
              <div className="mini-duo big">
                <Avatar who={0} />
                <Avatar who={1} />
              </div>
            )}
            <div className="kicker">Đến lượt bạn</div>
            <h1 id="page-title" tabIndex={-1}>
              {title}
            </h1>
            <p>
              {book && 'Xem chuyện ở lớp 6B rồi chọn làm Minh hoặc An. Bạn có thể đổi vai khi đang chơi. '}Bạn
              có thể nghỉ một lát hoặc dừng hẳn.
            </p>
            <p>Bạn không cần nói hay viết điều riêng tư nào cả.</p>
            <small>Giọng đọc do AI tạo.</small>
            <div className="actions equal">
              <Button action="assent" icon="play" kind="outline" onClick={() => go('story')}>
                Mình muốn bắt đầu
              </Button>
              <Button kind="outline" icon="close" onClick={quit}>
                Mình chưa muốn
              </Button>
            </div>
          </article>
        )}
        {screen === 'handover' && (
          <article className="invite-card">
            <div className="kicker">Bàn giao thiết bị</div>
            <h1 id="page-title" tabIndex={-1}>
              Đến lượt phụ huynh
            </h1>
            <p>
              Nếu muốn trò chuyện, bạn có thể đưa máy cho bố mẹ hoặc người giám hộ. Bạn có thể giữ những suy
              nghĩ của riêng mình.
            </p>
            <div className="actions">
              <Button action="parent-guide" onClick={() => go('guide')}>
                Tôi là phụ huynh
              </Button>
              {back}
            </div>
          </article>
        )}
        {screen === 'guide' && (
          <article className="invite-card">
            <div className="kicker">Gợi ý cho gia đình</div>
            <h1 id="page-title" tabIndex={-1}>
              {title}
            </h1>
            {guide.map((text, i) => (
              <div className="guide-step" key={i}>
                <span className="step-num">{i + 1}</span>
                <p>{text}</p>
              </div>
            ))}
            <div className="actions">{back}</div>
          </article>
        )}
      </main>
    </div>
  )
}
