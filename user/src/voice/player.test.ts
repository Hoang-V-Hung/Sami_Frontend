import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { voicePreview } from '@shared/catalog'
import { story } from '@shared/story'

const opening = story.chaptersByRole.minh[0].lines[0].text
const sources: string[] = []
const instances: { duration: number; onplaying: () => void; onended: () => void }[] = []
const fetchSpeech = vi.fn()
let player: typeof import('./player')

beforeEach(async () => {
  vi.stubGlobal('window', { addEventListener: vi.fn() })
  vi.stubGlobal('document', { addEventListener: vi.fn() })
  vi.stubGlobal('localStorage', { getItem: () => null })
  vi.stubGlobal('fetch', fetchSpeech)
  vi.stubGlobal(
    'Audio',
    class {
      duration = 0
      onplaying = vi.fn()
      onended = vi.fn()
      constructor(source: string) {
        sources.push(source)
        instances.push(this)
      }
      async play() {
        queueMicrotask(() => this.onended?.())
      }
      pause() {}
    },
  )
  player = await import('./player')
})

afterEach(() => {
  player.stopLine()
  vi.useRealTimers()
  sources.length = 0
  instances.length = 0
  fetchSpeech.mockReset()
  vi.unstubAllGlobals()
  vi.resetModules()
})

const wav = () => new Response(new Uint8Array([1, 2, 3]), { headers: { 'Content-Type': 'audio/wav' } })

it('waits for the selected narrator and plays only a generated WAV', async () => {
  player.setVoiceSession(() => ({ Authorization: 'Bearer private' }))
  fetchSpeech.mockResolvedValueOnce(new Response(null, { status: 202 })).mockResolvedValueOnce(wav())
  const casting = { '-1': { profile: 'bacnu', rate: 1.15 } }
  expect(await player.playLine(-1, opening, { source: 'story', casting })).toBe(true)
  expect(sources).toEqual([expect.stringMatching(/^blob:/)])
  expect(fetchSpeech).toHaveBeenCalledTimes(2)
  for (const [url, options] of fetchSpeech.mock.calls) {
    expect(url).toBe('/api/speech')
    expect(options.headers).not.toHaveProperty('Authorization')
    expect(JSON.parse(options.body)).toEqual({ source: 'story', profile: 'bacnu', text: opening })
  }
})

it('previews and dialogue use the selected profile without staff credentials', async () => {
  player.setVoiceSession(() => ({ Authorization: 'Bearer private' }))
  fetchSpeech.mockImplementation(async () => wav())
  expect(await player.playSample('teacher', 1)).toBe(true)
  expect(await player.playLine(0, story.chaptersByRole.minh[0].lines[1].text, { source: 'dialogue' })).toBe(
    true,
  )
  const requests = fetchSpeech.mock.calls.map(([, options]) => {
    expect(options.headers).not.toHaveProperty('Authorization')
    return JSON.parse(options.body)
  })
  expect(requests[0]).toEqual({ source: 'preview', text: voicePreview, profile: 'teacher' })
  expect(requests[1]).toEqual({
    source: 'dialogue',
    text: story.chaptersByRole.minh[0].lines[1].text,
    profile: 'bacnam',
  })
})

it('sends staff credentials only for private projects', async () => {
  player.setVoiceSession(() => ({ Authorization: 'Bearer private' }))
  fetchSpeech.mockImplementation(async () => wav())
  for (const published of [true, false]) {
    await player.playLine(-1, opening, { projectId: 'demo', published })
    const options = fetchSpeech.mock.calls.at(-1)![1]
    expect(options.headers.Authorization).toBe(published ? undefined : 'Bearer private')
    expect(JSON.parse(options.body)).toEqual({ project: 'demo', text: opening, profile: 'narrator' })
  }
})

it('reports unavailable speech without falling back to a stored clip', async () => {
  const onError = vi.fn()
  fetchSpeech.mockResolvedValueOnce(Response.json({ error: 'VieNeu chưa bật' }, { status: 503 }))
  expect(await player.playLine(-1, opening, { source: 'story', onError })).toBe(false)
  expect(onError).toHaveBeenCalledWith('VieNeu chưa bật', 503)
  expect(sources).toEqual([])
})

