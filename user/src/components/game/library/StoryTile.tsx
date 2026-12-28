import { topics } from '@shared/topics'
import { Figure } from '../ui/Controls'
import { Icon } from '../ui/Icon'
import type { Browse, StoryCard } from './stories'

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
  const art = card.kind === 'book' && !choosing ? 'campus' : 'art-' + card.cover
  return (
    <div className={'story-art ' + art}>
      {choosing && (
        <div className={book ? 'cover-duo' : 'cover-solo'} aria-hidden="true">
          <Figure who={0} />
          {book && <Figure who={1} />}
        </div>
      )}
      <span className="story-tag">
        <Icon name={choosing && book ? 'people' : 'book'} size={17} />
        {choosing && book ? card.chapterCount + ' chương' : topics[card.topic]}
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
    <article className={'story-tile ' + card.kind}>
      <Cover card={card} choosing={choosing} />
      <div className="story-copy">
        <h2>{card.title}</h2>
        {save && <button className="mark-story" aria-label={'Yêu thích · ' + card.title} aria-pressed={saved} onClick={save}><Icon name="heart"/></button>}
        <p>{choosing ? card.description : card.detail}</p>
            <button
              type="button"
              data-a={card.kind === 'book' ? 'book-open' : 'open-published'}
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
