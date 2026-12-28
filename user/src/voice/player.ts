import type { Casting } from '@shared/model'
type Preferences = Record<string, Omit<Casting[string], 'label'>>
type SpeechError = (message: string, status?: number) => void
export type PlaybackOptions = {
  source?: 'story' | 'dialogue' | 'preview'
  casting?: Preferences
  projectId?: string
  published?: boolean
  onError?: SpeechError
  onReady?: () => void
  caption?: HTMLElement | null
}
import { profiles, roles, speeds, voicePreview } from '@shared/catalog'

let sessionHeaders: () => Record<string, string> = () => ({})
export function setVoiceSession(getHeaders: typeof sessionHeaders) {
  sessionHeaders = getHeaders
}

const storageKey = '12giay-voices-v1'
let inMemory: Preferences | undefined
export function preferences(): Casting {
  let saved = inMemory
  try {
    saved = JSON.parse(localStorage.getItem(storageKey) || 'null') || saved
  } catch {
    /* Private browsing */
  }
  return Object.fromEntries(
    roles.map(({ who, defaultId, label }) => {
      const preset = saved?.[who]
      return [
        who,
        {
          label,
          profile: preset && profiles.some((p) => p.id === preset?.profile) ? preset.profile : defaultId,
          rate: preset && speeds.includes(preset.rate) ? preset.rate : 1,
        },
      ]
    }),
  )
}
export function savePreferences(mapping: Preferences) {
  inMemory = mapping
  try {
    localStorage.setItem(storageKey, JSON.stringify(mapping))
    return true
  } catch {
    return false
  }
}

let current: AbortController | null
export function stopLine() {
  current?.abort()
  current = null
}
export function isPlaying() {
  return Boolean(current)
}

function play(audio: HTMLAudioElement, signal: AbortSignal, onReady: (seconds: number) => void) {
  return new Promise<boolean>((resolve) => {
    const finish = (ok: boolean) => {
      signal.removeEventListener('abort', cancel)
      audio.onplaying = audio.onended = audio.onerror = null
      audio.pause()
      resolve(ok)
    }
    const cancel = () => finish(false)
    signal.addEventListener('abort', cancel, { once: true })
    audio.onplaying = () => {
      audio.onplaying = null
      if (!signal.aborted) onReady?.(audio.duration / audio.playbackRate)
    }
    audio.onended = () => finish(true)
    audio.onerror = cancel
    audio.play().catch(cancel)
  })
}

export function playSample(profile: string, rate: number, onError?: SpeechError) {
  return playLine(-1, voicePreview, { source: 'preview', casting: { '-1': { profile, rate } }, onError })
}

function speechRequest(
  who: number,
  text: string,
  { source, casting, projectId, published }: PlaybackOptions,
) {
  const settings = casting?.[who] ?? preferences()[who]
  if (!settings || !text?.trim()) return null
  const { profile, rate } = settings
  const body = JSON.stringify(source ? { source, profile, text } : { profile, text, project: projectId })
  const headers = { 'Content-Type': 'application/json', ...(!source && !published ? sessionHeaders() : {}) }
  return { body, headers, rate }
}

// Only keep public, built-in lines in the browser. Studio and published
// projects must pass an access check again when the player changes scenes.
const preparing = new Map<string, Promise<void>>()
const ready = new Map<string, Blob>()
export function prepareLine(who: number, text: string, options: PlaybackOptions = {}) {
  const request = speechRequest(who, text, options)
  if (!request || document.hidden) return
  const { body, headers } = request
  const builtIn = options.source === 'story' || options.source === 'dialogue'
  if (ready.has(body)) return
  const key = builtIn ? body : JSON.stringify([body, headers])
  if (preparing.has(key)) return preparing.get(key)
  const task = fetch('/api/speech', {
    method: 'POST',
    body,
    headers: builtIn ? headers : { ...headers, Prefer: 'return=minimal' },
    signal: AbortSignal.timeout(10000),
  })
    .then(async (response) => {
      if (
        !builtIn ||
        response.status !== 200 ||
        !response.headers.get('content-type')?.startsWith('audio/wav')
      ) {
        await response.body?.cancel()
        return
      }
      const blob = await response.blob()
      if (ready.size >= 4) ready.delete(ready.keys().next().value!)
      ready.set(body, blob)
    })
    .catch(() => {})
    .finally(() => preparing.delete(key))
  preparing.set(key, task)
  return task
}

export async function playLine(who: number, text: string, options: PlaybackOptions = {}) {
  stopLine()
  const request = speechRequest(who, text, options)
  if (!request) return false
  const { body, headers, rate } = request
  const { onError, onReady, caption } = options
  const controller = new AbortController()
  current = controller
  const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(150000)])
  // Pause the first frame until the browser actually plays audio. Never block reading
  // indefinitely if the machine is busy, autoplay is blocked or the user stops speech.
  const reveal = () => caption?.classList.remove('awaiting-voice')
  caption?.classList.add('awaiting-voice')
  const fallback = caption
    ? setTimeout(() => {
        if (controller.signal.aborted || !caption.classList.contains('awaiting-voice')) return
        controller.abort()
        onError?.('Giọng đọc chưa sẵn sàng. Bấm Nghe lại để thử lại.')
      }, 8000)
    : undefined
  controller.signal.addEventListener('abort', reveal, { once: true })
  let url
  try {
    if (preparing.has(body)) await preparing.get(body)
    signal.throwIfAborted()
    let blob = ready.get(body)
    while (!blob) {
      const response = await fetch('/api/speech', { method: 'POST', headers, body, signal })
      signal.throwIfAborted()
      if (response.status === 202) continue
      if (!response.ok) {
        const error = await response.json().catch(() => null)
        if (!signal.aborted) onError?.(error?.error || 'Chưa tạo được giọng VieNeu.', response.status)
        return false
      }
      if (!response.headers.get('content-type')?.startsWith('audio/wav')) throw new Error()
      blob = await response.blob()
      signal.throwIfAborted()
    }
    url = URL.createObjectURL(blob)
    const audio = new Audio(url)
    audio.playbackRate = rate
    audio.preservesPitch = true
    const ok = await play(audio, controller.signal, (seconds) => {
      clearTimeout(fallback)
      if (caption?.classList.contains('awaiting-voice') && Number.isFinite(seconds)) {
        const count = caption.querySelectorAll('[data-word]').length
        if (count) caption.style.setProperty('--word-time', (seconds * 1000) / count + 'ms')
      }
      reveal()
      onReady?.()
    })
    if (!ok && !controller.signal.aborted) onError?.('Không phát được âm thanh. Bấm Nghe lại để thử lại.')
    return ok
  } catch {
    if (!controller.signal.aborted) onError?.('Chưa kết nối được giọng đọc VieNeu. Vui lòng thử lại.')
    return false
  } finally {
    clearTimeout(fallback)
    reveal()
    if (url) URL.revokeObjectURL(url)
    if (current === controller) current = null
  }
}
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', stopLine)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopLine()
  })
}
