// Generated from be/shared by npm run shared:sync.
import type { Scene, StudioDoc } from './model.ts'
import { roles, profiles, speeds } from './catalog.ts'

// The editor, JSON import and API share these structural constraints.
// Empty strings and unlinked destinations are allowed in unfinished drafts.
export const kinds = {
  talk: ['Lời thoại', 'chat'],
  choice: ['Lựa chọn', 'flow'],
  effect: ['Hệ quả', 'fork'],
  end: ['Suy ngẫm', 'heart'],
}

const object = (value: unknown, size: number): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === size
const string = (value: unknown): value is string => typeof value === 'string' && value.length <= 4000
const number = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value < 100_000_000
const actor = (value: unknown) => number(value) && [0, 1, 2].includes(value)
const between = (n: unknown, min: number, max: number) =>
  typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max
const unique = <T>(items: T[], key: keyof T) => new Set(items.map((item) => item[key])).size === items.length

function validScene(s: unknown): s is Scene {
  return (
    object(s, 9) &&
    number(s.id) &&
    s.id > 0 &&
    string(s.title) &&
    typeof s.type === 'string' &&
    Object.hasOwn(kinds, s.type) &&
    actor(s.bg) &&
    number(s.to) &&
    string(s.question) &&
    Array.isArray(s.cast) &&
    s.cast.length <= 3 &&
    s.cast.every((a) => object(a, 3) && actor(a.who) && between(a.x, 0, 100) && between(a.size, 30, 110)) &&
    unique(s.cast, 'who') &&
    Array.isArray(s.lines) &&
    between(s.lines.length, 1, 299) &&
    s.lines.every((line) => object(line, 2) && (line.who === -1 || actor(line.who)) && string(line.text)) &&
    Array.isArray(s.options) &&
    s.options.length <= 6 &&
    s.options.every((o) => object(o, 2) && string(o.text) && number(o.to))
  )
}

function validCasting(casting: unknown) {
  return (
    object(casting, roles.length) &&
    roles.every(({ who }) => {
      const entry = casting[who]
      return (
        object(entry, 3) &&
        string(entry.label) &&
        entry.label.trim().length > 0 &&
        entry.label.length <= 24 &&
        profiles.some((profile) => profile.id === entry.profile) &&
        typeof entry.rate === 'number' &&
        speeds.includes(entry.rate)
      )
    })
  )
}

export function valid(d: unknown): d is StudioDoc {
  return (
    typeof d === 'object' && d !== null &&
    object(d, 3 + Number('casting' in d) + Number('chapters' in d)) &&
    (!('casting' in d) || validCasting(d.casting)) &&
    (!('chapters' in d) || (Array.isArray(d.chapters) && between(d.chapters.length, 1, 16) &&
      d.chapters.every(c => object(c, 3) && number(c.start) && number(c.minh) && number(c.an)) &&
      new Set(d.chapters.flatMap(c => [c.start, c.minh, c.an])).size === 3 * d.chapters.length)) &&
    string(d.title) &&
    Array.isArray(d.guide) &&
    d.guide.length === 3 &&
    d.guide.every(string) &&
    Array.isArray(d.scenes) &&
    between(d.scenes.length, 1, 150) &&
    d.scenes.every(validScene) &&
    unique(d.scenes, 'id')
  )
}
