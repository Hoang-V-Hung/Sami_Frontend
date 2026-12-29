import { topicName } from '@shared/topics'
import { Figure } from '../ui/Controls'
import { Icon } from '../ui/Icon'
import { coverStyle, type Browse, type StoryCard } from './stories'

interface Props {
  card: StoryCard
  view: Browse
  pending?: string
  resume?: boolean
  saved?: boolean
  save?: () => void
  start: (card: StoryCard) => void
}

function Cover({ card, choosing }: { card: StoryCard; choosing: boolean }) {
  const book = !!card.chapterCount
  return (
    <div className={'story-art art-' + card.cover} style={coverStyle(card)}>
      {choosing && !card.customArt && (
        <div className={book ? 'cover-duo' : 'cover-solo'} aria-hidden="true">
          <Figure who={0} />
          {book && <Figure who={1} />}
        </div>
      )}
      <span className="story-tag">
        <Icon name={choosing && book ? 'people' : 'book'} size={17} />
        {choosing && book ? card.chapterCount + ' chương' : card.topicTitle ?? topicName(card.topic)}
      </span>
    </div>
  )
}

export function StoryTile({ card, view, pending, start, resume, saved, save }: Props) {
  const book = !!card.chapterCount
  const choosing = view === 'choose'
  const label = resume ? 'Chơi tiếp' : book
    ? choosing && card.roleNames ? 'Đổi vai ' + card.roleNames.join(' và ') : 'Chơi đổi vai'
    : choosing ? 'Bắt đầu chơi' : 'Xem câu chuyện'
  return (
    <article className="story-tile">
      <Cover card={card} choosing={choosing} />
      <div className="story-copy">
        <h2>{card.title}</h2>
        {save && <button className="mark-story" aria-label={'Yêu thích · ' + card.title} aria-pressed={saved} onClick={save}><Icon name="heart"/></button>}
        {card.education?.premium && <strong className="kicker">Gói gia đình</strong>}
        {!!card.education?.unlockAfter && <small>Mở sau {card.education.unlockAfter} truyện</small>}
        <p>{choosing ? card.description : card.detail}</p>
            <button
              type="button"
              data-a="open-published"
              className={choosing ? 'menu-choice story-start' : 'btn primary story-start'}
              aria-label={label + ' · ' + card.title}
              disabled={!!pending}
              onClick={() => start(card)}
            >
              <Icon name={choosing ? 'play' : book ? 'people' : 'book'} size={20} />
              {pending === card.id ? 'Đang mở…' : label}
            </button>
      </div>
    </article>
  )
}
