import { useState, useEffect } from 'react'
import { topicName, type Topic } from '@shared/topics'
import type { ParentView } from '@shared/family'
import { filterStories, topicOptions, type StoryCard } from '../library/stories'
import { StoryArt } from '../library/StoryTile'
import { Button } from '../ui/Controls'
import { Icon } from '../ui/Icon'
import type { Update } from './useFamily'
import { FAQ } from './Support'

interface Props {
  parent?: ParentView
  cards: StoryCard[]
  send: Update
  open: (card: StoryCard) => void
  childrenPage: () => void
  ready: boolean
}

export function Companion({ parent, cards, send, open, childrenPage, ready }: Props) {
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
  const [selected, pick] = useState('')
  const child = parent?.children.find(c => c.id === selected) ?? parent?.children[0]
  const suggested = cards.find(c => c.id === child?.invited) ?? cards.find(c => c.id === child?.history?.[0]?.story) ?? matches[0] ?? cards[0]
  const reset = () => { search(''); filter('all'); toggle(false) }
  return <>
    {parent ? <>
      <div className="family-title"><h1>Đồng hành cùng con</h1>
        {!!child && <select className="shelf-status" aria-label="Chọn hồ sơ con" value={child.id} onChange={e => pick(e.target.value)}>
          {parent.children.map(c => <option key={c.id} value={c.id}>{c.name} · {c.age} tuổi</option>)}
        </select>}
      </div>
      {reminders && <p className="family-note">Nếu cả nhà sẵn sàng, hãy dành 5 phút bên nhau hôm nay.</p>}
      <div className="family-overview">
        {suggested && <article className="feature-story"><StoryArt/><div>
          <span className="tag"><Icon name="clock" size={16}/>Gợi ý hôm nay</span>
          <h2>5 phút cùng con</h2>
          <strong>{suggested.title}</strong>
          <p>{child?.invited === suggested.id ? 'Con mời bạn cùng trò chuyện.' : 'Nếu hôm nay con đang ngồi bên mình, con sẽ muốn làm gì đầu tiên?'}</p>
          <Button icon="book" onClick={() => open(suggested)}>Mở hướng dẫn 3 bước</Button>
        </div></article>}
        <aside className="family-unit privacy-tile"><Icon name="lock" size={28}/>
          <h3>{!child ? 'Thêm hồ sơ con' : !child.consent ? 'Đã dừng tham gia' : child.history ? 'Con chia sẻ tiến độ' : 'Con chọn giữ riêng'}</h3>
          <p>{!child ? 'Tạo tài khoản để con có hành trình riêng.' : child.history ? child.history.filter(j => j.completed).length + ' truyện đã hoàn thành.' : 'Bạn vẫn có thể chọn chủ đề và cùng con trò chuyện.'}</p>
          <Button kind="text" onClick={childrenPage}>Quản lý hồ sơ</Button>
        </aside>
      </div>
    </> : <>
      <div><h1>Thông tin cho phụ huynh</h1><p>Cùng con khám phá những câu chuyện thường ngày ở trường.</p></div>
      <div className="guest-info"><div className="family-unit"><StoryArt/>
        <h3>Gợi ý trò chuyện</h3><p>Chỉ cần vài phút bên con, kể cả khi con chưa chơi.</p>
        <Button icon="book" onClick={() => document.getElementById('guides')?.scrollIntoView()}>Xem hướng dẫn</Button>
      </div><div className="family-unit"><FAQ/></div></div>
    </>}
    <div className="family-title" id="guides"><h2>Hướng dẫn theo chủ đề</h2>
    <div className="family-inline">
      <input type="search" aria-label="Tìm hướng dẫn" placeholder="Tìm hướng dẫn" value={query} onChange={e => search(e.target.value)}/>
      <select aria-label="Chủ đề quan tâm" value={topic} onChange={e => {
        const t = e.target.value as typeof topic
        filter(t)
        if (parent && t !== 'all') void send({ action: 'interest', topic: t })
      }}><option value="all">Tất cả chủ đề</option>
        {Object.entries(topicOptions(cards)).map(([key, text]) => <option value={key} key={key}>{text}</option>)}
      </select>
      {parent && <button type="button" className="btn outline" aria-pressed={onlySaved} onClick={() => toggle(!onlySaved)}>{onlySaved ? 'Xem tất cả' : 'Đã lưu · ' + parent.saved.length}</button>}
    </div></div>
    <div className="recommendations">
      {matches.map(c => <button key={c.id} className="guide-link" onClick={() => open(c)}>
        <StoryArt card={c}/><span><strong>{c.title}</strong><small>{c.topicTitle ?? topicName(c.topic)}</small><b>Xem hướng dẫn</b></span>
      </button>)}
    </div>
    {ready && !matches.length && <div className="story-message"><Icon name="book" size={30}/>
      <h3>{!cards.length ? 'Chưa có hướng dẫn được công bố' : onlySaved && !parent?.saved.length ? 'Chưa lưu hướng dẫn nào' : 'Chưa có hướng dẫn phù hợp'}</h3>
      {onlySaved && <p>Mở hướng dẫn và chọn “Lưu học liệu” để xem lại ở đây.</p>}
      {!!cards.length && <Button onClick={reset}>Xem tất cả hướng dẫn</Button>}</div>}
    {parent && !!parent.activities.length && <details><summary>Nhật ký đồng hành</summary>
      {parent.activities.map(a => <p key={a.at}>{new Date(a.at).toLocaleDateString('vi-VN')} · {cards.find(c => c.id === a.story)?.title ?? 'Truyện cũ'} · {a.discussed ? 'Đã trò chuyện' : a.obstacle ?? 'Chưa trò chuyện'}</p>)}</details>}
    <details className="family-unit"><summary>Khi nào nên tìm thêm sự hỗ trợ?</summary>
      <p>Nếu con thấy không an toàn, hãy dừng trò chơi, lắng nghe và cùng con tìm một người lớn đáng tin cậy. Có thể nhờ giáo viên hoặc chuyên viên tham vấn của trường hỗ trợ.</p>
    </details>
    {parent && <FAQ/>}
  </>
}
