import { sessionToken } from './session'
import type { StudioDoc } from '@shared/model'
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
export const listPublished = () => request<Published[]>('published')
export const getPublished = (id: string) => request<StudioDoc>('published/' + encodeURIComponent(id), undefined, 'GET', sessionToken())
export const report = (reason: string, story?: string) => request<void>('reports', { reason, story }, 'POST')
