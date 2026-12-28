import { readingMinutes, type Education } from '@shared/lessons'
import { defaultTopic, isTopic, topics, type Topic } from '@shared/topics'
import { samples, original } from '@shared/stories'
import type { Script } from '@shared/progress'
import type { Published } from '@shared/project'
import { getStory, getPublished } from '../../../lib/api/game'

export type Browse = 'choose' | 'library'
export type Filter = Topic | 'all'

export interface ShelfSelection {
  topic: Filter
  query: string
  status?: string
  age?: string
}

export interface StoryCard {
  id: string
  title: string
  description: string
  detail: string
  topic: Topic
  cover: number
  education?: Education
  minimumAge: number
  revision: number
  minutes: number
  chapterCount?: number
  roleNames?: readonly string[]
  kind: 'book' | 'published' | 'sample'
}

export function storyCard(item: Published, kind: StoryCard['kind'] = 'published'): StoryCard {
  const { chapterCount, roleNames, education } = item
  const minimumAge = education?.minimumAge ?? 10
  const chapters = chapterCount ? chapterCount + ' chương' : ''
  const size = chapters ? chapters + ' · Đổi vai' : item.sceneCount ? item.sceneCount + ' cảnh' : ''
  const detail = kind === 'published'
    ? [minimumAge + '–15 tuổi', size]
    : [roleNames?.join(' và '), chapters, kind === 'sample' && 'Mẫu']
  return {
    id: item.id, title: item.title, description: item.summary, kind, chapterCount, roleNames,
    detail: detail.filter(Boolean).join(' · '),
    topic: isTopic(item.topic) ? item.topic : defaultTopic,
    cover: item.cover === 1 || item.cover === 2 ? item.cover : 0,
    education, minimumAge, revision: item.revision ?? 1,
    minutes: education?.minutes ?? (kind === 'book' ? original.minutes : readingMinutes(item.sceneCount, chapterCount)),
  }
}

const originalCard = storyCard(original, 'book')

export function storyCards(published: Published[], preview = process.env.NODE_ENV === 'development'): StoryCard[] {
  const cards = [originalCard]
  if (preview) {
    const released = new Set(published.filter(p => p.chapterCount).map(p => p.title))
    for (const sample of samples) {
      if (!released.has(sample.title)) cards.push(storyCard(sample, 'sample'))
    }
  }
  return cards.concat(published.map(item => storyCard(item)))
}

async function documentFor(card: StoryCard) {
  const [doc, { valid }] = await Promise.all([
    card.kind === 'sample' ? samples.find(s => s.id === card.id)?.load() : getPublished(card.id),
    import('@shared/schema'),
  ])
  if (!valid(doc)) throw Error('Kịch bản không hợp lệ.')
  return doc
}

export async function openStory(card: StoryCard): Promise<Script> {
  if (card.kind === 'book') return { book: await getStory() }
  const [doc, { playable }] = await Promise.all([documentFor(card), import('@shared/chapters')])
  return playable(doc, card.description, card.kind === 'published', card.id)
}

export async function storyGuide(card: StoryCard) {
  return card.kind === 'book' ? (await getStory()).bookGuide : (await documentFor(card)).guide
}

function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd').trim()
}

export function filterStories(cards: StoryCard[], topic: Filter, search: string) {
  const query = normalize(search)
  return cards.filter(card => {
    if (topic !== 'all' && topic !== card.topic) return false
    return !query || normalize([card.title, topics[card.topic], card.description].join(' ')).includes(query)
  })
}
