import { useState, type ReactNode } from 'react'
import { normalize } from '../model'
import { Button } from '../Controls'

type Row = { key: string; cells: ReactNode[]; search: string; category: string; group?: string }
type Props = { title: string; columns: string[]; rows: Row[]; filter: string; groupFilter?: string }
const pageSize = 12

export function Records({ title, columns, rows, filter, groupFilter }: Props) {
  const [query, setQuery] = useState('')
  const [group, selectGroup] = useState('')
  const [category, select] = useState('')
  const [page, go] = useState(1)
  const keyword = normalize(query)
  const groups = groupFilter ? Array.from(new Set(rows.map(row => row.group).filter(Boolean))) : []
  const options = Array.from(new Set(rows.map(row => row.category).filter(Boolean)))
  const selected = options.includes(category) ? category : ''
  const matches = rows.filter(row => (!group || row.group === group) && (!selected || row.category === selected) &&
    normalize(row.search).includes(keyword))
  const pages = Math.max(1, Math.ceil(matches.length / pageSize))
  const current = Math.min(page, pages)
  return <section aria-label={title}>
    <div className="project-filters">
      <div className="form-row">
        <input type="search" value={query} onChange={e => { setQuery(e.target.value); go(1) }}
          placeholder={'Tìm trong ' + title.toLowerCase()} aria-label={'Tìm trong ' + title.toLowerCase()} />
      </div>
      {groupFilter && <div className="form-row">
        <select aria-label={groupFilter} value={group} onChange={e => { selectGroup(e.target.value); go(1) }}>
          <option value="">Tất cả {groupFilter.toLowerCase()}</option>
          {groups.map(option => <option key={option}>{option}</option>)}
        </select>
      </div>}
      <div className="form-row">
        <select aria-label={filter} value={selected} onChange={e => { select(e.target.value); go(1) }}>
          <option value="">Tất cả {filter.toLowerCase()}</option>
          {options.map(option => <option key={option}>{option}</option>)}
        </select>
      </div>
    </div>
    <div className="panel record-panel">
      <table className="record-table" aria-label={title}>
        <thead><tr>{columns.map(c => <th key={c} scope="col">{c}</th>)}</tr></thead>
        <tbody>{matches.slice((current - 1) * pageSize, current * pageSize).map(row =>
          <tr key={row.key}>{row.cells.map((cell, i) =>
            <td key={columns[i]} data-label={columns[i]}>{cell}</td>)}</tr>)}
        </tbody>
      </table>
      {!matches.length && <p className="empty">{rows.length ? 'Không có kết quả phù hợp.' : 'Chưa có dữ liệu.'}</p>}
    </div>
    <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
      <p role="status" className="meta">{matches.length} kết quả{pages > 1 && ' · Trang ' + current + ' / ' + pages}</p>
      {pages > 1 && <div className="flex gap-2">
        <Button action="previous" kind="secondary" disabled={current === 1} onClick={() => go(current - 1)}>Trước</Button>
        <Button action="next" kind="secondary" disabled={current === pages} onClick={() => go(current + 1)}>Sau</Button>
      </div>}
    </div>
  </section>
}
