import { afterEach, expect, it, vi } from 'vitest'
import { lessons } from '@shared/lessons'
import { bookDocument } from '@shared/story'
import { samples } from '@shared/stories'
import { coverStyle } from './cover'
import { filterStories, storyCards, openStory, storyGuide } from './stories'

const chair = { id: 'chiec-ghe-xanh', title: 'Chiếc ghế xanh', summary: 'Bản một vai.', sceneCount: 20 }
const item = {
  id: 'new',
  title: 'Điều mình chưa nói',
  summary: 'Một lần Minh và An giận nhau.',
  topic: 'emotion' as const,
  cover: 2,
  sceneCount: 7,
}

afterEach(() => { vi.unstubAllGlobals() })

it('chỉ hiển thị các dự án đã xuất bản theo đúng thứ tự API, kể cả khi thu hồi hết', () => {
  const published = [...samples.map(s => ({ ...s, id: 'published-' + s.id })), chair]
  const cards = storyCards(published)
  expect(cards.map(c => c.id)).toEqual(published.map(p => p.id))
  expect(cards.filter(c => c.title === chair.title)).toHaveLength(1)
  expect(cards[2]).toMatchObject({ topic: 'friendship', cover: 0, detail: '10–15 tuổi · 20 cảnh' })
  expect(storyCards([])).toEqual([])
})

it('phân biệt các dự án bằng mã dù trùng tên và giữ giới hạn độ tuổi', () => {
  const older = { ...chair, id: 'second', education: { ...lessons.friendship, minimumAge: 12, minutes: 8 } }
  expect(storyCards([chair, older], 12).map(c => c.id)).toEqual([chair.id, older.id])
  expect(storyCards([chair, older], 11).map(c => c.id)).toEqual([chair.id])
})

it('tìm tiếng Việt không dấu và lọc theo chủ đề', () => {
  const shelf = storyCards([chair, item])
  const result = filterStories(shelf, 'emotion', '  DIEU MINH ')
  expect(result).toHaveLength(1)
  expect(result[0]).toMatchObject({ id: 'new', cover: 2, detail: '10–15 tuổi · 7 cảnh' })
  expect(filterStories(shelf, 'emotion', '')).toEqual(result)
  expect(filterStories(shelf, 'friendship', 'giận nhau')).toEqual([])
})

it('mở truyện một vai, truyện nhiều chương và hướng dẫn theo mã xuất bản', async () => {
  const request = vi.fn()
  vi.stubGlobal('fetch', request)
  const sample = samples[0]
  const [single, multi] = storyCards([chair, { ...sample, id: 'released' }])
  const doc = bookDocument()
  const chapters = await sample.load()
  request.mockResolvedValueOnce(Response.json(doc))
    .mockResolvedValueOnce(Response.json(chapters))
    .mockResolvedValueOnce(Response.json(chapters))
  expect(await openStory(single)).toMatchObject({ doc, published: true, projectId: chair.id })
  const script = await openStory(multi)
  expect(script).toMatchObject({ published: true, projectId: 'released' })
  expect(script.book?.chapters).toHaveLength(sample.chapterCount)
  expect(await storyGuide(multi)).toEqual(chapters.guide)
  expect(request.mock.calls.map(([url]) => url)).toEqual([
    '/api/published/chiec-ghe-xanh', '/api/published/released', '/api/published/released',
  ])
})

it('không mở bản cài sẵn khi API mất kết nối hoặc truyện đã thu hồi', async () => {
  const request = vi.fn().mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(Response.json({ error: 'Đã thu hồi' }, { status: 404 }))
  vi.stubGlobal('fetch', request)
  const [card] = storyCards([chair])
  await expect(openStory(card)).rejects.toThrow('offline')
  await expect(storyGuide(card)).rejects.toThrow('Đã thu hồi')
  expect(request).toHaveBeenCalledTimes(2)
})

it('uses the published artwork before choosing a default illustration', () => {
  const image = 'data:image/webp;base64,AAAA'
  expect(coverStyle({ coverImage: image, customArt: true, cover: 1 })).toEqual({ backgroundImage: 'url("' + image + '")' })
  expect(coverStyle({ customArt: true, cover: 1 })).toMatchObject({ backgroundPosition: 'center 50%' })
  expect(coverStyle({ cover: 2 }).backgroundImage).toContain('cover-library.webp')
  expect(coverStyle({ topic: 'friendship' }).backgroundImage).toContain('cover-yard.webp')
  expect(coverStyle({ cover: 0, topic: 'friendship' }).backgroundImage).toContain('cover-class.webp')
})
