import { WorkspaceLink } from '@/components/workspace/WorkspaceLink'
import { defaultTopic, topicName } from '@shared/topics'
import { Badge, Button } from '../Controls'
import { Icon } from '@game/ui/Icon'
import { formatDate, type Office, type Role, type ProjectRow } from '../model'

export function Row({ item }: { item: ProjectRow }) {
  const color = item.status === 'changes' ? 'pink' : item.status === 'published' ? 'green' : 'blue'
  return (
    <WorkspaceLink href={'/admin?project=' + encodeURIComponent(item.id)} className="list-item project-row">
      <span className={'topic-icon ' + color}>
        <Icon name="file" />
      </span>
      <div className="body">
        <h3>{item.title}</h3>
        <p>
          {item.topicTitle ?? topicName(item.topic ?? defaultTopic)} · {item.sceneCount} cảnh · {formatDate(item.updatedAt)}
        </p>
      </div>
      <Badge status={item.status} />
    </WorkspaceLink>
  )
}

export type ViewProps = { office: Office; onCreate: () => void }
export function CreateButton({ role, onCreate }: { role: Role; onCreate: () => void }) {
  return role === 'reviewer' ? null : (
    <Button action="new" icon="edit" onClick={onCreate}>
      {role === 'editor' ? 'Tạo kịch bản mới' : 'Tạo kịch bản'}
    </Button>
  )
}
