import type { Book, StudioDoc } from '@shared/model'
import type { Published } from '@shared/project'

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message) }
}
export async function request<T>(path: string, body?: unknown, method = 'GET', token?: string): Promise<T> {
  const response = await fetch('/api/' + path, {
    method,
    ...(body !== undefined && {
      body: JSON.stringify(body),
    }),
    headers: { ...(token && { Authorization: 'Bearer ' + token }), ...(body !== undefined && { 'Content-Type': 'application/json' }) },
    signal: AbortSignal.timeout(8000),
    keepalive: method === 'PUT',
  })
  const result = await response.json()
  if (!response.ok) throw new ApiError(response.status, result.error)
  return result
}

export const standalone = process.env.NEXT_PUBLIC_STANDALONE === '1'
const bundledBook = () => import('@shared/story').then(({ story }) => story)
let original: Promise<Book> | undefined

// This built-in story is immutable. Published projects are always rechecked by ID.
export function getStory() {
  original ??= (standalone ? bundledBook() : request<Book>('story').catch(bundledBook))
    .catch(error => { original = undefined; throw error })
  return original
}
export const listPublished = () => standalone ? Promise.resolve([]) : request<Published[]>('published')
export const getPublished = (id: string) => request<StudioDoc>('published/' + encodeURIComponent(id))
export const report = (reason: string, story?: string) => request<void>('reports', { reason, story }, 'POST')
