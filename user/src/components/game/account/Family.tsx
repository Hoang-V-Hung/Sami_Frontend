import { DecisionHistory } from './DecisionHistory'
import { SectionNav } from '../ui/SectionNav'
import dynamic from 'next/dynamic'
import { defaults, type Features } from '@shared/services'
import { request } from '../../../lib/api/game'
import { Notices } from './Notices'
import { Achievements } from './Achievements'
import { useState, useEffect } from 'react'
import { topicName, type Topic } from '@shared/topics'
import type { Household, ChildView, ParentView } from '@shared/family'
import { coverStyle, filterStories, topicOptions, type StoryCard } from '../library/stories'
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

const Classes = dynamic(() => import('./Classes'))
const Plans = dynamic(() => import('./Plans'))

function Learning({ child, cards, start, send }: { send: Update; child: ChildView; cards: StoryCard[]; start: Props['start'] }) {
  const ordered = [...child.journeys].sort((a,b) => b.at.localeCompare(a.at))
  const started = new Set(ordered.map(j => j.story))
  const route = cards.filter(c => !started.has(c.id) && (!c.education?.unlockAfter || ordered.filter(j => j.completed).length >= c.education.unlockAfter))
  const next = cards.find(c => c.id === child.suggestion) ?? route[0]
  return <>
    <div className="family-note">
      <strong>{ordered.filter(j => j.completed).length} truyện đã hoàn thành · {ordered.filter(j => j.active).length} đang chơi · {ordered.filter(j => j.total).length} bài đã luyện</strong>
      {!child.demo && <p>Chỉ bạn xem được các lựa chọn và kết quả luyện tập. {child.shared ? 'Bạn đang chia sẻ tiến độ.' : 'Tiến độ đang được giữ riêng.'}</p>}
    </div>
    {child.notifications && <Notices account={child} cards={cards} send={send}/>}
    {next && <section className="family-unit"><div className="kicker">{next.id === child.suggestion ? 'Bố mẹ gợi ý' : 'Thử tiếp theo'}</div>
      <h3>{next.title}</h3><p>{(next.education ?? lessons[next.topic] ?? lessons.friendship).goal}</p><Button onClick={() => start(next)}>Khám phá</Button></section>}
    {route.length > 1 && <details className="family-unit"><summary>Lộ trình gợi ý</summary>
      {route.map((card,i) => <button key={card.id} className="guide-link" onClick={() => start(card)}>
        <span className="step-num">{i+1}</span><span><strong>{card.title}</strong><small>{(card.education ?? lessons[card.topic] ?? lessons.friendship).goal}</small></span>
        <Icon name="play"/>
      </button>)}</details>}
    {ordered.map(j => {
      const card = cards.find(c => c.id === j.story)
      return <section key={j.story} className="family-unit">
        <div className="kicker">{card?.topicTitle ?? topicName(j.topic)} · {new Date(j.at).toLocaleDateString('vi-VN')}</div>
        <h3>{j.title}</h3><p>{j.active ? 'Đang chơi' : 'Đã hoàn thành'}{j.score !== undefined && ' · Luyện tập ' + j.score + '/' + j.total}</p>
        <p>{j.total && j.score !== j.total ? 'Cùng ôn lại' : 'Mục tiêu'} · {(card?.education ?? lessons[j.topic] ?? lessons.friendship).goal}</p>
        {card && <DecisionHistory key={j.attempt} card={card} journey={j}/>}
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
  const [onlySaved, toggle] = useState(false)
  const matches = filterStories(cards, topic, query).filter(c => !onlySaved || parent?.saved.includes(c.id))
  const reminders = parent?.notifications && parent.reminder && clock >= parent.reminder
  return <>
    {parent ? <>
      {parent.notifications && <Notices account={parent} cards={cards} send={send}/>}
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
        {Object.entries(topicOptions(cards)).map(([key, text]) => <option value={key} key={key}>{text}</option>)}
      </select>
      {parent && <button type="button" className="btn outline" aria-pressed={onlySaved} onClick={() => toggle(!onlySaved)}>{onlySaved ? 'Xem tất cả' : 'Đã lưu · ' + parent.saved.length}</button>}
      <input type="search" aria-label="Tìm hướng dẫn" placeholder="Tìm hướng dẫn" value={query} onChange={e => search(e.target.value)}/>
    </div>
    {matches.map(c => <button key={c.id} className="guide-link" onClick={() => open(c)}>
      <span className={'story-art art-' + c.cover} style={coverStyle(c)}/><span><strong>{c.title}</strong><small>{c.topicTitle ?? topicName(c.topic)} · Gợi ý 5 phút</small></span>
      <Icon name="play"/>
    </button>)}
    {!matches.length && <p>Chưa có hướng dẫn phù hợp. Hãy thử chủ đề khác.</p>}
    {parent && !!parent.activities.length && <details><summary>Nhật ký đồng hành</summary>
      {parent.activities.map(a => <p key={a.at}>{new Date(a.at).toLocaleDateString('vi-VN')} · {cards.find(c => c.id === a.story)?.title ?? 'Truyện cũ'} · {a.discussed ? 'Đã trò chuyện' : a.obstacle ?? 'Chưa trò chuyện'}</p>)}</details>}
    <details className="family-unit"><summary>Khi nào nên tìm thêm sự hỗ trợ?</summary>
      <p>Nếu con thấy không an toàn, hãy dừng trò chơi, lắng nghe và cùng con tìm một người lớn đáng tin cậy. Có thể nhờ giáo viên hoặc chuyên viên tham vấn của trường hỗ trợ.</p>
    </details>
    <FAQ/>
  </>
}

export function FamilyPanel({ account, send, logout, login, close, cards, start, prompts }: Props) {
  const [tab, set] = useState('overview')
  const [guide, show] = useState<{ card: StoryCard; prompts: string[] }>()
  const [loading, wait] = useState('')
  const [features, config] = useState<Features>(defaults)
  useEffect(() => {
    void request<Features>('settings').then(config).catch(() => {})
  }, [])
  const child = account?.role === 'child'
  const title = child ? 'Hành trình của mình' : account ? 'Đồng hành cùng con' : 'Thông tin cho phụ huynh'
  useEffect(() => { window.scrollTo(0,0) }, [tab])
  const sections = {
    overview: child ? 'Hành trình' : 'Tổng quan',
    ...(!child && { children: 'Hồ sơ con' }),
    ...(child && features.rewards && { achievements:'Thành tích' }),
    ...(!child && !account?.demo && (features.trials || (account?.role === 'parent' && account.trial)) && { trial: 'Thử nghiệm' }),
    ...(!child && !account?.demo && { plans:'Gói gia đình' }),
    ...(!account?.demo && { classes:'Lớp học' }),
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
      {account && <SectionNav<string> options={sections} label="Khu vực cá nhân" selected={tab} onSelect={set}/>}
      {features.banner && <p className="family-note">{features.banner}</p>}
      {tab === 'achievements' && account?.role === 'child' && <Achievements journeys={account.journeys}/>}
      {tab === 'classes' && account && <Classes account={account} cards={cards} open={open} start={start} enabled={features.schools}/>}
      {tab === 'plans' && account?.role === 'parent' && <Plans/>}
      {tab === 'overview' && (child ? <Learning child={account} send={send} cards={cards} start={start}/> :
        <Companion parent={account} cards={cards} send={send} open={open}/>)}
      {account?.role === 'parent' && tab === 'children' && <Children parent={account} cards={cards} send={send}/>}
      {account?.role === 'parent' && tab === 'trial' && <Pilot parent={account} send={send}/>}
      {account && tab === 'settings' && <Profile account={account} send={send}/>}
      {account && tab === 'help' && <Support account={account} send={send}/>}
      {loading && <p role="status">{loading}</p>}
    </section>
    {guide && <Modal title={guide.card.title} close={() => show(undefined)}>
      {account?.role === 'parent' && <div className="family-inline">
        <Button kind="outline" icon="heart" onClick={() => void send({ action:'save',story:guide.card.id })}>
          {account.saved.includes(guide.card.id) ? 'Bỏ lưu học liệu' : 'Lưu học liệu'}</Button>
        <Button icon="people" onClick={() => start(guide.card)}>Cùng chơi</Button>
      </div>}
      <FamilyGuide {...guide} send={account ? send : undefined}/>
    </Modal>}
  </main>
}
