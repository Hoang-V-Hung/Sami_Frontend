import { listingPath } from '../loadWorkspace'
import { useStaff } from '@/context/StaffContext'
import { Topics } from './Topics'
import { useState } from 'react'
import { Heading } from '../Controls'
import { states, normalize } from '../model'
import { Row, CreateButton, type ViewProps } from './ProjectRow'

export function Listing({
  office: {
    user: { role },
    projects,
  },
  onCreate,
  selected,
}: ViewProps & { selected: string }) {
  const [search, setSearch] = useState('')
  const { navigate } = useStaff()
  const query = normalize(search)
  const matches = projects.filter(
    (p) => (!selected || p.status === selected) && normalize(p.title + ' ' + p.summary).includes(query),
  )
  const titles = { editor: 'Biên tập kịch bản', reviewer: 'Thẩm định kịch bản', admin: 'Quản lý nội dung' }
  return (
    <>
      <Heading title={titles[role]} subtitle="Mở kịch bản để đọc từng cảnh và xem lịch sử duyệt.">
        <CreateButton role={role} onCreate={onCreate} />
      </Heading>
      {role !== 'reviewer' && <Topics/>}
      <section className="panel">
        <div className="project-filters">
          <div className="form-row">
            <label htmlFor="keyword">Tìm kịch bản</label>
            <input
              type="search"
              id="keyword"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Tên hoặc mô tả bối cảnh"
            />
          </div>
          <div className="form-row">
            <label htmlFor="status">Trạng thái</label>
            <select id="status" value={selected} onChange={(event) => navigate(listingPath(event.target.value))}>
              <option value="">Tất cả trạng thái</option>
              {Object.entries(states).filter(([key]) => role !== 'reviewer' || key !== 'draft').map(([key, value]) => (
                <option key={key} value={key}>
                  {value}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="list-group" id="projects">
          {matches.map((item) => (
            <Row item={item} key={item.id} />
          ))}
          {!matches.length && <p className="empty">Không có kịch bản phù hợp.</p>}
        </div>
      </section>
    </>
  )
}
