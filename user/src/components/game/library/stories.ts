import { readingMinutes, type Education } from '@shared/lessons'
import { defaultTopic, isTopic, topicName, type Topic } from '@shared/topics'
import type { Script } from '@shared/progress'
import type { Published } from '@shared/project'
import { getPublished } from '../../../lib/api/game'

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
  topicTitle?: string
  cover: number
  coverImage?: string
  customArt?: boolean
  education?: Education
  minimumAge: number
  revision: number
  minutes: number
  chapterCount?: number
  roleNames?: readonly string[]
}

export function storyCard(item: Published): StoryCard {
  const { chapterCount, roleNames, education } = item
  const minimumAge = education?.minimumAge ?? 10
  const chapters = chapterCount ? chapterCount + ' chương' : ''
  const size = chapters ? chapters + ' · Đổi vai' : item.sceneCount ? item.sceneCount + ' cảnh' : ''
  return {
    id: item.id, title: item.title, description: item.summary, chapterCount, roleNames,
    detail: [minimumAge + '–15 tuổi', size].filter(Boolean).join(' · '),
    ...(item.topicTitle && { topicTitle:item.topicTitle }),
    topic: isTopic(item.topic) ? item.topic : defaultTopic,
    coverImage: item.coverImage,
    customArt: item.customArt,
    cover: item.cover === 1 || item.cover === 2 ? item.cover : 0,
    education, minimumAge, revision: item.revision ?? 1,
    minutes: education?.minutes ?? readingMinutes(item.sceneCount, chapterCount),
  }
}

export function coverStyle(card: StoryCard) {
  return card.coverImage ? { background: 'url("' + card.coverImage + '") center / cover no-repeat' } : undefined
}

export function storyCards(published: Published[], age = 15): StoryCard[] {
  return published.map(storyCard).filter(card => card.minimumAge <= age)
}

async function documentFor(card: StoryCard) {
  const [doc, { valid }] = await Promise.all([
    getPublished(card.id),
    import('@shared/schema'),
  ])
  if (!valid(doc)) throw Error('Kịch bản không hợp lệ.')
  return doc
}

export async function openStory(card: StoryCard): Promise<Script> {
  const [doc, { playable }] = await Promise.all([documentFor(card), import('@shared/chapters')])
  return playable(doc, card.description, true, card.id)
}

export async function storyGuide(card: StoryCard) {
  return (await documentFor(card)).guide
}

function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd').trim()
}

export function filterStories(cards: StoryCard[], topic: Filter, search: string) {
  const query = normalize(search)
  return cards.filter(card => {
    if (topic !== 'all' && topic !== card.topic) return false
    return !query || normalize([card.title, card.topicTitle ?? topicName(card.topic), card.description].join(' ')).includes(query)
  })
}

export function topicOptions(cards: StoryCard[]) {
  return Object.fromEntries(cards.map(c => [c.topic, c.topicTitle ?? topicName(c.topic)]))
}
