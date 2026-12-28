// Generated from be/shared by npm run shared:sync.
export interface Scene {
  id: number
  title: string
  type: SceneKind
  bg: number
  cast: Array<{ who: number; x: number; size: number }>
  lines: Array<{ who: number; text: string }>
  question: string
  to: number
  options: Array<{ text: string; to: number }>
}

export interface StudioDoc {
  title: string
  scenes: Scene[]
  guide: string[]
  casting?: Casting
  chapters?: Chapter[]
}

/** Scene IDs for a shared opening and the two private decisions. */
export interface Chapter {
  start: number
  minh: number
  an: number
}

export type SceneKind = 'talk' | 'choice' | 'effect' | 'end'
export type Casting = Record<string, { label: string; profile: string; rate: number }>
export const perspectives = ['minh', 'an'] as const
export type Role = typeof perspectives[number]
export const actorNames = ['Minh', 'An', 'Cô Lan'] as const
export const backgrounds = ['Lớp học', 'Sân trường', 'Thư viện'] as const

export function bookNames(casting?: Casting): Record<Role, string> {
  return { minh: casting?.[0]?.label ?? actorNames[0], an: casting?.[1]?.label ?? actorNames[1] }
}

export interface BookScene extends Scene {
  lines: { who: number; text: string; inner: boolean }[]
}
export interface Book {
  casting?: Casting
  conclusion?: { title: string; message: string }
  bookTitle: string
  bookSummary: string
  bookGuide: string[]
  bookNames: Record<Role, string>
  chapters: string[]
  bio: Record<Role, string[]>
  chaptersByRole: Record<Role, BookScene[]>
  afterthought: Record<Role, Record<number, string[]>>
  handoffs: Record<Role, string[]>[]
}
