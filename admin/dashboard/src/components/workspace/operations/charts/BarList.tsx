import { formatCount } from '../data'

interface Bar {
  label: string
  value: number | string
  id?: string
}

export function BarList({ items, percent = false, color = 'var(--brand)' }: {
  items: Bar[]
  percent?: boolean
  color?: string
}) {
  const scale = percent ? 100 : Math.max(1, ...items.map(item => Number(item.value) || 0))
  return <ul className="stat-bars">
    {items.map(({ id, label, value }) => {
      const amount = typeof value === 'number' ? value : value.endsWith('%') ? parseFloat(value) : NaN
      return <li key={id ?? label}>
        <div><span>{label}</span><strong>{typeof value === 'number' ? formatCount(value) : value}</strong></div>
        <div className="bar-track" aria-hidden="true">
          {Number.isFinite(amount) && amount > 0 &&
            <span style={{ width: Math.min(100, amount * 100 / scale) + '%', background: color }}/>}
        </div>
      </li>
    })}
  </ul>
}
