import { profiles } from '@shared/catalog'

// Keep text on the device. Network-backed browser voices may forward Studio drafts.
function vietnameseVoices(engine: SpeechSynthesis) {
  return engine.getVoices().filter(v => v.localService && /^vi(?:[-_]|$)/i.test(v.lang))
}

async function voices(engine: SpeechSynthesis, signal: AbortSignal) {
  const available = vietnameseVoices(engine)
  if (available.length || signal.aborted) return available
  await new Promise<void>(resolve => {
    const finish = () => {
      clearTimeout(timer)
      engine.removeEventListener('voiceschanged', finish)
      signal.removeEventListener('abort', finish)
      resolve()
    }
    const timer = setTimeout(finish, 800)
    engine.addEventListener('voiceschanged', finish)
    signal.addEventListener('abort', finish, { once: true })
  })
  return vietnameseVoices(engine)
}

export async function speakOnDevice(
  text: string, profile: string, rate: number, signal: AbortSignal, started: () => void,
) {
  const engine = window.speechSynthesis
  if (!engine || typeof SpeechSynthesisUtterance === 'undefined') return false
  const available = await voices(engine, signal)
  if (!available.length || signal.aborted) return false
  const index = Math.max(0, profiles.findIndex(p => p.id === profile))
  const line = new SpeechSynthesisUtterance(text)
  line.voice = available[index % available.length]
  line.lang = line.voice.lang
  line.rate = rate
  // Devices sometimes have just one Vietnamese voice.
  if (available.length === 1) line.pitch = [1, 1.06, 0.94, 1.12, 1.03, 1.08, 0.98, 0.96, 0.9, 0.92][index] ?? 1
  return new Promise<boolean>(resolve => {
    const finish = (ok: boolean) => {
      signal.removeEventListener('abort', cancel)
      line.onstart = line.onend = line.onerror = null
      resolve(ok)
    }
    const cancel = () => {
      finish(false)
      engine.cancel()
    }
    line.onstart = started
    line.onend = () => finish(true)
    line.onerror = () => finish(false)
    signal.addEventListener('abort', cancel, { once: true })
    try {
      engine.speak(line)
    } catch {
      finish(false)
    }
  })
}
