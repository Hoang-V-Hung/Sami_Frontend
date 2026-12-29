import { useState, type ReactNode } from 'react'
import type { Script } from '@shared/progress'
import { Avatar, Button, Tools } from '../ui/Controls'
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
  quiz: (score: number, total: number) => void
}
export function Intermission({ screen, script, prefs, go, quit, help, card, begin, resume, saving, saveStatus, child, quiz }: Props) {
  const [allowed, set] = useState(false)
  const { book, doc } = script
  const art = book?.art ?? doc?.art
  const faces = doc && art ? doc.scenes[0].cast.slice(0, 2).map(a => a.who) : [0, 1]
  const { title } = card
  const lesson = (card.education ?? lessons[card.topic] ?? lessons.friendship)
  const back = <Button kind="outline" action="quit" onClick={quit}>Chọn truyện khác</Button>
  return <div className="world-screen">
    <header className="game-head"><Tools prefs={prefs} help={help}>{back}</Tools></header>
    <main id="main" className="world-content">
      {screen !== 'before' && saveStatus}
      {screen === 'consent' && <article className="family-paper">
        <div className={'paper-art paper-' + card.cover}
          style={card.coverImage ? { background: 'linear-gradient(transparent, #03253fcc), url("' + card.coverImage + '") center / cover' } : undefined}>
          <div className="chapter-box">
            <span><Icon name="book" size={19}/>{book ? 'Đổi vai · ' + book.chapters.length + ' chương' : 'Đã phát hành'}</span>
            <h2>{title}</h2><p>{card.minimumAge}–15 tuổi · Khoảng {card.minutes} phút</p>
          </div>
        </div>
        <div className="paper-copy">
          <div className="kicker">Dành cho phụ huynh</div>
          <h1 tabIndex={-1} id="page-title">{book ? 'Một chuyện, hai góc nhìn' : 'Trước khi bắt đầu'}</h1>
          <p>{book?.bookSummary ?? card.description}</p>
          <div className="paper-row"><Icon name="heart" size={24}/><span>{lesson.goal} {lesson.notice}</span></div>
          <div className="paper-row"><Icon name="lock" size={24}/><span>Con có thể bỏ qua, nghỉ hoặc dừng bất cứ lúc nào. Lượt chơi chung không lưu tiến độ.</span></div>
          <label className="check-row"><input type="checkbox" id="allow" checked={allowed} onChange={e => set(e.target.checked)}/>
            Tôi là phụ huynh hoặc người giám hộ và đồng ý để con tự quyết định tham gia.</label>
          <div className="actions">
            <Button action="allow" icon="check" disabled={!allowed} onClick={() => go('start')}>Xác nhận và đưa máy cho trẻ</Button>
            <Button kind="text" onClick={quit}>Để lúc khác</Button>
          </div>
        </div>
      </article>}
      {screen === 'start' && <article className="invite-card">
        {!!faces.length && <div className="mini-duo big">
          {faces.map(who => <Avatar key={who} who={who} art={art}/>)}
        </div>}
        <div className="kicker">{card.minimumAge}–15 tuổi · Khoảng {card.minutes} phút</div>
        <h1 id="page-title" tabIndex={-1}>{title}</h1>
        <p>{card.description} {book && <>Bạn có thể đổi vai giữa {book.bookNames.minh} và {book.bookNames.an}.</>}</p>
        {book && <ol className="chapter-list" aria-label="Các chương">
          {book.chapters.map((title, i) => <li key={i}><span>{i + 1}</span>{title}</li>)}
        </ol>}
        <p>{lesson.goal} {lesson.notice}</p>
        <p>Bạn có thể dừng bất cứ lúc nào. {child && 'SAMI lưu đường đi và kết quả luyện tập trong hồ sơ của bạn.'}</p>
        <small>Giọng đọc do AI tạo.</small>
        <div className="actions">
          {resume && <Button action="resume" icon="play" onClick={resume}>Tiếp tục từ lần trước</Button>}
          <Button action="assent" icon="play" kind={resume ? 'outline' : 'primary'} onClick={() => go('before')}>
            {resume ? 'Chơi lại từ đầu' : 'Mình muốn bắt đầu'}
          </Button>
          <Button kind="text" onClick={quit}>Mình chưa muốn</Button>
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
        <div className="actions"><Button onClick={() => go('story')}>Về kết thúc truyện</Button>{back}</div>
      </article>}
    </main>
  </div>
}
