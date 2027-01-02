import { listingPath } from '../loadWorkspace'
import { useStaff } from '@/context/StaffContext'
import { Topics } from './Topics'
import { useState } from 'react'
import { Heading } from '../Controls'
import { states, normalize, projectTopic } from '../model'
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
  const [topic, setTopic] = useState('')
  const topics = Array.from(new Set(projects.map(projectTopic)))
  const query = normalize(search)
  const matches = projects.filter(
    (p) => (!topic || topic === projectTopic(p)) && (!selected || p.status === selected) && normalize(p.title + ' ' + p.summary + ' v' + p.revision).includes(query),
  )
  const titles = { editor: 'Kho kịch bản', reviewer: 'Thẩm định kịch bản', admin: 'Quản lý phát hành' }
  return (
    <>
      <Heading title={titles[role]} subtitle="Mở kịch bản để đọc từng cảnh và xem lịch sử duyệt.">
        <CreateButton role={role} onCreate={onCreate} />
      </Heading>
      <section className="project-library">
        <div className="project-filters">
          <div className="form-row">
            <label htmlFor="keyword">Tìm kịch bản hoặc phiên bản</label>
            <input
              type="search"
              id="keyword"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Tên hoặc mô tả bối cảnh"
            />
          </div>
          <div className="form-row">
            <label htmlFor="topic-filter">Chủ đề</label>
            <select id="topic-filter" value={topic} onChange={event => setTopic(event.target.value)}>
              <option value="">Tất cả chủ đề</option>
              {topics.map(name => <option key={name}>{name}</option>)}
            </select>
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
        <div className="panel" id="projects">
          <div className="project-row project-columns" aria-hidden="true">
            <span>Kịch bản</span><span>Chủ đề</span><span>Cảnh</span>
            <span>Phiên bản</span><span>Trạng thái</span><span>Cập nhật</span>
          </div>
          {matches.map((item) => (
            <Row item={item} key={item.id} />
          ))}
          {!matches.length && <p className="empty">Không có kịch bản phù hợp.</p>}
        </div>
        <p className="meta my-4" role="status">Hiển thị {matches.length} / {projects.length} kịch bản</p>
      </section>
      {role !== 'reviewer' && <Topics/>}
    </>
  )
}
