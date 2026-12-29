import { WorkspaceLink } from '@/components/workspace/WorkspaceLink'
import { Heading } from '../Controls'
import { Icon, type IconName } from '@game/ui/Icon'
import { roleIcon, type Status } from '../model'
import { Row, CreateButton, type ViewProps } from './ProjectRow'
import { CompletionStats } from '../operations/CompletionStats'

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
    <WorkspaceLink className="stat" href={href}>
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
    </WorkspaceLink>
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
    editor: 'Kịch bản gần đây',
    reviewer: 'Kịch bản cần rà soát',
    admin: 'Nội dung và xuất bản',
  }
  return (
    <>
      <Heading title={titles[role]} subtitle={subtitles[role]}>
        <CreateButton role={role} onCreate={onCreate} />
      </Heading>
      <div className={role === 'admin' ? 'stat-grid admin-stats' : 'stat-grid'}>
        {role === 'admin' && <CompletionStats compact/>}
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
              <WorkspaceLink className="btn primary" href={'/admin?project=' + encodeURIComponent(candidate.id)}>
                <Icon name={roleIcon[role]} />
                Mở kịch bản
              </WorkspaceLink>
            )}
            <WorkspaceLink className="text-btn" href="?page=cms">
              Xem tất cả
            </WorkspaceLink>
          </div>
        </section>
        <section className="panel resource">
          <span className="topic-icon">
            <Icon name="book" />
          </span>
          <h2>Phạm vi chức năng</h2>
          <p>Tra cứu 161 yêu cầu nghiệp vụ theo phân hệ, mức ưu tiên và giai đoạn triển khai.</p>
          <div className="actions">
            <WorkspaceLink className="btn secondary" href="?page=backlog">
              <Icon name="file" />
              Tra cứu chức năng
            </WorkspaceLink>
          </div>
        </section>
      </div>
    </>
  )
}
