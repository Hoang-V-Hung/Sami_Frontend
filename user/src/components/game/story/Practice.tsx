import { useState } from 'react'
import type { Lesson, Question } from '@shared/lessons'
import { Button } from '../ui/Controls'
import { Answers } from './Choices'

export function Check({ question, next }: { question: Question; next: (result?: boolean) => void }) {
  const [answer, choose] = useState<number>()
  return <>
    <h2>{question.prompt}</h2>
    <Answers options={question.choices} selected={answer} select={choose} disabled={answer !== undefined}/>
    {answer !== undefined && <p className="family-note" role="status">{answer === question.correct ? 'Đúng rồi! ' : 'Thử nghĩ thêm nhé. '}{question.why}</p>}
    <Button kind={answer === undefined ? 'text' : 'primary'} onClick={() => next(answer === undefined ? undefined : answer === question.correct)}>
      {answer === undefined ? 'Bỏ qua' : 'Tiếp tục'}
    </Button>
  </>
}

export function Practice({ lesson, done, save }: {
  lesson: Lesson; done: () => void; save: (score: number, total: number) => void
}) {
  const [step, go] = useState(-1)
  const [results, set] = useState<(boolean | undefined)[]>([])
  const [feeling, pick] = useState('')
  const question = lesson.after[step]
  return <article className="invite-card practice">
    <div className="kicker">{step < 0 ? 'Suy ngẫm riêng' : question ? 'Luyện tập · ' + (step + 1) + '/' + lesson.after.length : 'Đã luyện tập'}</div>
    {step < 0 ? <>
      <h2>{lesson.reflect}</h2>
      <div className="story-filters">{['Lo lắng', 'Buồn', 'Ngại ngùng', 'Nhẹ nhõm', 'Chưa rõ'].map(x =>
        <button key={x} aria-pressed={x === feeling} onClick={() => pick(x)}>{x}</button>)}</div>
      <p>Vì sao bạn lại chọn cách ứng xử đó? Bạn có thể nghĩ trong đầu. Phần này không lưu câu trả lời.</p>
      <Button onClick={() => go(0)}>{feeling ? 'Thử luyện tập' : 'Bỏ qua'}</Button>
    </> : question ? <Check key={step} question={question} next={answer => {
      const updated = [...results, answer]
      set(updated)
      if (updated.length === lesson.after.length && updated.some(v => v !== undefined)) {
        save(updated.filter(Boolean).length, updated.filter(v => v !== undefined).length)
      }
      go(step + 1)
    }}/> : <>
      <h2>{results.some(x => x !== undefined) ? 'Bạn trả lời đúng ' + results.filter(Boolean).length + '/' + results.filter(v => v !== undefined).length + ' câu đã làm' : 'Hẹn bạn lần sau!'}</h2>
      <p>{lesson.goal}</p>
      <Button kind="outline" onClick={() => { set([]); go(0) }}>Luyện tập lại</Button>
    </>}
    <Button kind="text" onClick={done}>Về kết thúc truyện</Button>
  </article>
}
