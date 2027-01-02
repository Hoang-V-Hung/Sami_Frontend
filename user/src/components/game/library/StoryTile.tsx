import { topicName } from '@shared/topics'
import { Icon } from '../ui/Icon'
import type { StoryCard } from './stories'
import { coverStyle } from './cover'

interface Props {
  card: StoryCard
  pending?: string
  resume?: boolean
  saved?: boolean
  save?: () => void
  start: (card: StoryCard) => void
}

export function StoryArt({ card }: { card?: StoryCard }) {
  return <span aria-hidden="true" className={card ? 'story-art' : 'story-art family-art'}
    style={card ? coverStyle(card) : undefined}/>
}

export function StoryTile({ card, pending, start, resume, saved, save }: Props) {
  const label = resume ? 'Chơi tiếp' : 'Chơi câu chuyện'
  return <article className="story-tile">
    <StoryArt card={card}/>
    {!!card.chapterCount && <span className="story-tag"><Icon name="book" size={17}/>{card.chapterCount} chương</span>}
    {save && <button className="mark-story" aria-label={'Yêu thích · ' + card.title} aria-pressed={saved}
      onClick={save}><Icon name="bookmark"/></button>}
    <div className="story-copy">
      <h2>{card.title}</h2>
      <strong className="tile-details">{card.topicTitle ?? topicName(card.topic)} · {card.minimumAge}–15 tuổi · {card.minutes} phút</strong>
      {card.education?.premium && <strong className="kicker">Gói gia đình</strong>}
      {!!card.education?.unlockAfter && <small>Mở sau {card.education.unlockAfter} truyện</small>}
      <p>{card.description}</p>
      <button type="button" data-a="open-published" className="btn gold story-start" aria-label={label + ' · ' + card.title}
        disabled={!!pending} onClick={() => start(card)}>
        <Icon name="play"/>{pending === card.id ? 'Đang mở…' : label}
      </button>
    </div>
  </article>
}