it('reports a failed connection and allows the same line to be replayed', async () => {
  const onError = vi.fn()
  fetchSpeech.mockRejectedValueOnce(new TypeError('Failed to fetch')).mockResolvedValueOnce(wav())
  const options = { source: 'story', onError } as const
  expect(await player.playLine(-1, opening, options)).toBe(false)
  expect(onError).toHaveBeenCalledWith(expect.any(String), 'connection')
  expect(await player.playLine(-1, opening, options)).toBe(true)
  expect(onError).toHaveBeenCalledTimes(1)
})

it.each([true, false])('reports a stalled connection once (caption %s)', async withCaption => {
  vi.useFakeTimers()
  const onError = vi.fn()
  const caption = withCaption ? {} as HTMLElement : null
  fetchSpeech.mockImplementation((_url, { signal }) => new Promise((_, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason), { once: true })
  }))
  const result = player.playLine(-1, opening, { source: 'story', caption, onError })
  await vi.advanceTimersByTimeAsync(withCaption ? 8000 : 15000)
  expect(await result).toBe(false)
  expect(onError).toHaveBeenCalledExactlyOnceWith(expect.any(String), 'connection')
})

it('discards late audio after a scene change', async () => {
  fetchSpeech.mockResolvedValueOnce(wav())
  const onError = vi.fn()
  const result = player.playLine(-1, opening, { source: 'story', onError })
  player.stopLine()
  expect(await result).toBe(false)
  expect(onError).not.toHaveBeenCalled()
  expect(sources).toEqual([])
})

it.each(['0', '0.3', '1'])('adjusts timing only before word two appears (opacity %s)', async (opacity) => {
  const onReady = vi.fn()
  const caption = {
    classList: { add: vi.fn() },
    querySelectorAll: () => Array.from({ length: 5 }, () => ({})),
    style: { setProperty: vi.fn() },
  }
  vi.stubGlobal('getComputedStyle', () => ({ opacity }))
  vi.spyOn(Audio.prototype, 'play').mockResolvedValue(undefined)
  fetchSpeech.mockResolvedValueOnce(wav())
  const casting = { '-1': { profile: 'narrator', rate: 1.15 } }
  const done = player.playLine(-1, opening, {
    source: 'story',
    casting,
    caption: caption as unknown as HTMLElement,
    onReady,
  })
  await vi.waitFor(() => expect(instances).toHaveLength(1))
  const audio = instances[0]
  expect(onReady).not.toHaveBeenCalled()
  expect(caption.classList.add).not.toHaveBeenCalled()
  audio.duration = 2.3
  audio.onplaying()
  if (opacity === '0') expect(caption.style.setProperty).toHaveBeenCalledWith('--word-time', '400ms')
  else expect(caption.style.setProperty).not.toHaveBeenCalled()
  expect(onReady).toHaveBeenCalledTimes(1)
  audio.onended()
  expect(await done).toBe(true)
})

it('uses the prefetched WAV immediately for public lines and invalidates it when the cast changes', async () => {
  const options = { source: 'story' } as const
  fetchSpeech.mockImplementation(async () => wav())
  await player.prepareLine(-1, opening, options)
  expect(sources).toHaveLength(0)
  expect(await player.playLine(-1, opening, options)).toBe(true)
  expect(fetchSpeech).toHaveBeenCalledTimes(1)
  const casting = { '-1': { profile: 'bacnu', rate: 1 } }
  expect(await player.playLine(-1, opening, { ...options, casting })).toBe(true)
  expect(fetchSpeech).toHaveBeenCalledTimes(2)
})

it('stopping during prefetch never starts the old line', async () => {
  const options = { source: 'story' } as const
  fetchSpeech.mockResolvedValueOnce(wav())
  player.prepareLine(-1, opening, options)
  const playing = player.playLine(-1, opening, options)
  player.stopLine()
  expect(await playing).toBe(false)
  expect(sources).toHaveLength(0)
})

