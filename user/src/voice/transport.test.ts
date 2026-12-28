import { afterEach, expect, it, vi } from 'vitest'
import { fetchSpeech, speechStatus } from './transport'

const signal = new AbortController().signal
const request = { body: '{}', headers: { 'Content-Type': 'application/json' }, document: false }

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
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
