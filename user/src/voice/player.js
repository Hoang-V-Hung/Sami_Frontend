import { profiles, roles, speeds, voicePreview } from '@shared/catalog.js'

let sessionHeaders = () => ({})
export function setVoiceSession(getHeaders) {
  sessionHeaders = getHeaders
}

const storageKey = '12giay-voices-v1'
let inMemory
export function preferences() {
  let saved = inMemory
  try {
    saved = JSON.parse(localStorage.getItem(storageKey)) || saved
  } catch {
    /* Private browsing */
  }
  return Object.fromEntries(
    roles.map(({ who, defaultId }) => {
      const preset = saved?.[who]
      return [
        who,
        {
          profile: profiles.some((p) => p.id === preset?.profile) ? preset.profile : defaultId,
          rate: speeds.includes(preset?.rate) ? preset.rate : 1,
        },
      ]
    }),
  )
}
export function savePreferences(mapping) {
  inMemory = mapping
  try {
    localStorage.setItem(storageKey, JSON.stringify(mapping))
    return true
  } catch {
    return false
  }
}

let current
export function stopLine() {
  current?.abort()
}
export function isPlaying() {
  return Boolean(current)
}

function play(audio, signal) {
  return new Promise((resolve) => {
    const finish = (ok) => {
      signal.removeEventListener('abort', cancel)
      audio.onended = audio.onerror = null
      audio.pause()
      resolve(ok)
    }
    const cancel = () => finish(false)
    signal.addEventListener('abort', cancel, { once: true })
    audio.onended = () => finish(true)
    audio.onerror = cancel
    audio.play().catch(cancel)
  })
}

export function playSample(profile, rate, onError) {
  return playLine(-1, voicePreview, { source: 'preview', casting: { '-1': { profile, rate } }, onError })
}

export async function playLine(who, text, { source, casting, projectId, published = false, onError, onReady } = {}) {
  stopLine()
  const settings = casting?.[who] ?? preferences()[who]
  if (!settings || !text?.trim()) return false
  const { profile, rate } = settings
  const controller = new AbortController()
  current = controller
  const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(150000)])
  const body = JSON.stringify(source ? { source, profile, text } : { profile, text, project: projectId })
  let url
  try {
    for (;;) {
      const response = await fetch('/api/speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(!source && !published ? sessionHeaders() : {}) },
        body,
        signal,
      })
      signal.throwIfAborted()
      if (response.status === 202) continue
      if (!response.ok) {
        const error = await response.json().catch(() => null)
        if (!signal.aborted) onError?.(error?.error || 'Chưa tạo được giọng VieNeu.', response.status)
        return false
      }
      if (!response.headers.get('content-type')?.startsWith('audio/wav')) throw new Error()
      const blob = await response.blob()
      signal.throwIfAborted()
      url = URL.createObjectURL(blob)
      const audio = new Audio(url)
      audio.playbackRate = rate
      audio.preservesPitch = true
      onReady?.()
      const ok = await play(audio, controller.signal)
      if (!ok && !controller.signal.aborted) onError?.('Không phát được âm thanh. Bấm Nghe lại để thử lại.')
      return ok
    }
  } catch {
    if (!controller.signal.aborted) onError?.('Chưa kết nối được giọng đọc VieNeu. Vui lòng thử lại.')
    return false
  } finally {
    if (url) URL.revokeObjectURL(url)
    if (current === controller) current = null
  }
}
window.addEventListener('pagehide', stopLine)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopLine()
})
