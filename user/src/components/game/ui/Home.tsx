import { useState, type CSSProperties } from 'react'
import type { Published } from '../../../lib/api/game'
import { Brand, Button, Modal } from './Controls'
import { Icon } from './Icon'
import { Tools } from './Settings'
import type { Preferences } from './useSettings'
import { report } from '../../../lib/api/game'

interface Props {
  prefs: Preferences
  account?: string
  title: string
  published: Published[]
  play: (id?: string) => void
  profile: () => void
  info: () => void
}
export function Home({ prefs, account, title, published, play, profile, info }: Props) {
  const [help, show] = useState(false)
  const [message, notify] = useState('')
  const [full, setFull] = useState(false)
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
      setFull(!!document.fullscreenElement)
    } catch {
      notify('Trình duyệt chưa hỗ trợ toàn màn hình.')
      show(true)
    }
  }
  return (
    <main id="main" className="title-screen">
      <div className="summer" aria-hidden="true">
        {[76, 97, 12, 64, 81, 57, 99, 46].map((x, i) => (
          <i
            key={x}
            style={
              {
                '--start': x + '%',
                '--delay': -i * 3.1 + 's',
                '--duration': 12 + (i % 4) * 2.7 + 's',
              } as CSSProperties
            }
          />
        ))}
      </div>
      <header className="game-head">
        <Brand />
        <Tools prefs={prefs}>
          <button className="hud-icon" data-a="game-full" aria-label="Toàn màn hình" onClick={fullscreen}>
            <Icon name={full ? 'shrink' : 'expand'} />
          </button>
          <button className="menu-choice user-pill" data-a={account ? 'profile' : 'login'} onClick={profile}>
            <Icon name="user" />
            <span>{account ?? 'Đăng nhập'}</span>
          </button>
        </Tools>
      </header>
      <div className="game-title">
        <h1 className="title-art" id="page-title">
          <img src="/game/title.webp" width="2166" height="724" alt="Dấu Chân" />
        </h1>
        <nav aria-label="Menu trò chơi" className="main-choices">
          <button className="menu-choice gold" data-a="book-open" onClick={() => play()}>
            <Icon name="play" size={28} />
            <span>{title}</span>
          </button>
          <button className="menu-choice" data-a="guide" onClick={() => show(true)}>
            <Icon name="controller" />
            <span>Cách chơi</span>
          </button>
          {published.map((item) => (
            <button className="menu-choice" key={item.id} onClick={() => play(item.id)}>
              <Icon name="book" />
              <span>{item.title}</span>
            </button>
          ))}
        </nav>
      </div>
      <footer className="game-foot">
        <div className="edition">
          <Icon name="book" size={18} />
          <span>Đổi vai · 3 chương</span>
        </div>
        <Button kind="text" icon="info" onClick={info}>
          Dành cho phụ huynh
        </Button>
      </footer>
      {help && (
        <Modal title="Cách chơi" close={() => show(false)}>
          <p>
            Chọn {title}, cùng phụ huynh đọc phần giới thiệu rồi bấm bắt đầu. Sau khi nghe câu chuyện, chọn
            vai Minh hoặc An và thử một cách ứng xử.
          </p>
          <p>Bấm Đổi vai để nghe suy nghĩ của bạn kia. Bạn có thể tạm dừng hoặc thoát bất kỳ lúc nào.</p>
          <details>
            <summary>Gửi báo cáo</summary>
            {['Nội dung chưa phù hợp', 'Lỗi khi chơi', 'Cần hỗ trợ khác'].map((reason) => (
              <Button
                key={reason}
                kind="text"
                onClick={() => {
                  void report(reason)
                    .then(() => notify('Đã gửi báo cáo.'))
                    .catch(() => notify('Chưa gửi được báo cáo.'))
                }}
              >
                {reason}
              </Button>
            ))}
          </details>
          <p role="status">{message}</p>
          <Button onClick={() => show(false)}>Đã hiểu</Button>
        </Modal>
      )}
    </main>
  )
}
