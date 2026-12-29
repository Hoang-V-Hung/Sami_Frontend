import { afterEach, expect, it, vi } from 'vitest'
import { configuringVoice, fetchSpeech, speechNotice, speechStatus } from './transport'

const signal = new AbortController().signal
const request = { body: '{}', headers: { 'Content-Type': 'application/json' }, document: false }

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

it('explains disabled and unreachable speech without exposing API errors', async () => {
  const fetch = vi.fn().mockResolvedValueOnce(Response.json({ enabled: false })).mockRejectedValueOnce(new Error())
  vi.stubGlobal('fetch', fetch)
  expect((await speechStatus()).message).toBe(configuringVoice)
  expect((await speechStatus()).message).toBe(configuringVoice)
  for (const status of [404, 408, 429, 500, 502, 503, 504]) expect(speechNotice(status)).toBe(configuringVoice)
  expect(speechNotice('connection')).toBe(configuringVoice)
  expect(speechNotice('device')).toContain('Thiết bị')
  for (const status of [401, 403, 422, undefined]) expect(speechNotice(status)).toBeUndefined()
})

it('uses device speech for the standalone story without a network request', async () => {
  vi.stubEnv('NEXT_PUBLIC_STANDALONE', '1')
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)
  expect((await speechStatus()).device).toBe(true)
  expect(await (await fetchSpeech(request, signal)).json()).toEqual({ device: true })
  expect(fetch).not.toHaveBeenCalled()
})

it('never bypasses authorization for documents in standalone mode', async () => {
  vi.stubEnv('NEXT_PUBLIC_STANDALONE', '1')
  const fetch = vi.fn().mockResolvedValueOnce(new Response(null, { status: 403 }))
  vi.stubGlobal('fetch', fetch)
  expect((await fetchSpeech({ ...request, document: true }, signal)).status).toBe(403)
  expect(fetch).toHaveBeenCalledExactlyOnceWith('/api/speech', expect.objectContaining({ method: 'POST' }))
})

it('reads the cloud cast and requests audio directly from the speech API', async () => {
  const voices = { narrator: 'Bích Ngọc' }
  const fetch = vi.fn()
    .mockResolvedValueOnce(Response.json({ enabled: true, mode: 'cloud', voices }))
    .mockResolvedValueOnce(new Response(null, { headers: { 'Content-Type': 'audio/mpeg' } }))
  vi.stubGlobal('fetch', fetch)
  expect((await speechStatus()).voices).toEqual(voices)
  expect((await fetchSpeech(request, signal)).headers.get('content-type')).toBe('audio/mpeg')
  expect(fetch.mock.calls.map(([url]) => url)).toEqual(['/api/speech', '/api/speech'])
})
