import { topicName } from '@shared/topics'
import type { ChildView } from '@shared/family'
import { lessons } from '@shared/lessons'
import type { StoryCard } from '../library/stories'
import { StoryArt } from '../library/StoryTile'
import { Button } from '../ui/Controls'
import { Icon } from '../ui/Icon'
import { DecisionHistory } from './DecisionHistory'

interface Props {
  child: ChildView
  cards: StoryCard[]
  start: (card: StoryCard) => void
  library: () => void
  achievements?: () => void
}

export function Learning({ child, cards, start, library, achievements }: Props) {
  const ordered = [...child.journeys].sort((a,b) => b.at.localeCompare(a.at))
  const started = new Set(ordered.map(j => j.story))
  const route = cards.filter(c => !started.has(c.id) && (!c.education?.unlockAfter || ordered.filter(j => j.completed).length >= c.education.unlockAfter))

  const active = ordered.find(j => j.active && cards.some(c => c.id === j.story && j.revision === c.revision))
  const next = cards.find(c => c.id === active?.story) ?? cards.find(c => c.id === child.suggestion) ?? route[0] ?? cards[0]
  const picks = next ? [next, ...cards.filter(c => c !== next)].slice(0, 2) : []
  function showRoute() {
    const path = document.getElementById('learning-path')
    if (path instanceof HTMLDetailsElement) {
      path.open = true
      path.querySelector('summary')?.focus()
      path.scrollIntoView({ block: 'center' })
    }
  }
  return <>
    <section className="feature-story learner-hero">
      <div>
        <h1>Chào {child.name}!</h1>
        <p>{active ? 'Câu chuyện lần trước đang chờ bạn.' : 'Cùng khám phá một câu chuyện mới.'}</p>
        <div className="actions">
          <Button kind="gold" icon="book" onClick={library}>Khám phá truyện</Button>
          {!!route.length && <Button kind="outline" onClick={showRoute}>Lộ trình của mình</Button>}
        </div>
      </div>
      {next && <StoryArt card={next}/>}
    </section>
    {!!picks.length && <>
      <div className="family-title"><h2>Gợi ý cho bạn</h2>
        <Button kind="text" icon="book" onClick={library}>Xem tất cả</Button></div>
      <div className="recommendations learner-picks">
        {picks.map((c,i) => <button className="guide-link" key={c.id} onClick={() => start(c)}>
          <StoryArt card={c}/><span><strong>{c.title}</strong>
            <small>{c.id === child.suggestion && 'Bố mẹ gợi ý · '}{c.topicTitle ?? topicName(c.topic)} · {c.minutes} phút</small>
            <b className={i === 0 ? 'btn gold' : 'btn outline'}><Icon name="play" size={16}/>{c.id === active?.story ? 'Chơi tiếp' : 'Mở câu chuyện'}</b>
          </span>
        </button>)}
      </div>
    </>}
    {achievements && <button className="guide-link highlight" onClick={achievements}>
      <Icon name="star" size={30}/><span><strong>Thành tích của mình</strong>
      <small>{ordered.filter(j => j.completed).length} truyện đã hoàn thành</small></span>
    </button>}
    {!child.demo && <p>Chỉ bạn xem được các lựa chọn và kết quả luyện tập. {child.shared ? 'Bạn đang chia sẻ tiến độ.' : 'Tiến độ đang được giữ riêng.'}</p>}
    {!!route.length && <details id="learning-path" className="family-unit"><summary>Lộ trình gợi ý</summary>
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
