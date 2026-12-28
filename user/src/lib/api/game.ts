import type { Book, StudioDoc } from '@shared/model'

export interface Family {
  shared: boolean
  consent: boolean
  done: boolean
  invited: boolean
  notifications: boolean
  familyDone: boolean
  feedback: string
}
export interface Account {
  name: string
  role: 'child' | 'parent'
}
export interface Published {
  id: string
  title: string
  summary: string
}

async function request<T>(path: string, body?: unknown, method = 'GET'): Promise<T> {
  const response = await fetch('/api/' + path, {
    method,
    ...(body !== undefined && {
      body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json' },
    }),
    signal: AbortSignal.timeout(8000),
    keepalive: method === 'PUT',
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error)
  return result
}

export const getStory = () => request<Book>('story')
export const listPublished = () => request<Published[]>('published')
export const getPublished = (id: string) => request<StudioDoc>('published/' + encodeURIComponent(id))
export const report = (reason: string) => request<void>('reports', { reason }, 'POST')
export const loginDemo = (identity: string, password: string) =>
  request<Account>('login', { identity, password }, 'POST')

// Serialize edits to the one demo household. Never send in-game choices, dialogue.
let pending = Promise.resolve()
export async function loadFamily() {
  await pending
  return request<Family>('family')
}
export function syncFamily<T extends Partial<Family>>(
  { consent, shared, invited, done, notifications, familyDone, feedback }: T,
  onError: (error: unknown) => void,
) {
  const flags = { consent, shared, invited, done, notifications, familyDone, feedback }
  return (pending = pending.then(() => request<void>('family', flags, 'PUT')).catch(onError))
}
