import { example } from '@shared/example.js'
import { valid } from '@shared/schema.js'
import { projectError } from './project.js'
import { staffHeaders } from '@/lib/staff'

const key = '12giay.studio.v1'
const endpoint = '/api/studio'

function readCache() {
  try {
    const entry = JSON.parse(localStorage.getItem(key))
    if (valid(entry?.doc)) return entry
  } catch {
    // Private browsing may disable local storage.
  }
  return null
}

function cache(doc, pending) {
  try {
    localStorage.setItem(key, JSON.stringify({ doc, pending }))
    return true
  } catch {
    return false
  }
}

export async function loadDraft(signal) {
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
    if (error.status === 401 || error.status === 403) throw error
    return { doc: cached?.doc ?? example(), status: cached ? 'local' : 'offline' }
  }
}

async function saveSandbox(doc) {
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
export function createSaver(onStatus, project) {
  let next, active, timeout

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
          onStatus('error', projectError(error), error.status)
          return false
        }
        if (next) continue
        onStatus(cache(doc, true) ? 'local' : 'error', error.name === 'Error' ? error.message : null)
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

  function enqueue(doc) {
    next = structuredClone(doc)
    if (!project) cache(next, true)
    onStatus('saving')
    clearTimeout(timeout)
    timeout = setTimeout(flush, 350)
  }

  return { enqueue, flush }
}
