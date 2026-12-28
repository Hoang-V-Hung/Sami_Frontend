import { useState, useEffect } from 'react'
import { topics, type Topic } from '@shared/topics'
import type { Household, ChildView, ParentView } from '@shared/family'
import { filterStories, type StoryCard } from '../library/stories'
import { lessons } from '@shared/lessons'
import { Button, Modal, StoryToolbar } from '../ui/Controls'
import { Icon } from '../ui/Icon'
import { pictures, type Update } from './useFamily'
import { FAQ, Support } from './Support'
import { Children } from './Children'
import { Pilot, Profile } from './Preferences'
import { FamilyGuide } from './Guide'

interface Props {
  account?: Household
  cards: StoryCard[]
  send: Update
  close: () => void
  logout: () => void
  login: () => void
  start: (card: StoryCard) => void
  prompts: (card: StoryCard) => Promise<string[]>
}

function Notices({ account, cards }: { account: Household; cards: StoryCard[] }) {
  const news = cards.filter(c => c.kind === 'published').slice(0,3).map(c => 'Đã xuất bản · ' + c.title)
  if (account.role === 'child' && account.suggestion) news.push('Bố mẹ đã gửi một gợi ý truyện.')
  if (account.role === 'parent') {
    if (account.trial?.status === 'confirmed') news.push('Lịch thử nghiệm đã được xác nhận.')
    for (const child of account.children) {
      if (child.history?.some(item => item.completed)) news.push(child.name + ' đã hoàn thành một câu chuyện.')
    }
  }
  if (account.tickets.some(t => t.resolved)) news.push('Bạn có yêu cầu đã được xử lý.')
  return <details className="family-unit"><summary>Thông báo · {news.length}</summary>
    {news.length ? news.map((message,i) => <p key={i}>{message}</p>) : <p>Chưa có thông báo mới.</p>}
  </details>
}

function Learning({ child, cards, start }: { child: ChildView; cards: StoryCard[]; start: Props['start'] }) {
  const ordered = [...child.journeys].sort((a,b) => b.at.localeCompare(a.at))
  const started = new Set(ordered.map(j => j.story))
  const next = cards.find(c => c.id === child.suggestion) ?? cards.find(c => !started.has(c.id))
  return <>
    <div className="family-note">
      <strong>{ordered.filter(j => j.completed).length} truyện đã hoàn thành · {ordered.filter(j => j.active).length} đang chơi</strong>
      {!child.demo && <p>Chỉ bạn xem được các lựa chọn và kết quả luyện tập. {child.shared ? 'Bạn đang chia sẻ tiến độ.' : 'Tiến độ đang được giữ riêng.'}</p>}
    </div>
    {child.notifications && <Notices account={child} cards={cards}/>}
    {next && <section className="family-unit"><div className="kicker">{next.id === child.suggestion ? 'Bố mẹ gợi ý' : 'Thử tiếp theo'}</div>
      <h3>{next.title}</h3><p>{(next.education ?? lessons[next.topic]).goal}</p><Button onClick={() => start(next)}>Khám phá</Button></section>}
    {ordered.map(j => {
      const card = cards.find(c => c.id === j.story)
      return <section key={j.story} className="family-unit">
        <div className="kicker">{topics[j.topic]} · {new Date(j.at).toLocaleDateString('vi-VN')}</div>
        <h3>{j.title}</h3><p>{j.active ? 'Đang chơi' : 'Đã hoàn thành'}{j.score !== undefined && ' · Luyện tập ' + j.score + '/' + j.total}</p>
        <p>{j.total && j.score !== j.total ? 'Cùng ôn lại' : 'Mục tiêu'} · {(card?.education ?? lessons[j.topic]).goal}</p>
        {card ? <Button onClick={() => start(card)}>{j.active && j.revision === card.revision ? 'Chơi tiếp' : 'Chơi lại'}</Button> : <p>Truyện hiện chưa sẵn sàng.</p>}
      </section>
    })}
  </>
}

