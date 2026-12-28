import { staffRequest } from '@/lib/staff'
import type { Office, Project, Page } from './model'

export type Workspace = { office: Office; project?: Project; page: Page; selected: string }
export const projectPath = (id: string) => '/projects/' + encodeURIComponent(id)
export function failure(e: unknown) {
  const status = e instanceof Error && 'status' in e ? Number(e.status) : 0
  return {
    status,
    message: status && e instanceof Error ? e.message : 'Không kết nối được với máy chủ. Vui lòng thử lại.',
  }
}
export async function loadWorkspace(): Promise<Workspace> {
  const params = new URLSearchParams(location.search)
  const id = params.get('project')
  const office = await staffRequest<Office>('')
  if (id && office.user.role === 'reviewer' && !office.projects.some((p) => p.id === id)) {
    history.replaceState(null, '', '?page=cms')
    return { office, page: 'cms', selected: '' }
  }
  const project = id ? await staffRequest<Project>(projectPath(id)) : undefined
  const requested = params.get('page')
  const page =
    project || requested === 'cms'
      ? 'cms'
      : requested === 'backlog'
        ? 'backlog'
        : requested === 'operations' && office.user.role === 'admin' ? 'operations'
        : requested === 'support' && office.user.role !== 'editor'
          ? 'support'
          : 'home'
  return { office, project, page, selected: params.get('status') || '' }
}
