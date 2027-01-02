import { scopes, scopeName } from '@shared/review'
import { WorkspaceLink } from '@/components/workspace/WorkspaceLink'
import { coverStyle } from '@game/library/cover'
import { Badge, Button } from '../Controls'
import { canAuthor, projectTopic, formatDate, type Office, type Role, type ProjectRow } from '../model'

export function Cover({ item }: { item: ProjectRow }) {
  return <div aria-hidden="true" className="project-cover" style={coverStyle(item)} />
}

export function Row({ item }: { item: ProjectRow }) {
  return (
    <WorkspaceLink href={'/admin?project=' + encodeURIComponent(item.id)} className="project-row">
      <strong>{item.title}
        {['review', 'approved', 'published'].includes(item.status) &&
          <small className="meta mt-1 block">{scopes.map(s =>
            scopeName[s] + (item.reviewed?.includes(s) ? ' ✓' : ' · chưa xác minh')).join('  /  ')}</small>}
      </strong>
      <span>{projectTopic(item)}</span>
      <span>{item.sceneCount} cảnh</span>
      <span>v{item.revision}</span>
      <Badge status={item.status} />
      <span>{formatDate(item.updatedAt)}</span>
    </WorkspaceLink>
  )
}

export type ViewProps = { office: Office; onCreate: () => void }
export function CreateButton({ role, onCreate }: { role: Role; onCreate: () => void }) {
  if (!canAuthor(role)) return null
  return (
    <Button action="new" icon="edit" onClick={onCreate}>
      Tạo kịch bản mới
    </Button>
  )
}
