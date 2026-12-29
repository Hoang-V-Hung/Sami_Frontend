import { useState, type CSSProperties } from 'react'
import type { Browse } from '../library/stories'
import { HomeMusic } from './HomeMusic'
import { HowToPlay } from './HowToPlay'
import { Button, Modal, Tools } from './Controls'
import { Icon } from './Icon'
import type { Preferences } from './useSettings'
import { standalone } from '../../../lib/api/game'

interface Props {
  prefs: Preferences
  account?: string
  music?: string
  browse: (view: Browse) => void
  profile: () => void
  info: () => void
}
export function Home({ prefs, account, music, browse, profile, info }: Props) {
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
        <Tools prefs={prefs}>
          {music && <HomeMusic src={music} paused={prefs.open || help} />}
          <button className="hud-icon" data-a="game-full" aria-label="Toàn màn hình" onClick={fullscreen}>
            <Icon name={full ? 'shrink' : 'expand'} />
          </button>
          {!standalone && (
            <button className="menu-choice user-pill" data-a={account ? 'profile' : 'login'} onClick={profile}>
              <Icon name="user" />
              <span>{account ?? 'Đăng nhập'}</span>
            </button>
          )}
        </Tools>
      </header>
      <div className="game-title">
        <h1 className="title-art" id="page-title">
          <img src="/game/title.webp" width="2166" height="724" alt="Dấu Chân" />
        </h1>
        <nav aria-label="Menu trò chơi" className="main-choices">
          <button className="menu-choice gold" data-a="choose" onClick={() => browse('choose')}>
            <Icon name="play" size={28} />
            <span>Chơi ngay</span>
          </button>
          <button className="menu-choice" data-a="library" onClick={() => browse('library')}>
            <Icon name="book" />
            <span>Thư viện</span>
          </button>
          <button className="menu-choice" data-a="guide" onClick={() => show(true)}>
            <Icon name="controller" />
            <span>Cách chơi</span>
          </button>
        </nav>
      </div>
      <footer className="game-foot">
        <div className="edition">
          <Icon name="book" size={18} />
          <span>Bản thử nghiệm · 10–15 tuổi</span>
        </div>
        <Button kind="text" icon="info" onClick={info}>
          <span className="parent-prefix">Thông tin cho </span>phụ huynh
        </Button>
      </footer>
      {help && <HowToPlay close={() => show(false)} play={() => browse('choose')} />}
      {message && (
        <Modal title="Toàn màn hình" close={() => notify('')}>
          <p>{message}</p>
          <Button onClick={() => notify('')}>Đóng</Button>
        </Modal>
      )}
    </main>
  )
}
