import { useState, type FormEvent } from 'react'
import { saveCompletion, type Completion } from '../../../lib/api/completions'
import { ApiError } from '../../../lib/api/game'
import { Dialog, Switch } from '../ui/Controls'
import { Icon } from '../ui/Icon'
import { commentLimit, highlights, ratings, type Survey } from '@shared/survey'

function Face({ index }: { index: number }) {
  return <svg aria-hidden="true" width="48" height="48" viewBox="0 0 52 52">
    <circle cx="26" cy="26" r="23" stroke="#173954" strokeWidth="2" fill={['#ffb394','#ffdf76','#86e1ca'][index]}/>
    <path d="M10 20Q13 11 22 9" stroke="white" opacity=".66" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
    <g fill="#ff8573"><ellipse cx="13" cy="30" rx="4" ry="2.6"/><ellipse cx="39" cy="30" rx="4" ry="2.6"/></g>
    <g stroke="#173954" strokeWidth="3" strokeLinecap="round" fill="none">
      <path d={index === 2 ? 'M14 24q4-8 8 0m8 0q4-8 8 0' : 'M18 21v3m16-3v3'}/>
      <path d={['M20 36q6-6 12 0', 'M21 33h10', 'M18 31q8 14 16 0Z'][index]} fill={index === 2 ? 'white' : 'none'}/>
    </g>
  </svg>
}

interface Props {
  run: Completion
  title: string
  child: boolean
  close: () => void
  sent: () => void
}

export default function StorySurvey({ run, title, child, close, sent }: Props) {
  const [rating, rate] = useState(0)
  const [highlight, pick] = useState<Survey['highlight']>()
  const [comment, setComment] = useState('')
  const canSend = !!rating || !!comment.trim()
  const [hideEmail, setHideEmail] = useState(false)
  const anonymous = child || hideEmail
  const [email, setEmail] = useState('')
  const contact = !anonymous && !!email.trim()
  const [busy, wait] = useState(false)
  const [error, warn] = useState('')
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSend || busy) return
    const survey: Survey = { rating: rating || undefined, highlight, comment: comment.trim() || undefined }
    if (contact) {
      if (!new FormData(event.currentTarget).has('consent')) return
      survey.contact = { channel: 'email', value: email.trim(), consent: true }
    }
    wait(true)
    warn('')
    try {
      await saveCompletion(run, survey)
      sent()
    } catch (e) {
      warn(e instanceof ApiError ? e.message : 'Chưa gửi được phản hồi. Bạn có thể thử lại hoặc bỏ qua.')
      wait(false)
    }
  }
  return <Dialog className="story-survey" labelledBy="survey-title" close={close}>
    <form onSubmit={send}>
      <div className="survey-body">
        <div className="survey-caption">
          <Icon name="book" size={19}/><span>{title}</span>
          <button type="button" className="icon-btn" aria-label="Đóng khảo sát" onClick={close}><Icon name="close"/></button>
        </div>
        <h2 id="survey-title">Bạn thấy câu chuyện thế nào?</h2>
        <div className="survey-faces" role="group" aria-label="Cảm nhận của bạn">
          {ratings.map((label, i) => <button key={label} type="button" aria-pressed={rating === i + 1}
            disabled={busy} onClick={() => rate(rating === i + 1 ? 0 : i + 1)}><Face index={i}/>{label}</button>)}
        </div>
        <h3>Điều bạn thích nhất <small>(tùy chọn)</small></h3>
        <div className="survey-pills" role="group" aria-label="Điều bạn thích nhất">
          {(Object.keys(highlights) as (keyof typeof highlights)[]).map(key =>
            <button type="button" key={key} aria-pressed={highlight === key}
              disabled={busy} onClick={() => pick(highlight === key ? undefined : key)}>{highlights[key]}</button>)}
        </div>
        <fieldset disabled={busy} className="survey-feedback">
          <div className="survey-contact-head">
            <label htmlFor="survey-comment">Nhận xét và góp ý</label>
            {child ? <span className="survey-private"><Icon name="shield" size={18}/>Ẩn danh</span> :
              <label className="survey-anonymous">
                Ẩn danh
                <Switch label="Đánh giá ẩn danh" checked={anonymous} onChange={next => {
                  setHideEmail(next)
                  setEmail('')
                  warn('')
                }}/>
              </label>}
          </div>
          <textarea id="survey-comment" name="comment" value={comment} maxLength={commentLimit} rows={3}
            aria-describedby="survey-hint" placeholder="Bạn thích điều gì hay muốn thay đổi điều gì?"
            onChange={e => { setComment(e.target.value); warn('') }}/>
          <small id="survey-hint">
            <span>Đừng ghi tên hay thông tin liên hệ trong nhận xét.</span>
            <span>{comment.length}/{commentLimit}</span>
          </small>
          {!anonymous && <>
            <label htmlFor="survey-email">Email của phụ huynh <small>(tùy chọn)</small></label>
            <input id="survey-email" name="email" type="email" autoComplete="off" maxLength={254}
              value={email} aria-describedby="survey-privacy" placeholder="phuhuynh@example.com"
              onChange={e => { setEmail(e.target.value); warn('') }}/>
            {contact && <label className="check-row">
              <input type="checkbox" name="consent" required/>
              Tôi là phụ huynh hoặc người giám hộ và đồng ý để SAMI liên hệ qua email về trải nghiệm này.
            </label>}
          </>}
          <small id="survey-privacy" className="survey-private"><Icon name="shield" size={17}/>
            {contact ? 'Chỉ quản trị viên được xem email. SAMI xóa email sau khi đánh dấu đã liên hệ.'
              : anonymous ? 'Phản hồi được gửi ẩn danh, không kèm email hay tài khoản.'
                : 'Để trống email nếu bạn muốn gửi ẩn danh.'}
          </small>
        </fieldset>
        {error && <p role="alert">{error}</p>}
      </div>
      <footer>
        <button className="btn text" type="button" onClick={close}>{busy ? 'Đóng' : 'Bỏ qua'}</button>
        <button className="btn primary" type="submit" disabled={busy || !canSend}>
          <Icon name="plane"/>{busy ? 'Đang gửi…' : anonymous ? 'Gửi ẩn danh' : 'Gửi phản hồi'}
        </button>
      </footer>
    </form>
  </Dialog>
}
