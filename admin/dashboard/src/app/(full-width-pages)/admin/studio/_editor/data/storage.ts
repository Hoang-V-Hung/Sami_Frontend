import { snapshot } from './artwork'
import type { StudioDoc } from '@shared/model'
import type { ProjectSession } from './project'
export type SaveStatus = 'new' | 'pending' | 'saved' | 'saving' | 'local' | 'offline' | 'error'
export interface Initial {
  doc: StudioDoc
  status: SaveStatus
  project?: ProjectSession
  recovery?: StudioDoc | null
  useServer?: () => void
}
type Notify = (next: SaveStatus, message?: string | null, status?: number) => void
import { bookDocument } from '@shared/story'
import { valid } from '@shared/schema'
import { projectError } from './project'
import { staffHeaders } from '@/lib/staff'

const key = '12giay.studio.blue-chair.v2'
const endpoint = '/api/studio'

function readCache(): { doc: StudioDoc; pending: boolean } | null {
  try {
    const entry = JSON.parse(localStorage.getItem(key) || 'null')
    if (valid(entry?.doc)) return entry
  } catch {
    // Private browsing may disable local storage.
  }
  return null
}

function cache(doc: StudioDoc, pending: boolean) {
  try {
    localStorage.setItem(key, JSON.stringify({ doc, pending }))
    return true
  } catch {
    return false
  }
}

export async function loadDraft(signal: AbortSignal): Promise<Initial> {
  const cached = readCache()
  try {
    const timeout = AbortSignal.timeout(5000)
    const response = await fetch(endpoint, {
      headers: staffHeaders(),
      cache: 'no-store',
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })
    if (response.status === 401 || response.status === 403) {
      throw Object.assign(new Error('Không thể truy cập Studio.'), { status: response.status })
    }
    if (!response.ok) throw Error()
    const doc = await response.json()
    signal?.throwIfAborted()
    if (!valid(doc)) throw Error()
    // Ask before replacing either version after an interrupted or offline edit.
    const recovery = cached?.pending && JSON.stringify(cached.doc) !== JSON.stringify(doc)
    if (!recovery) cache(doc, false)
    return {
      doc,
      status: 'saved',
      recovery: recovery ? cached.doc : null,
      useServer: () => cache(doc, false),
    }
  } catch (error) {
    if (error instanceof Error && 'status' in error && (error.status === 401 || error.status === 403))
      throw error
    return { doc: cached?.doc ?? bookDocument(), status: cached ? 'local' : 'offline' }
  }
}

async function saveSandbox(doc: StudioDoc) {
  const response = await fetch(endpoint, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...staffHeaders() },
    body: JSON.stringify(doc),
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) {
    const data = await response.json().catch(() => null)
    throw Error(data?.error || 'Không lưu được bản nháp.')
  }
}

// Serialize requests so a slow response can never replace a newer edit.
// Staff projects are never copied into local storage or the demo endpoint.
export function createSaver(onStatus: Notify, project?: ProjectSession) {
  let next: StudioDoc | null = null
  let active: Promise<boolean> | null = null
  let timeout: ReturnType<typeof setTimeout> | undefined

  async function send() {
    while (next) {
      const doc = next
      next = null
      try {
        if (project) await project.save(doc)
        else await saveSandbox(doc)
        if (!next) {
          if (!project) cache(doc, false)
          onStatus('saved')
        }
      } catch (error) {
        if (project) {
          // Leave edits in the editor for export or an explicit retry. Do not
          // retry queued snapshots on a failed permission or revision check.
          clearTimeout(timeout)
          next = null
          onStatus(
            'error',
            projectError(error),
            error instanceof Error && 'status' in error ? Number(error.status) : undefined,
          )
          return false
        }
        if (next) continue
        onStatus(
          cache(doc, true) ? 'local' : 'error',
          error instanceof Error && error.name === 'Error' ? error.message : null,
        )
        return false
      }
    }
    return true
  }

  function flush() {
    clearTimeout(timeout)
    if (!active)
      active = send().finally(() => {
        active = null
      })
    return active
  }

  function enqueue(doc: StudioDoc) {
    next = snapshot(doc)
    if (!project) cache(next, true)
    onStatus('saving')
    clearTimeout(timeout)
    timeout = setTimeout(flush, 350)
  }

  return { enqueue, flush }
}
