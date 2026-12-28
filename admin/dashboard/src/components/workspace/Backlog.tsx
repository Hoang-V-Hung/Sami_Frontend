import { useState } from 'react'
import { Heading } from './Controls'
import { normalize } from './model'
import requirements from './requirements.json'

const entries = requirements.map((item) => ({ item, searchable: normalize(Object.values(item).join(' ')) }))
const phases = [...new Set(requirements.map((item) => item.phase).filter(Boolean))]
export default function Backlog() {
  const [search, setSearch] = useState('')
  const [phase, setPhase] = useState('')
  const query = normalize(search)
  const matches = entries.filter(
    ({ item, searchable }) => (!phase || item.phase === phase) && searchable.includes(query),
  )
  return (
    <>
      <Heading
        title="Danh sách chức năng"
        subtitle="Tra cứu yêu cầu nghiệp vụ theo nhóm, ưu tiên và giai đoạn."
      />
      <div id="backlog">
        <div className="panel">
          <div className="project-filters">
            <div className="form-row">
              <label htmlFor="search">Tìm chức năng, mã BR hoặc phân hệ</label>
              <input
                className="search"
                id="search"
                type="search"
                placeholder="Ví dụ: BR-034, riêng tư, nhập vai"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <div className="form-row">
              <label htmlFor="phases">Giai đoạn</label>
              <select id="phases" value={phase} onChange={(event) => setPhase(event.target.value)}>
                <option value="">Tất cả giai đoạn</option>
                {phases.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </div>
          </div>
          <p className="meta mb-3" id="count" role="status">
            {matches.length} / {entries.length} yêu cầu nguồn · Chọn một dòng để xem mô tả. Danh sách chưa
            phản ánh tiến độ triển khai.
          </p>
          <div className="table-wrap" role="region" tabIndex={0} aria-label="Danh sách yêu cầu">
            <table style={{ minWidth: '44rem' }}>
              <thead>
                <tr>
                  <th scope="col">Mã</th>
                  <th scope="col" style={{ width: '40%' }}>
                    Chức năng
                  </th>
                  <th scope="col">Actor</th>
                  <th scope="col">Ưu tiên</th>
                  <th scope="col">Giai đoạn</th>
                </tr>
              </thead>
              <tbody id="backlogBody">
                {matches.map(({ item }) => (
                  <tr
                    key={item.code}
                    className="cursor-pointer"
                    onClick={(event) => {
                      const details = event.currentTarget.querySelector('details')
                      if (
                        details &&
                        !details.contains(event.target as Node) &&
                        !window.getSelection()?.toString()
                      )
                        details.open = !details.open
                    }}
                  >
                    <td className="whitespace-nowrap">{item.code}</td>
                    <td>
                      <details>
                        <summary>
                          <strong>{item.name}</strong>
                          <span className="meta block">{item.group}</span>
                        </summary>
                        <p className="mt-2">{item.desc}</p>
                      </details>
                    </td>
                    <td>{item.actor}</td>
                    <td>{item.priority}</td>
                    <td>{item.phase}</td>
                  </tr>
                ))}
                {!matches.length && (
                  <tr>
                    <td colSpan={5}>Không có kết quả.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}