function Companion({ parent, cards, send, open }: { parent?: ParentView; cards: StoryCard[]; send: Update; open: (story: StoryCard) => void }) {
  const [query, search] = useState('')
  const [topic, filter] = useState<Topic | 'all'>(parent?.interest ?? 'all')
  const [clock, tick] = useState(() => new Date().toTimeString().slice(0,5))
  useEffect(() => {
    const id = window.setInterval(() => tick(new Date().toTimeString().slice(0,5)), 60000)
    return () => clearInterval(id)
  }, [])
  const matches = filterStories(cards, topic, query)
  const reminders = parent?.notifications && parent.reminder && clock >= parent.reminder
  return <>
    {parent ? <>
      {parent.notifications && <Notices account={parent} cards={cards}/>}
      {reminders && <p className="family-note">Nếu cả nhà sẵn sàng, hãy dành 5 phút bên nhau hôm nay.</p>}
      <p>{parent.children.length} hồ sơ con · {parent.activities.filter(a => a.discussed).length} lần trò chuyện</p>
      {parent.children.map(child => {
        const invite = cards.find(c => c.id === child.invited)
        return <div key={child.id} className="family-note">
          <strong>{child.name}</strong>
          <p>{!child.consent ? 'Đã dừng tham gia' : child.history ? child.history.filter(j => j.completed).length + ' truyện đã hoàn thành' : 'Con đang giữ riêng tiến độ.'}</p>
          {invite && <Button kind="outline" onClick={() => open(invite)}>Con mời trò chuyện · {invite.title}</Button>}
        </div>
      })}
    </> : <p>Dấu Chân giúp trẻ 10–15 tuổi thử nhiều cách ứng xử ở trường. Chọn một câu chuyện để cùng con trò chuyện ngay, kể cả khi con chưa chơi.</p>}
    <h3>Hôm nay, bạn muốn cùng con nói về điều gì?</h3>
    <div className="family-inline">
      <select aria-label="Chủ đề quan tâm" value={topic} onChange={e => {
        const t = e.target.value as typeof topic
        filter(t)
        if (parent && t !== 'all') void send({ action: 'interest', topic: t })
      }}><option value="all">Tất cả chủ đề</option>
        {Object.entries(topics).map(([key, text]) => <option value={key} key={key}>{text}</option>)}
      </select>
      <input type="search" aria-label="Tìm hướng dẫn" placeholder="Tìm hướng dẫn" value={query} onChange={e => search(e.target.value)}/>
    </div>
    {matches.map(c => <button key={c.id} className="guide-link" onClick={() => open(c)}>
      <span className={'story-art art-' + c.cover}/><span><strong>{c.title}</strong><small>{topics[c.topic]} · Gợi ý 5 phút</small></span>
      <Icon name="play"/>
    </button>)}
    {!matches.length && <p>Chưa có hướng dẫn phù hợp. Hãy thử chủ đề khác.</p>}
    {parent && !!parent.activities.length && <details><summary>Nhật ký đồng hành</summary>
      {parent.activities.map(a => <p key={a.at}>{new Date(a.at).toLocaleDateString('vi-VN')} · {cards.find(c => c.id === a.story)?.title ?? 'Truyện cũ'} · {a.discussed ? 'Đã trò chuyện' : a.obstacle ?? 'Chưa trò chuyện'}</p>)}</details>}
    <FAQ/>
  </>
}

export function FamilyPanel({ account, send, logout, login, close, cards, start, prompts }: Props) {
  const [tab, set] = useState('overview')
  const [guide, show] = useState<{ card: StoryCard; prompts: string[] }>()
  const [loading, wait] = useState('')
  const child = account?.role === 'child'
  const title = child ? 'Hành trình của mình' : account ? 'Đồng hành cùng con' : 'Thông tin cho phụ huynh'
  useEffect(() => { window.scrollTo(0,0) }, [tab])
  const sections = {
    overview: child ? 'Hành trình' : 'Tổng quan',
    ...(!child && { children: 'Hồ sơ con' }),
    ...(!child && !account?.demo && { trial: 'Thử nghiệm' }),
    settings: 'Hồ sơ và riêng tư', help: 'Hỗ trợ',
  }
  async function open(card: StoryCard) {
    wait('Đang mở hướng dẫn…')
    try {
      show({ card, prompts: await prompts(card) })
      if (account?.role === 'parent') void send({ action: 'guide', story: card.id })
      wait('')
    } catch { wait('Chưa mở được hướng dẫn. Hãy thử lại.') }
  }
  return <main id="main" className="world-screen story-browser library family-page">
    <StoryToolbar home={close} avatar={account && pictures[account.avatar]}/>
    <section className="story-content">
      <div className="family-title"><div>{account && <p className="kicker">{account.name}</p>}<h1>{title}</h1></div>
        {account ? <Button kind="outline" icon="exit" onClick={logout}>Đăng xuất</Button> : <Button onClick={login}>Đăng nhập</Button>}</div>
      {account?.demo && <p className="family-note" role="note">
        Đây là hồ sơ mẫu dùng chung. Người khác có thể thấy hoạt động của bạn. Hãy dùng tài khoản riêng để lưu tiến độ cá nhân.
      </p>}
      {account && <nav className="story-filters" aria-label="Khu vực cá nhân">
        {Object.entries(sections).map(([key, text]) => <button key={key} aria-pressed={tab === key} onClick={() => set(key)}>{text}</button>)}
      </nav>}
      {tab === 'overview' && (child ? <Learning child={account} cards={cards} start={start}/> :
        <Companion parent={account} cards={cards} send={send} open={open}/>)}
      {account?.role === 'parent' && tab === 'children' && <Children parent={account} cards={cards} send={send}/>}
      {account?.role === 'parent' && tab === 'trial' && <Pilot parent={account} send={send}/>}
      {account && tab === 'settings' && <Profile account={account} send={send}/>}
      {account && tab === 'help' && <Support account={account} send={send}/>}
      {loading && <p role="status">{loading}</p>}
    </section>
    {guide && <Modal title={guide.card.title} close={() => show(undefined)}>
      <FamilyGuide {...guide} send={account ? send : undefined}/>
    </Modal>}
  </main>
}
