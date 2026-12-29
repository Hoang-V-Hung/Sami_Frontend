import { setVoiceSession } from '@/voice/player'
import { staffRequest, staffHeaders, signInAgain } from '@/lib/staff'
import { canAuthor, type Office } from '@/components/workspace/model'
import { newDocument } from '@shared/document'
import { loadDraft, type Initial } from './data/storage'
import { loadProject, projectError } from './data/project'
import { createEditor, type StudioRouter } from './core/context'
import { start } from './core/lifecycle'

export async function initStudio(root: HTMLElement, signal: AbortSignal, router: StudioRouter) {
  setVoiceSession(staffHeaders)
  const params = new URLSearchParams(location.search)
  const projectId = params.get('project')
  let initial: Initial
  try {
    const office = await staffRequest<Office>('')
    if (signal.aborted) return
    if (!canAuthor(office.user.role))
      throw new Error('Chỉ biên tập viên và quản trị viên được chỉnh sửa kịch bản.')
    if (projectId) initial = await loadProject(projectId, staffRequest, office)
    else if (params.get('new') === '1') initial = { doc: newDocument('Kịch bản mới'), status: 'new' }
    else initial = await loadDraft(signal)
  } catch (error) {
    if (error instanceof Error && 'status' in error && error.status === 401) {
      signInAgain()
      return
    }
    throw new Error(projectError(error))
  }
  if (!signal.aborted) start(createEditor(initial, root, signal, router))
}
