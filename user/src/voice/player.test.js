import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { voicePreview } from '@shared/catalog.js'
import { story } from '@shared/story.js'

const opening = story.spokenLines[0][1]
const sources = []
const fetchSpeech = vi.fn()
let player

beforeEach(async () => {
  vi.stubGlobal('window', { addEventListener: vi.fn() })
  vi.stubGlobal('document', { addEventListener: vi.fn() })
  vi.stubGlobal('localStorage', { getItem: () => null })
  vi.stubGlobal('fetch', fetchSpeech)
  vi.stubGlobal('Audio', class {
    constructor(source) {
      sources.push(source)
    }
    async play() {
      queueMicrotask(() => this.onended?.())
    }
    pause() {}
  })
  player = await import('./player.js')
})

afterEach(() => {
  player.stopLine()
  sources.length = 0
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
  expect(await player.playLine(0, story.spokenLines[1][1], { source: 'dialogue' })).toBe(true)
  const requests = fetchSpeech.mock.calls.map(([, options]) => {
    expect(options.headers).not.toHaveProperty('Authorization')
    return JSON.parse(options.body)
  })
  expect(requests[0]).toEqual({ source: 'preview', text: voicePreview, profile: 'teacher' })
  expect(requests[1]).toEqual({ source: 'dialogue', text: story.spokenLines[1][1], profile: 'bacnam' })
})

it('sends staff credentials only for private projects', async () => {
  player.setVoiceSession(() => ({ Authorization: 'Bearer private' }))
  fetchSpeech.mockImplementation(async () => wav())
  for (const published of [true, false]) {
    await player.playLine(-1, opening, { projectId: 'demo', published })
    const options = fetchSpeech.mock.calls.at(-1)[1]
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

it('discards late audio after a scene change', async () => {
  fetchSpeech.mockResolvedValueOnce(wav())
  const result = player.playLine(-1, opening, { source: 'story' })
  player.stopLine()
  expect(await result).toBe(false)
  expect(sources).toEqual([])
})
