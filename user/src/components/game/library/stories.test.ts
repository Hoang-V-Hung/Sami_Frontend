import { expect, it, vi } from 'vitest'
import { original, samples } from '@shared/stories'
import { filterStories, storyCards, openStory, storyGuide } from './stories'

const title = 'Chiếc ghế xanh'
const item = {
  id: 'new',
  title: 'Điều mình chưa nói',
  summary: 'Một lần Minh và An giận nhau.',
  topic: 'emotion' as const,
  cover: 2,
  sceneCount: 7,
}

it('keeps the original story playable with an empty database', () => {
  expect(storyCards([], false).map(card => card.title)).toEqual([title])
  const shelf = storyCards([], true)
  expect(shelf.filter(card => card.kind === 'sample')).toHaveLength(2)
  expect(filterStories(shelf, 'friendship', '').map(card => card.title)).toEqual([title])
})

it('filters Vietnamese without accents', () => {
  const shelf = storyCards([item], false)
  const result = filterStories(shelf, 'emotion', '  DIEU MINH ')
  expect(result).toHaveLength(1)
  expect(result[0]).toMatchObject({ id: 'new', kind: 'published', cover: 2, detail: '10–15 tuổi · 7 cảnh' })
  expect(filterStories(shelf, 'emotion', '')).toEqual(result)
  expect(filterStories(shelf, 'friendship', 'giận nhau')).toEqual([])
  expect(storyCards([item], false).map(card => card.kind)).toEqual(['book', 'published'])
})

it('supports older scripts and preserves distinct projects even when titles match', () => {
  const cards = storyCards([{ id: 'v1', title, summary: 'Bản một vai.' }, item], false)
  expect(cards.map(card => card.id)).toEqual(['blue-chair', 'v1', 'new'])
  expect(cards[1].topic).toBe('friendship')
  expect(cards[1].cover).toBe(0)
})

it('mở đúng truyện mẫu và hướng dẫn phụ huynh theo cùng mã, không gọi API', async () => {
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)
  try {
    const cards = storyCards([], true)
    for (const sample of samples) {
      const card = cards.find(c => c.id === sample.id)!
      expect(card).toMatchObject({ title: sample.title, revision: sample.revision, kind: 'sample' })
      const script = await openStory(card)
      expect(script.book?.chapters).toHaveLength(card.chapterCount!)
      expect(script.book?.bookGuide).toEqual(await storyGuide(card))
    }
    expect(fetch).not.toHaveBeenCalled()
  } finally { vi.unstubAllGlobals() }
})

it('ưu tiên bản đã phát hành khi trùng tên mẫu nhiều chương', () => {
  const cards = storyCards([{ ...samples[0], id: 'released' }], true)
  expect(cards.filter(c => c.title === samples[0].title).map(c => c.id)).toEqual(['released'])
  expect(cards[0]).toMatchObject({ id: original.id, minutes: original.minutes, revision: original.revision })
})

it('dùng chung một lượt tải truyện gốc và mở bản nội bộ khi API mất kết nối', async () => {
  const fetch = vi.fn().mockRejectedValue(new Error('offline'))
  vi.stubGlobal('fetch', fetch)
  try {
    const card = storyCards([], false)[0]
    const [script, guide] = await Promise.all([openStory(card), storyGuide(card)])
    expect(script.book?.bookTitle).toBe(original.title)
    expect(script.book?.bookGuide).toEqual(guide)
    expect(fetch).toHaveBeenCalledTimes(process.env.NEXT_PUBLIC_STANDALONE === '1' ? 0 : 1)
  } finally { vi.unstubAllGlobals() }
})
