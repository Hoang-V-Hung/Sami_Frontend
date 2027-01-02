import { backdrop } from '@shared/artwork'
import { actorNames, type Scene } from '@shared/model'
import type { CSSProperties, ReactNode } from 'react'
import { Avatar, Button, Figure } from '../ui/Controls'
import type { Settings } from '../ui/useSettings'
import { chapter, current, nextType, opposite, switchRole, type Script, type Progress } from '@shared/progress'
import type { StoryCard } from '../library/stories'
import { StoryArt } from '../library/StoryTile'
import { Answers, Roles } from './Choices'
import { Dialogue, Echo } from './Dialogue'
import type { Speech } from './useSpeech'

interface Props {
  card: StoryCard
  script: Script
  p: Progress
  update: (p: Progress) => void
  next: () => void
  speech: Speech
  settings: Settings
  header: ReactNode
  quit: () => void
  handover: () => void
  practice: () => void
  survey?: () => void
  surveySent: boolean
  invite?: () => void
  invited: boolean
  replay: () => void
  guest: boolean
}

export function Stage(props: Props) {
  const { script, p, update, next, speech, settings, header, quit, handover, replay } = props
  const { book, doc } = script
  const { line, bindCaption } = speech
  const scene = current(script, p)
  const art = doc?.art ?? book?.art
  const place = backdrop(art, scene.bg)
  const last = p.index === scene.lines.length - 1
  const choice = p.stage === 'scene' && scene.type === 'choice' && last
  const reflect = book && p.stage === 'scene' && scene.type === 'end' && last
  const thinking = p.stage === 'thought'
  const clear = p.stage === 'end' || p.stage === 'roles'
  const state = clear ? (p.stage === 'end' ? 7 : 1) : choice ? 3 : thinking ? 4 : reflect ? 5 : 2
  const name = p.role && book?.bookNames[p.role]
  const prefix = book ? 'book' : 'draft'
  const who = line?.who ?? -1
  const actor = (doc?.casting ?? book?.casting)?.[who]?.label || actorNames[who] || 'Người kể'
  const label = clear || reflect ? undefined
    : book && choice ? name + ' nghĩ thầm'
    : actor + (line?.inner ? ' nghĩ thầm' : '')
  const focused = book && (thinking || (!art && (choice || reflect)))
  const cast: Scene['cast'] = focused
      ? [{ who: p.role === 'minh' ? 0 : 1, x: 50, size: 100 }]
      : scene.cast
  const speaker = cast.find((v) => v.who === who)
  const saying = (
    <Dialogue
      key={speech.key}
      words={line?.text ?? ''}
      bindCaption={bindCaption}
      animate={settings.print && !settings.calm}
    />
  )
  const echo = <Echo speech={speech} />
  const answers = (
    <Answers
      options={scene.options}
      prefix={prefix}
      selected={p.selected}
      select={(selected) => update({ ...p, selected })}
    />
  )
  let copy: ReactNode
  if (p.stage === 'end' && props.guest) {
    copy = <>
      <StoryArt/>
      <div className="ending-copy">
        <div className="kicker">Cùng gia đình</div>
        <h2>Bạn muốn mời bố mẹ xem hướng dẫn không?</h2>
        <p>Bạn có thể giữ suy nghĩ riêng và kết thúc bất cứ lúc nào.</p>
        <div className="actions">
          <Button action="handover" kind="gold" icon="people" onClick={handover}>Đưa máy cho bố mẹ</Button>
          <Button action="finish" kind="outline" icon="home" onClick={quit}>Kết thúc lượt chơi</Button>
        </div>
      </div>
    </>
  } else if (p.stage === 'end') {
    copy = (
      <>
        <StoryArt card={props.card}/>
        <div className="ending-copy">
          <div className="kicker">Hoàn thành · {book?.bookTitle ?? doc?.title}</div>
          <h2>{book ? book.conclusion?.title ?? scene.title : 'Bạn đã đi hết câu chuyện!'}</h2>
          {book && (
            <>
              <div className="trace">
                {p.steps.map((step, i) => (
                  <div key={i}>
                    <Avatar art={art} who={step.role === 'minh' ? 0 : 1} />
                    <span>
                      <small>
                        {book.bookNames[step.role]} · Chương {i + 1}
                      </small>
                      <strong>{step.title}</strong>
                    </span>
                  </div>
                ))}
              </div>
              {book.conclusion && <p>{book.conclusion.message}</p>}
            </>
          )}
          {doc && p.steps.map((step,i) => <p key={i}>Bạn đã chọn “{step.title}”</p>)}
          {props.surveySent && <p role="status" className="survey-thanks">Cảm ơn bạn! SAMI đã nhận phản hồi.</p>}
          <div className="actions">
            <Button action="practice" icon="book" onClick={props.practice}>Suy ngẫm và luyện tập</Button>
            <Button action="handover" kind="outline" icon="people" onClick={handover}>Gợi ý cho gia đình</Button>
            {props.invite && <Button kind="outline" onClick={props.invite}>
              {props.invited ? 'Hủy lời mời bố mẹ' : 'Mời bố mẹ trò chuyện'}
            </Button>}
            <Button action={book ? 'book-again' : 'draft-replay'} kind="outline" onClick={replay}>
              Chơi lại từ đầu
            </Button>
            {props.survey && <Button action="survey" kind="text" icon="chat" onClick={props.survey}>Khảo sát nhanh</Button>}
            <Button action="quit" kind="text" onClick={quit}>
              Kết thúc
            </Button>
          </div>
        </div>
      </>
    )
  } else if (book && p.stage === 'roles') {
    copy = (
      <>
        <div className="kicker">Chương 1 · {book.chapters[0]}</div>
        <h2>Bạn muốn thử góc nhìn của ai?</h2>
        <p>Chọn một bạn để khám phá điều bạn ấy đang nghĩ. Sau đó, bạn có thể đổi vai.</p>
        <Roles book={book} p={p} pick={(role) => update(switchRole(p, role))} />
      </>
    )
  } else if (book && choice) {
    copy = (
      <>
        <span className="tag">Đến lượt bạn</span>
        <p className="inward">“{scene.lines[0].text}”</p>
        <div className="speak-heading">
          <h2>{scene.question}</h2>
          {echo}
        </div>
        {answers}
        <div className="dialog-actions">
          <span className="scene-caption">Bạn có thể chọn lại trước khi tiếp tục.</span>
          <Button action="book-commit" disabled={p.selected < 0} icon="play" onClick={next}>
            Xem điều xảy ra
          </Button>
        </div>
      </>
    )
  } else if (book && thinking && p.role) {
    const other = opposite(p.role)
    copy = (
      <>
        {saying}
        <div className="dialog-actions">
          {echo}
          {!props.guest && <Button
            action="book-role-flip"
            kind="outline"
            icon="people"
            onClick={() => update(switchRole(p, other))}
          >
            Xem phía {book.bookNames[other]}
          </Button>}
          <Button action="book-go" icon="play" onClick={next}>
            {chapter(p, book) + 1 < book.chapters.length ? 'Sang chương ' + (chapter(p, book) + 2) : 'Xem kết thúc'}
          </Button>
        </div>
      </>
    )
  } else if (reflect) {
    copy = (
      <>
        <div className="kicker">Suy ngẫm · Tùy chọn</div>
        <div className="speak-heading">
          <div ref={bindCaption}>
            <h2>{line?.text}</h2>
          </div>
          {echo}
        </div>
        <p>Bạn có thể nghĩ thầm hoặc bỏ qua. Không lưu câu trả lời.</p>
        <div className="actions equal">
          <Button action="book-go" onClick={next}>
            Mình đã nghĩ xong
          </Button>
          <Button kind="outline" onClick={next}>
            Bỏ qua
          </Button>
        </div>
      </>
    )
  } else {
    let nextLabel = 'Tiếp tục'
    if (book && last) {
      const upcoming = nextType(book, p, scene)
      if (!p.role && upcoming === 'choice') nextLabel = 'Chọn vai'
      else if (scene.type === 'effect') nextLabel = 'Xem suy nghĩ'
      else if (upcoming === 'end') nextLabel = 'Suy ngẫm'
    } else if (book && scene.type === 'end') nextLabel = 'Suy ngẫm'
    copy = (
      <>
        {saying}
        {choice && (
          <>
            {line?.text !== scene.question && <h2>{scene.question}</h2>}
            {answers}
          </>
        )}
        <div className="dialog-actions">
          <span className="line-tally">
            {scene.title} · {p.index + 1}/{scene.lines.length}
          </span>
          {echo}
          {p.index > 0 && (
            <Button
              action={prefix + '-back'}
              kind="text"
              icon="back"
              onClick={() => update({ ...p, index: p.index - 1, selected: -1 })}
            >
              Câu trước
            </Button>
          )}
          <Button
            action={book ? 'book-go' : 'draft-next'}
            disabled={choice && p.selected < 0}
            icon="play"
            onClick={next}
          >
            {nextLabel}
          </Button>
        </div>
      </>
    )
  }
  return (
    <main id="main" className={'visual-novel ' + (book ? 'long-play' : 'draft-game') + ' scene-' + state}>
      <div className={'set-back bg' + scene.bg} aria-hidden="true"
        style={place ? { background: 'url("' + place.image + '") center / cover no-repeat' } : undefined} />
      {header}
      <div className={'stage-floor ' + (clear ? 'clear-floor' : '')}>
        <div className="performers" aria-hidden="true">
          {!clear &&
            cast.map((a, i) => (
              <div
                key={a.who}
                className={
                  'player-cutout ' +
                  ((doc || (art && !focused)) ? 'draft-actor' : cast.length === 1 ? 'solo' : i ? 'right' : 'left') +
                  (speaker && speaker !== a ? ' faded' : '')
                }
                style={{ '--at': a.x + '%', '--scale': a.size / 100, bottom: (a.y ?? 0) + '%' } as CSSProperties}
              >
                <Figure who={a.who} art={art} flip={a.flip} />
              </div>
            ))}
        </div>
        <section className="scene-dialog" aria-live="polite" aria-atomic="true">
          {label && !choice && <div className="speaker" title={label}>{label}</div>}
          {copy}
          {speech.message && <small role="status">{speech.message}</small>}
        </section>
      </div>
    </main>
  )
}
