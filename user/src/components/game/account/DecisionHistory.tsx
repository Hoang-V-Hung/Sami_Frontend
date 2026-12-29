import { useState } from 'react'
import { restore, type Progress } from '@shared/progress'
import type { Journey } from '@shared/family'
import { openStory, type StoryCard } from '../library/stories'
import { Button } from '../ui/Controls'

export function DecisionHistory({card,journey}:{card:StoryCard;journey:Journey}) {
  const [steps, show] = useState<Progress['steps']>()
  const [busy,wait] = useState(false)
  const [error,warn] = useState(false)
  if (!/[0-5]/.test(journey.path)) return null
  if (card.revision !== journey.revision) return <p>Truyện đã thay đổi từ lần chơi trước.</p>
  return <>
    <Button kind="text" icon="book" disabled={busy} onClick={async () => {
      if (steps) return show(undefined)
      wait(true)
      warn(false)
      try {
        const current = restore(await openStory(card),journey.path)
        if (!current) throw Error()
        show(current.steps)
      } catch { warn(true) }
      finally { wait(false) }
    }}>{steps ? 'Thu gọn' : busy ? 'Đang mở…' : 'Xem lại lựa chọn'}</Button>
    {error && <p role="alert">Không thể mở lại lượt chơi này. Bạn có thể thử lại sau.</p>}
    {steps && <ol className="family-form">{steps.map((step,i) =>
      <li key={i}><strong>{i+1}. {card.roleNames?.[step.role==='an'?1:0]} · {String.fromCharCode(65+step.option)}</strong> {step.title}</li>)}</ol>}
  </>
}
