import { states, type Office, type Page } from './model'

export type Workspace = { office: Office; page: Page; selected: string; projectId?: string }
export const projectPath = (id: string) => '/projects/' + encodeURIComponent(id)
export const listingPath = (status = '') => '/admin?page=cms' + (status ? '&status=' + encodeURIComponent(status) : '')

export function failure(e: unknown) {
  const status = e instanceof Error && 'status' in e ? Number(e.status) : 0
  return {
    status,
    message: status && e instanceof Error ? e.message : 'Không kết nối được với máy chủ. Vui lòng thử lại.',
  }
}

export function workspaceRoute(office: Office, params: Pick<URLSearchParams, 'get'>): Workspace {
  const role = office.user.role
  const id = params.get('project')
  const requested = params.get('page')
  const status = params.get('status') ?? ''
  let page: Page = 'home'
  if (id || requested === 'cms') page = 'cms'
  else if (requested === 'backlog') page = 'backlog'
  else if (requested === 'operations' && role === 'admin') page = 'operations'
  else if (requested === 'support' && role !== 'editor') page = 'support'

  const selected = page === 'cms' && Object.hasOwn(states, status) && !(role === 'reviewer' && status === 'draft')
    ? status : ''
  const projectId = id && (role !== 'reviewer' || office.projects.some(p => p.id === id)) ? id : undefined
  return { office, page, selected, projectId }
}
