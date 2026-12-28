// Generated from be/shared by npm run shared:sync.
export const topics = {
  friendship: 'Tình bạn',
  emotion: 'Cảm xúc',
  communication: 'Giao tiếp',
} as const

export type Topic = keyof typeof topics
export const defaultTopic: Topic = 'friendship'

export function isTopic(value: unknown): value is Topic {
  return typeof value === 'string' && Object.hasOwn(topics, value)
}