it('prepares a line once without playing it and rechecks access on playback', async () => {
  const options = { projectId: 'demo' }
  player.setVoiceSession(() => ({ Authorization: 'Bearer private' }))
  fetchSpeech.mockResolvedValueOnce(wav())
  const first = player.prepareLine(-1, opening, options)
  expect(player.prepareLine(-1, opening, options)).toBe(first)
  await first
  expect(fetchSpeech).toHaveBeenCalledTimes(1)
  expect(fetchSpeech.mock.calls[0][1].headers).toMatchObject({
    Authorization: 'Bearer private',
  })
  expect(sources).toHaveLength(0)
  fetchSpeech.mockResolvedValueOnce(new Response(null, { status: 403 }))
  expect(await player.playLine(-1, opening, options)).toBe(false)
  expect(fetchSpeech.mock.calls[1][1].headers).toMatchObject({
    Authorization: 'Bearer private',
    Prefer: 'validate-only',
  })
  expect(sources).toEqual([])
})

it('does not hide the text when audio is unavailable', async () => {
  const caption = { classList: { add: vi.fn() } }
  fetchSpeech.mockRejectedValueOnce(new Error('offline'))
  expect(
    await player.playLine(-1, opening, { source: 'story', caption: caption as unknown as HTMLElement }),
  ).toBe(false)
  expect(caption.classList.add).not.toHaveBeenCalled()
})

it('keeps text visible and ignores late audio if synthesis stalls', async () => {
  vi.useFakeTimers()
  const caption = { classList: { add: vi.fn() } }
  const onError = vi.fn()
  const delayed = Promise.withResolvers()
  fetchSpeech.mockReturnValueOnce(delayed.promise)
  const result = player.playLine(-1, opening, {
    source: 'story',
    caption: caption as unknown as HTMLElement,
    onError,
  })
  await vi.advanceTimersByTimeAsync(8000)
  expect(caption.classList.add).not.toHaveBeenCalled()
  expect(onError).toHaveBeenCalledTimes(1)
  delayed.resolve(wav())
  expect(await result).toBe(false)
  expect(sources).toEqual([])
})

it('revalidates a new project line before using the prefetched cloud audio', async () => {
  const options = { projectId: 'new-story', published: true }
  const text = 'Cùng nhau chăm sóc vườn hoa nhé.'
  fetchSpeech.mockResolvedValueOnce(new Response(new Uint8Array([1, 2, 3]), {
    headers: { 'Content-Type': 'audio/mpeg' },
  })).mockResolvedValueOnce(new Response(null, { status: 204 }))
  await player.prepareLine(2, text, options)
  expect(await player.playLine(2, text, options)).toBe(true)
  const [[url, synthesize], [, validate]] = fetchSpeech.mock.calls
  expect(url).toBe('/api/speech')
  expect(JSON.parse(synthesize.body)).toEqual({ project: 'new-story', profile: 'teacher', text })
  expect(validate.headers.Prefer).toBe('validate-only')
  expect(validate.headers.Authorization).toBeUndefined()
  expect(sources).toHaveLength(1)
})

it('uses the local Vietnamese device voice only when authorized and cancels it on scene change', async () => {
  const local = { lang: 'vi-VN', localService: true }
  const speak = vi.fn(utterance => utterance.onstart())
  const cancel = vi.fn()
  vi.stubGlobal('window', { speechSynthesis: {
    getVoices: () => [{ lang: 'en', localService: true }, { lang: 'vi-VN', localService: false }, local],
    speak, cancel,
  } })
  vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(public text: string) {} })
  const onReady = vi.fn()
  fetchSpeech.mockResolvedValueOnce(Response.json({ device: true }))
  const result = player.playLine(-1, opening, { projectId: 'new-story', onReady })
  await vi.waitFor(() => expect(onReady).toHaveBeenCalledWith('device'))
  expect(speak.mock.calls[0][0]).toMatchObject({ text: opening, lang: 'vi-VN', voice: local })
  player.stopLine()
  expect(await result).toBe(false)
  expect(cancel).toHaveBeenCalledTimes(1)
  fetchSpeech.mockResolvedValueOnce(new Response(null, { status: 403 }))
  expect(await player.playLine(-1, opening, { projectId: 'new-story' })).toBe(false)
  expect(speak).toHaveBeenCalledTimes(1)
})
