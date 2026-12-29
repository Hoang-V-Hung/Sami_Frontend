import { useState } from 'react'
import { ratings, highlights } from '@shared/survey'
import { formatCount } from '../data'
import { BarList } from './BarList'
import { DailyChart, type Day } from './DailyChart'

interface Feedback { rating: number | null; highlight: string | null; total: number }
export interface Summary {
  total: number
  today: number
  stories: { id: string; title: string; total: number; today: number }[]
  daily?: Day[]
  feedback?: Feedback[]
}

function StoryBars({ stories }: Pick<Summary, 'stories'>) {
  const [period, pick] = useState<'total' | 'today'>('total')
  const items = stories.map(s => ({ label: s.title, value: s[period], id: s.id })).sort((a, b) => b.value - a.value)
  return <section className="panel">
    <div className="plot-head">
      <h2>Lượt theo kịch bản</h2>
      <div className="plot-switch" role="group" aria-label="Thống kê kịch bản">
        <button type="button" aria-pressed={period === 'total'} onClick={() => pick('total')}>Tất cả</button>
        <button type="button" aria-pressed={period === 'today'} onClick={() => pick('today')}>Hôm nay</button>
      </div>
    </div>
    {items.length ? <div className="story-bars"><BarList items={items} color="var(--plot-teal)"/></div> :
      <p className="empty">Chưa có kịch bản đã phát hành.</p>}
  </section>
}

const colors = ['#f47770', '#f2b544', 'var(--plot-teal)']
function FeedbackCharts({ rows }: { rows: Feedback[] }) {
  const slices = ratings.map((label, i) => ({
    label, color: colors[i], count: rows.reduce((sum, r) => sum + (r.rating === i + 1 ? r.total : 0), 0),
  })).reverse()
  const total = slices.reduce((sum, slice) => sum + slice.count, 0)
  let offset = 0
  const segments = slices.map(s => {
    const start = offset
    offset += 100 * s.count / (total || 1)
    return s.color + ' ' + start + '% ' + offset + '%'
  })
  const favorites = Object.entries(highlights).map(([key, label]) => ({
    label, value: rows.reduce((sum, r) => sum + (r.highlight === key ? r.total : 0), 0),
  })).sort((a, b) => b.value - a.value)
  return <>
    <section className="panel">
      <h2>Cảm nhận sau truyện</h2>
      <div className="survey-breakdown">
        <div className="rating-ring" style={{ background: total ? 'conic-gradient(' + segments.join(',') + ')' : undefined }}>
          <div><strong>{formatCount(total)}</strong>cảm nhận</div>
        </div>
        <ul>{slices.map(s => <li key={s.label}>
          <i style={{ background: s.color }}/>{s.label}
          <strong>{formatCount(s.count)}</strong>
          <span>{total ? Math.round(s.count / total * 100) + '%' : '—'}</span>
        </li>)}</ul>
      </div>
    </section>
    <section className="panel">
      <h2>Điều người chơi thích nhất</h2>
      <BarList items={favorites}/>
    </section>
  </>
}

export function WebCharts({ data }: { data: Summary }) {
  return <div className="plot-grid">
    <DailyChart daily={data.daily ?? []}/>
    <StoryBars stories={data.stories}/>
    <FeedbackCharts rows={data.feedback ?? []}/>
  </div>
}
