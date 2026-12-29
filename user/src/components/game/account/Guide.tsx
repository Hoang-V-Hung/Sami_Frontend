import { useState } from 'react'
import { obstacles, type Answer } from '@shared/family'
import type { StoryCard } from '../library/stories'
import { lessons } from '@shared/lessons'
import type { Update } from './useFamily'

export function FamilyGuide({ card, prompts, send }: { card: StoryCard; prompts: string[]; send?: Update }) {
  const [talked, choose] = useState('')
  const [done, finish] = useState(false)
  const [busy, wait] = useState(false)
  return <div className="family-form guide-copy">
    <p>{card.description}</p>
    <h3>5 phút cùng con</h3>
    {['Mở lời · 1 phút', 'Lắng nghe · 2 phút', 'Cùng thử · 2 phút'].map((t, i) =>
      <div className="guide-step" key={t}><span className="step-num">{i + 1}</span>
        <div><strong>{t}</strong><p>{prompts[i]}</p>{i === 2 && <p>{(card.education ?? lessons[card.topic] ?? lessons.friendship).exercise}</p>}</div>
      </div>)}
    <p>Để con chọn có trò chuyện hay không. Hãy chờ con nói hết và chỉ hỏi về nhân vật, không ép con kể chuyện riêng.</p>
    {send && (done ? <p className="family-note" role="status">Đã ghi nhận hoạt động của gia đình.</p> :
      <details><summary>Ghi nhận hoạt động và góp ý</summary>
        <form className="family-form" onSubmit={async e => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          const answer = (name: string) => (data.get(name) || undefined) as Answer | undefined
          wait(true)
          const ok = await send({ action: 'activity', data: { story: card.id, discussed: talked === 'yes',
            obstacle: data.get('reason') ? obstacles[Number(data.get('reason'))] : undefined,
            useful: answer('useful'), easy: answer('easy'), again: answer('again') } })
          wait(false)
          if (ok) finish(true)
        }}>
          <label>Gia đình đã trò chuyện chưa?<select required value={talked} onChange={e => choose(e.target.value)}>
            <option value="">Chọn nếu muốn ghi nhận</option><option value="yes">Đã trò chuyện</option><option value="no">Chưa trò chuyện</option>
          </select></label>
          {talked === 'no' && <label>Điều gì khiến gia đình chưa thử?<select name="reason">
            <option value="">Bỏ qua</option>{obstacles.map((x, i) => <option key={x} value={i}>{x}</option>)}
          </select></label>}
          {Object.entries({ useful: 'Hướng dẫn có hữu ích?', easy: 'Có dễ mở lời?', again: 'Bạn muốn dùng tiếp?' }).map(([id, q]) =>
            <label key={id}>{q}<select name={id}><option value="">Bỏ qua</option><option value="yes">Có</option><option value="no">Không</option><option value="later">Chưa rõ</option></select></label>)}
          <button className="btn primary" disabled={busy}>Lưu phản hồi</button>
        </form>
      </details>)}
  </div>
}
