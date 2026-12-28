import { useState } from 'react'
import { Badge, Button, Heading } from './Controls'
import { Icon, type IconName } from './Icon'
import {
  formatDate,
  normalize,
  roleIcon,
  states,
  type Office,
  type ProjectRow,
  type Role,
  type Status,
  type Report,
} from './model'

function Row({ item }: { item: ProjectRow }) {
  const color = item.status === 'changes' ? 'pink' : item.status === 'published' ? 'green' : 'blue'
  return (
    <a href={'/admin?project=' + encodeURIComponent(item.id)} className="list-item project-row">
      <span className={'topic-icon ' + color}>
        <Icon name="file" />
      </span>
      <div className="body">
        <h3>{item.title}</h3>
        <p>
          {item.sceneCount} cảnh · {formatDate(item.updatedAt)}
        </p>
      </div>
      <Badge status={item.status} />
    </a>
  )
}
function Stat({
  icon,
  name,
  count,
  caption,
  href,
}: {
  icon: IconName
  name: string
  count: number
  caption: string
  href: string
}) {
  return (
    <a className="stat" href={href}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-medium text-gray-500 dark:text-gray-400">{name}</h3>
        <span className={'topic-icon metric-' + icon}>
          <Icon name={icon} />
        </span>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <span className="number text-2xl font-bold text-gray-900 dark:text-white">{count}</span>
        <p className="caption">{caption}</p>
      </div>
    </a>
  )
}
type ViewProps = { office: Office; onCreate: () => void }
function CreateButton({ role, onCreate }: { role: Role; onCreate: () => void }) {
  return role === 'reviewer' ? null : (
    <Button action="new" icon="edit" onClick={onCreate}>
      Tạo kịch bản
    </Button>
  )
}
export function Dashboard({
  office: {
    user: { role },
    projects,
    reports,
  },
  onCreate,
}: ViewProps) {
  const titles = {
    editor: 'Không gian biên tập',
    reviewer: 'Kiểm duyệt chuyên môn',
    admin: 'Quản trị 12 Giây',
  }
  const subtitles = {
    editor: 'Soạn kịch bản, nối các cảnh và gửi bản hoàn chỉnh để kiểm duyệt.',
    reviewer: 'Đọc từng nhánh, ghi nhận xét và quyết định duyệt hoặc trả lại bản thảo.',
    admin: 'Quản lý kịch bản từ khi soạn thảo đến khi xuất bản.',
  }
  const priorities = {
    editor: ['changes', 'draft', 'review', 'approved', 'published'],
    reviewer: ['review', 'changes', 'approved', 'published', 'draft'],
    admin: ['approved', 'review', 'published', 'changes', 'draft'],
  }
  const sorted = [...projects].sort(
    (a, b) => priorities[role].indexOf(a.status) - priorities[role].indexOf(b.status),
  )
  const count = (status: Status) => projects.filter((p) => p.status === status).length
  const candidate = sorted[0]
  const focus = {
    editor: 'Kịch bản đang viết',
    reviewer: 'Kịch bản cần rà soát',
    admin: 'Nội dung và xuất bản',
  }
  return (
    <>
      <Heading title={titles[role]} subtitle={subtitles[role]}>
        <CreateButton role={role} onCreate={onCreate} />
      </Heading>
      <div className="stat-grid">
        <Stat
          icon="file"
          name="Kịch bản"
          count={projects.length}
          caption={count('draft') + ' bản nháp'}
          href="?page=cms"
        />
        <Stat
          icon="clock"
          name="Chờ kiểm duyệt"
          count={count('review')}
          caption={count('changes') + ' bản cần sửa'}
          href="?page=cms&status=review"
        />
        {role === 'admin' ? (
          <Stat
            icon="alert"
            name="Báo cáo an toàn"
            count={reports.filter((r) => !r.resolved).length}
            caption="Chưa xử lý"
            href="?page=support"
          />
        ) : (
          <Stat
            icon="shield"
            name="Đã duyệt"
            count={count('approved')}
            caption={count('published') + ' bản đã xuất bản'}
            href="?page=cms&status=approved"
          />
        )}
      </div>
      <div className="two-col">
        <section className="panel">
          <h2>{focus[role]}</h2>
          <div className="list-group">
            {sorted.slice(0, 3).map((item) => (
              <Row item={item} key={item.id} />
            ))}
            {!candidate && <p>Chưa có kịch bản.</p>}
          </div>
          <div className="actions">
            {candidate && (
              <a className="btn primary" href={'/admin?project=' + encodeURIComponent(candidate.id)}>
                <Icon name={roleIcon[role]} />
                Mở kịch bản
              </a>
            )}
            <a className="text-btn" href="?page=cms">
              Xem tất cả
            </a>
          </div>
        </section>
        <section className="panel resource">
          <span className="topic-icon">
            <Icon name="book" />
          </span>
          <h2>Phạm vi chức năng</h2>
          <p>Tra cứu 161 yêu cầu nghiệp vụ theo phân hệ, mức ưu tiên và giai đoạn triển khai.</p>
          <div className="actions">
            <a className="btn secondary" href="?page=backlog">
              <Icon name="file" />
              Tra cứu chức năng
            </a>
          </div>
        </section>
      </div>
    </>
  )
}

export function Listing({
  office: {
    user: { role },
    projects,
  },
  onCreate,
  selected,
}: ViewProps & { selected: string }) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState(Object.hasOwn(states, selected) ? selected : '')
  const query = normalize(search)
  const matches = projects.filter(
    (p) => (!status || p.status === status) && normalize(p.title + ' ' + p.summary).includes(query),
  )
  const titles = { editor: 'Biên tập kịch bản', reviewer: 'Thẩm định kịch bản', admin: 'Quản lý nội dung' }
  return (
    <>
      <Heading title={titles[role]} subtitle="Mở kịch bản để đọc từng cảnh và xem lịch sử duyệt.">
        <CreateButton role={role} onCreate={onCreate} />
      </Heading>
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
            <select id="status" value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="">Tất cả trạng thái</option>
              {Object.entries(states).map(([key, value]) => (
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

export function Support({ reports, onResolve }: { reports: Report[]; onResolve: (id: string) => void }) {
  const sorted = [...reports].sort((a, b) => Number(a.resolved) - Number(b.resolved))
  return (
    <>
      <Heading
        title="Hỗ trợ và an toàn"
        subtitle="Báo cáo từ trò chơi chỉ ghi nhận lý do và thời gian gửi."
      />
      <section className="panel list-group">
        {sorted.map((r) => (
          <div className="list-item" key={r.id}>
            <span className={'topic-icon ' + (r.resolved ? 'green' : 'pink')}>
              <Icon name={r.resolved ? 'check' : 'alert'} />
            </span>
            <div className="body">
              <h3>{r.reason}</h3>
              <p>{formatDate(r.createdAt)}</p>
            </div>
            {r.resolved ? (
              <span className="chip">Đã xử lý</span>
            ) : (
              <Button
                action={'resolve:' + encodeURIComponent(r.id)}
                kind="secondary"
                icon="check"
                onClick={() => onResolve(r.id)}
              >
                Đánh dấu đã xử lý
              </Button>
            )}
          </div>
        ))}
        {!reports.length && <p>Chưa có báo cáo.</p>}
      </section>
    </>
  )
}
