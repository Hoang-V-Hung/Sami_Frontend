import { ApiError, request } from './game'
import { sessionToken } from './session'
import type { Survey } from '@shared/survey'

export interface Completion {
  id: string
  story: string
  revision: number
}

export function saveCompletion({ id, story, revision }: Completion, survey?: Survey) {
  return request<{ ok: true }>('completions/' + id, { story, revision, survey }, 'PUT',
    survey?.contact ? sessionToken() : undefined)
}

export async function countCompletion(run: Completion) {
  try {
    await saveCompletion(run)
  } catch (error) {
    if (error instanceof ApiError && error.status < 500) return
    // A retry and a later survey use the same ID. Neither should interrupt play.
    await new Promise(resolve => setTimeout(resolve, 1500))
    await saveCompletion(run).catch(() => undefined)
  }
}
