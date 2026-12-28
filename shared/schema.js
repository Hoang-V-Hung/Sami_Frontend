import { roles, profiles, speeds } from './catalog.js'

// The editor, JSON import and API share these structural constraints.
// Empty strings and unlinked destinations are allowed in unfinished drafts.
export const kinds = {
  talk: ['Lời thoại', 'chat'],
  choice: ['Lựa chọn', 'flow'],
  effect: ['Hệ quả', 'fork'],
  end: ['Suy ngẫm', 'heart'],
}

const object = (value, size) =>
  value !== null && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === size
const string = (value) => typeof value === 'string' && value.length <= 4000
const number = (value) => Number.isSafeInteger(value) && value >= 0 && value < 100_000_000
const actor = (value) => [0, 1, 2].includes(value)
const between = (n, min, max) => Number.isFinite(n) && n >= min && n <= max
const unique = (items, key) => new Set(items.map((item) => item[key])).size === items.length

function validScene(s) {
  return (
    object(s, 9) &&
    number(s.id) &&
    s.id > 0 &&
    string(s.title) &&
    typeof s.type === 'string' &&
    Object.hasOwn(kinds, s.type) &&
    [0, 1, 2].includes(s.bg) &&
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

function validCasting(casting) {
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
        speeds.includes(entry.rate)
      )
    })
  )
}

export function valid(d) {
  return (
    (object(d, 3) || (object(d, 4) && validCasting(d.casting))) &&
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
