import { afterEach, expect, it, vi } from 'vitest'
import { countCompletion, saveCompletion } from './completions'

const run = { id: '90d1e464-1cfc-4637-bbbe-969bd54410d3', story: 'sample', revision: 4 }
const url = '/api/completions/' + run.id

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('reuses the completion ID and sends no account token for counts or anonymous comments', async () => {
  const fetch = vi.fn(async () => Response.json({ ok: true }))
  vi.stubGlobal('fetch', fetch)
  vi.stubGlobal('sessionStorage', { getItem: () => 'family-token' })
  await countCompletion(run)
  await saveCompletion(run, { comment: 'Mình thích câu chuyện này.' })
  const shared = { method: 'PUT', keepalive: true, headers: { 'Content-Type': 'application/json' } }
  expect(fetch).toHaveBeenNthCalledWith(1, url, expect.objectContaining({
    ...shared, body: JSON.stringify({ story: run.story, revision: 4 }),
  }))
  expect(fetch).toHaveBeenNthCalledWith(2, url, expect.objectContaining({
    ...shared, body: JSON.stringify({ story: run.story, revision: 4, survey: { comment: 'Mình thích câu chuyện này.' } }),
  }))
})

it('retries a lost count once with the same ID and leaves permanent errors alone', async () => {
  vi.useFakeTimers()
  const fetch = vi.fn()
    .mockRejectedValueOnce(new Error('network'))
    .mockResolvedValueOnce(Response.json({ ok: true }))
    .mockResolvedValueOnce(Response.json({ error: 'stale' }, { status: 409 }))
  vi.stubGlobal('fetch', fetch)
  const job = countCompletion(run)
  await vi.advanceTimersByTimeAsync(1500)
  await job
  expect(fetch.mock.calls.map(([path]) => path)).toEqual([url, url])
  await countCompletion(run)
  expect(fetch).toHaveBeenCalledTimes(3)
})
