import { fetchSpeech, isSpeech, type SpeechRequest } from './transport'

// Cache only a few lines in RAM. A stored project always needs fresh authorization
// before playback, even if another serverless instance synthesized the next line.
const ready = new Map<string, Blob>()
const pending = new Map<string, Promise<void>>()

function key(request: SpeechRequest) {
  return request.document ? JSON.stringify([request.body, request.headers]) : request.body
}

export function prepare(request: SpeechRequest) {
  const id = key(request)
  if (ready.has(id)) return
  if (pending.has(id)) return pending.get(id)
  const task = fetchSpeech(request, AbortSignal.timeout(16000))
    .then(async response => {
      if (response.status !== 200 || !isSpeech(response)) {
        await response.body?.cancel()
        return
      }
      const blob = await response.blob()
      if (ready.size >= 4) ready.delete(ready.keys().next().value!)
      ready.set(id, blob)
    })
    .catch(() => {})
    .finally(() => pending.delete(id))
  pending.set(id, task)
  return task
}

export async function readBuffer(request: SpeechRequest, signal: AbortSignal) {
  const id = key(request)
  if (pending.has(id)) await pending.get(id)
  signal.throwIfAborted()
  const blob = ready.get(id)
  if (!blob || !request.document) return blob
  ready.delete(id)
  const result = await fetchSpeech(request, signal, true)
  signal.throwIfAborted()
  if (result.status === 204) return blob
  return result
}
