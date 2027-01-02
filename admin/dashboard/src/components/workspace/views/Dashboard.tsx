import { WorkspaceLink } from '@/components/workspace/WorkspaceLink'
import { Heading } from '../Controls'
import { Icon, type IconName } from '@game/ui/Icon'
import { states, type Status } from '../model'
import { operationsPath, sections } from '../operations/sections'
import { Cover, Row, CreateButton, type ViewProps } from './ProjectRow'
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
  const titles = { editor: 'Tổng quan biên tập', reviewer: 'Hàng đợi thẩm định', admin: 'Tổng quan quản trị' }
  const subtitles = {
    editor: 'Theo dõi bản thảo và phản hồi cần xử lý.',
    reviewer: 'Đọc từng nhánh, ghi nhận xét và quyết định duyệt hoặc trả lại bản thảo.',
    admin: 'Theo dõi phát hành, an toàn, tài khoản và vận hành.',
  }
  const recent = [...projects].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
  const queue = recent.filter(p => p.status === 'review').reverse()
  const unverified = projects.filter(p => p.status === 'published' && p.reviewed?.length !== 2).length
  const count = (status: Status) => projects.filter(p => p.status === status).length
  return (
    <>
      <Heading title={titles[role]} subtitle={subtitles[role]}>
        <CreateButton role={role} onCreate={onCreate} />
      </Heading>
      <div className="stat-grid overview-stats">
        {role === 'editor' &&
          <Stat icon="book" name="Kịch bản" count={projects.length} caption="Truyện hiện có" href="?page=cms" />}
        {role === 'admin' && <>
          <Stat icon="book" name="Đã xuất bản" count={count('published')} caption="Hiện có trên web" href="?page=cms&status=published" />
          <CompletionStats compact />
        </>}
        <Stat icon="clock" name="Chờ kiểm duyệt" count={queue.length} caption="Cần thẩm định" href="?page=cms&status=review" />
        {role === 'admin' ? (
          <Stat icon="chat" name="Báo cáo an toàn" count={reports.filter(r => !r.resolved).length}
            caption="Chưa xử lý" href="?page=support" />
        ) : <>
          <Stat icon="edit" name="Cần chỉnh sửa" count={count('changes')} caption="Nhận xét đang mở" href="?page=cms&status=changes" />
          <Stat icon="check" name="Đã xuất bản" count={count('published')} caption="Đang hiển thị" href="?page=cms&status=published" />
        </>}
      </div>
      {role === 'admin' && <>
        <section className="panel release-check">
          <span className="topic-icon"><Icon name="shield" /></span>
          <div>
            <h2>Kiểm tra trước khi phát hành</h2>
            {unverified ? <>
              <p>{unverified} kịch bản đang hiển thị chưa đủ hồ sơ tâm lý và pháp lý. Hãy kiểm tra cả các bản minh họa.</p>
              <WorkspaceLink className="btn primary" href="?page=cms&status=published">Kiểm tra bản đang hiển thị</WorkspaceLink>
            </> : <>
              <p>Kiểm tra đủ hai phiếu của cùng bản gửi trước khi đưa truyện lên web.</p>
              <WorkspaceLink className="btn primary" href="?page=cms&status=approved">Xem kịch bản đã duyệt</WorkspaceLink>
            </>}
          </div>
        </section>
        <div className="recent-grid">
          {([['employees', 'user', 'Quản lý tài khoản và phạm vi'], ['tickets', 'help', 'Xử lý yêu cầu về dữ liệu'],
            ['stats', 'controller', 'Theo dõi hoạt động trên web']] as const).map(([section, icon, caption]) =>
            <WorkspaceLink key={section} className="panel recent-item" href={operationsPath(section)}>
              <h2><span className="topic-icon"><Icon name={icon} /></span> {sections[section]}</h2>
              <p>{caption}</p><strong>› &nbsp; Mở</strong>
            </WorkspaceLink>)}
        </div>
      </>}
      {role === 'editor' && <>
        <section className="panel release-check">
          <span className="topic-icon"><Icon name="edit" /></span>
          <div>
            <h2>{count('changes') ? 'Có bản thảo cần chỉnh sửa' : 'Trước khi gửi kiểm duyệt'}</h2>
            <p>{count('changes') ? 'Xem nhận xét của kiểm duyệt viên và cập nhật các cảnh cần sửa.' :
              'Đọc lại lời thoại, chơi thử từng nhánh và kiểm tra hướng dẫn dành cho gia đình.'}</p>
          </div>
          <WorkspaceLink className="btn primary" href={count('changes') ? '?page=cms&status=changes' : '?page=cms'}>
            {count('changes') ? 'Xem bản cần sửa' : 'Mở kho kịch bản'}
          </WorkspaceLink>
        </section>
        <h2>Kịch bản gần đây</h2>
        <div className="recent-grid">
          {recent.slice(0, 3).map(item =>
            <WorkspaceLink key={item.id} className="panel recent-item" href={'?project=' + encodeURIComponent(item.id)}>
              <Cover item={item} />
              <h2>{item.title}</h2>
              <p>{states[item.status]} · {item.sceneCount} cảnh</p>
              <strong>› &nbsp; Mở chi tiết</strong>
            </WorkspaceLink>)}
        </div>
        {!recent.length && <p className="empty panel">Chưa có bản thảo. Chọn “Tạo kịch bản mới” để bắt đầu.</p>}
      </>}
      {role === 'reviewer' && <section className="panel">
        <h2>Kịch bản chờ thẩm định</h2>
        {queue.map(item => <Row key={item.id} item={item} />)}
        {!queue.length && <div className="empty">
          <span className="topic-icon"><Icon name="check" /></span>
          <h2>Chưa có hồ sơ chờ thẩm định</h2>
          <WorkspaceLink className="btn secondary" href="?page=cms">Xem mọi kịch bản</WorkspaceLink>
        </div>}
      </section>}
    </>
  )
}
