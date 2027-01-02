import { useState, type ReactNode } from 'react'
import type { Script } from '@shared/progress'
import { coverStyle } from '../library/cover'
import { StoryArt } from '../library/StoryTile'
import { Button, Tools } from '../ui/Controls'
import { Icon } from '../ui/Icon'
import type { Preferences } from '../ui/useSettings'
import { FamilyGuide } from '../account/Guide'
import type { StoryCard } from '../library/stories'
import { lessons } from '@shared/lessons'
import { Check, Practice } from './Practice'

export type Screen = 'consent' | 'start' | 'before' | 'story' | 'practice' | 'guide'
interface Props {
  screen: Screen
  script: Script
  card: StoryCard
  prefs: Preferences
  go: (s: Screen) => void
  quit: () => void
  help: () => void
  begin: (before?: boolean) => void
  resume?: () => void
  saving: boolean
  saveStatus: ReactNode
  child: boolean
  guest: boolean
  finish: () => void
  quiz: (score: number, total: number) => void
}
export function Intermission({ screen, script, prefs, go, quit, help, card, begin, resume, saving, saveStatus, child, guest, finish, quiz }: Props) {
  const [allowed, set] = useState(false)
  const { book, doc } = script
  const { title } = card
  const lesson = (card.education ?? lessons[card.topic] ?? lessons.friendship)
  const back = <Button kind="outline" action="quit" onClick={quit}>Chọn truyện khác</Button>
  return <div className={screen === 'start' ? 'world-screen invitation' : 'world-screen'}>
    <header className="game-head"><Tools prefs={prefs} help={help}>{back}</Tools></header>
    {screen === 'start' && <StoryArt card={card}/>}
    <main id="main" className="world-content">
      {screen !== 'before' && saveStatus}
      {screen === 'consent' && <article className="family-paper">
        <div className="paper-art" style={coverStyle(card)}>
          <div className="chapter-box">
            <span><Icon name="book" size={19}/>{book ? (guest ? 'Vai ' + book.bookNames.minh : 'Đổi vai') + ' · ' + book.chapters.length + ' chương' : 'Đã phát hành'}</span>
            <h2>{title}</h2><p>{card.minimumAge}–15 tuổi · Khoảng {card.minutes} phút</p>
          </div>
        </div>
        <div className="paper-copy">
          <div className="kicker">Dành cho phụ huynh</div>
          <h1 tabIndex={-1} id="page-title">{book ? guest ? 'Góc nhìn của ' + book.bookNames.minh : 'Một chuyện, hai góc nhìn' : 'Trước khi bắt đầu'}</h1>
          <p>{book?.bookSummary ?? card.description}</p>
          <div className="paper-row"><Icon name="heart" size={24}/><span>{lesson.goal} {lesson.notice}</span></div>
          <div className="paper-row"><Icon name="lock" size={24}/><span>Con có thể bỏ qua, nghỉ hoặc dừng bất cứ lúc nào. Lượt chơi này không lưu lựa chọn hoặc suy ngẫm.</span></div>
          <label className="check-row"><input type="checkbox" id="allow" checked={allowed} onChange={e => set(e.target.checked)}/>
            Tôi là phụ huynh hoặc người giám hộ và đồng ý để con tự quyết định tham gia.</label>
          <div className="actions">
            <Button action="allow" kind="gold" icon="check" disabled={!allowed} onClick={() => go('start')}>Xác nhận và đưa máy cho trẻ</Button>
            <Button kind="text" onClick={quit}>Để lúc khác</Button>
          </div>
        </div>
      </article>}
      {screen === 'start' && <article className="invite-card">
        <div className="kicker">{title} · {card.minutes} phút</div>
        <h1 id="page-title" tabIndex={-1}>Bạn muốn chơi chứ?</h1>
        <p>{guest && book ? <>Bạn sẽ thử là {book.bookNames.minh}, chọn cách đáp lời và xem điều gì xảy ra. Bạn không cần kể chuyện riêng.</> : <>{card.description} {book && <>Bạn có thể đổi vai giữa {book.bookNames.minh} và {book.bookNames.an}.</>}</>}</p>
        {book && !guest && <ol className="chapter-list" aria-label="Các chương">
          {book.chapters.map((title, i) => <li key={i}><span>{i + 1}</span>{title}</li>)}
        </ol>}
        {lesson.notice && <p className="lesson-notice">{lesson.notice}</p>}
        <p>Bạn có thể dừng bất cứ lúc nào. {child && 'SAMI lưu đường đi và kết quả luyện tập trong hồ sơ của bạn.'}</p>
        <small>Giọng đọc do AI tạo.</small>
        <div className="actions">
          <Button kind="outline" onClick={quit}>Mình chưa muốn</Button>
          {resume && <Button kind="gold" action="resume" icon="play" onClick={resume}>Tiếp tục từ lần trước</Button>}
          <Button action="assent" icon="play" kind={resume ? 'outline' : 'gold'} onClick={() => guest ? begin() : go('before')}>
            {resume ? 'Chơi lại từ đầu' : 'Mình muốn bắt đầu'}
          </Button>
        </div>
      </article>}
      {screen === 'before' && <article className="invite-card practice">
        <div className="kicker">Trước khi vào truyện · Tùy chọn</div>
        {saving ? <p role="status">Đang mở truyện…</p> : <Check question={lesson.before} next={begin}/>}
      </article>}
      {screen === 'practice' && <Practice lesson={lesson} done={() => go('story')} save={quiz}/>}
      {screen === 'guide' && <article className="invite-card">
        <div className="kicker">Gợi ý cho gia đình</div>
        <h1 id="page-title" tabIndex={-1}>{title}</h1>
        <FamilyGuide card={card} prompts={book?.bookGuide ?? doc?.guide ?? []}/>
        <div className="actions">{guest
          ? <Button icon="home" action="finish" onClick={finish}>Kết thúc và về trang chủ</Button>
          : <><Button onClick={() => go('story')}>Về kết thúc truyện</Button>{back}</>}</div>
      </article>}
    </main>
  </div>
}
