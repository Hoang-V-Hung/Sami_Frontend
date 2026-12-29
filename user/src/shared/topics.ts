// Generated from be/shared by npm run shared:sync.
export const topics = {
  friendship: 'Tình bạn',
  emotion: 'Cảm xúc',
  communication: 'Giao tiếp',
} as const

export type Topic = keyof typeof topics | `topic-${string}`
export interface TopicRow { code: Topic; title: string; visible: boolean }
export function topicName(code: Topic) {
  return Object.hasOwn(topics,code) ? topics[code as keyof typeof topics] : 'Chủ đề khác'
}
export const defaultTopic: Topic = 'friendship'

export function isTopic(value: unknown): value is Topic {
  return typeof value === 'string' && (Object.hasOwn(topics, value) || /^topic-[a-f0-9]{16}$/.test(value))
}
