import { setVoiceSession } from '@/voice/player'
import { staffRequest, staffHeaders, signInAgain } from '@/lib/staff'
import type { Office } from '@/components/workspace/model'
import { loadDraft, type Initial } from './data/storage'
import { loadProject, projectError } from './data/project'
import { createEditor } from './core/context'
import { start } from './core/lifecycle'

export async function initStudio(root: HTMLElement, signal: AbortSignal) {
  setVoiceSession(staffHeaders)
  const projectId = new URLSearchParams(location.search).get('project')
  let initial: Initial
  try {
    if (!projectId) {
      const { user } = await staffRequest<Office>('')
      if (user.role === 'reviewer')
        throw new Error('Chỉ biên tập viên và quản trị viên được chỉnh sửa kịch bản.')
    }
    initial = projectId === null ? await loadDraft(signal) : await loadProject(projectId, staffRequest)
  } catch (error) {
    if (error instanceof Error && 'status' in error && error.status === 401) {
      signInAgain()
      return
    }
    throw new Error(projectError(error))
  }
  if (!signal.aborted) start(createEditor(initial, root, signal))
}
