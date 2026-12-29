import { useState } from 'react'
import { formatCount, shortCount } from '../data'

export interface Day { date: string; total: number }

function shortDate(date: string) {
  return date.slice(-2) + '/' + date.slice(5, 7)
}

export function DailyChart({ daily }: { daily: Day[] }) {
  const [range, choose] = useState(7)
  const days = daily.slice(-range)
  const total = days.reduce((sum, day) => sum + day.total, 0)
  const max = Math.max(1, ...days.map(day => day.total))
  const step = Math.max(1, Math.ceil(max / 4))
  const divisions = Math.ceil(max / step)
  const ceiling = step * divisions
  return <section className="panel">
    <div className="plot-head">
      <h2>Hoàn thành theo ngày</h2>
      <div className="plot-switch" role="group" aria-label="Khoảng thời gian">
        {[7, 30].map(n => <button type="button" key={n} aria-pressed={range === n} onClick={() => choose(n)}>{n} ngày</button>)}
      </div>
    </div>
    <p className="meta"><strong className="plot-total">{formatCount(total)}</strong> lượt trong {range} ngày qua</p>
    {!!days.length && <div className={'daily-plot' + (range === 30 ? ' dense' : '')}>
      {Array.from({ length: divisions + 1 }, (_, i) =>
        <div key={i} className="plot-tick" style={{ bottom: i / divisions * 100 + '%' }} aria-hidden="true">
          <span>{shortCount(i * step)}</span>
        </div>)}
      {days.map(({ date, total: count }, index) => {
        const label = shortDate(date)
        const text = label + ' · ' + formatCount(count) + ' lượt'
        return <button type="button" className="day-column" key={date} aria-label={text}>
          <span className="day-fill" style={{ height: count / ceiling * 100 + '%' }}>
            {range === 7 && <span>{shortCount(count)}</span>}
          </span>
          {(range === 7 || [0, 6, 12, 18, 24, 29].includes(index)) && <span className="day-label">{label}</span>}
          <span className="day-tip" aria-hidden="true">{text}</span>
        </button>
      })}
    </div>}
  </section>
}
