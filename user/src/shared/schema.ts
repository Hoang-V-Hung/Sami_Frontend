// Generated from be/shared by npm run shared:sync.
import { actorNames, backgrounds, type Artwork, type Scene, type StudioDoc } from './model.ts'
import { artBudget, imageBytes, isWebp } from './artwork.ts'
import { profiles, speeds } from './catalog.ts'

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
const between = (n: unknown, min: number, max: number) =>
  typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max
const unique = <T>(items: T[], key: keyof T) => new Set(items.map((item) => item[key])).size === items.length

function validArt(art: unknown): art is Artwork {
  if (!object(art, 2) || !Array.isArray(art.backgrounds) || !Array.isArray(art.characters)) return false
  if (art.characters.length < actorNames.length) return false
  if (!art.characters.every(value => (number(value) && value < actorNames.length) || isWebp(value))) return false
  if (!art.backgrounds.every(b => object(b, 3) && string(b.label) && b.label.trim() && b.label.length <= 60 &&
    isWebp(b.image) && isWebp(b.preview) && b.preview.length <= 32_768)) return false
  return imageBytes({ backgrounds: art.backgrounds, characters: art.characters }) <= artBudget
}

function validScene(s: unknown, actors: number, places: number): s is Scene {
  const actor = (id: unknown) => number(id) && id < actors
  return (
    (object(s, 9) || (object(s, 10) && (s.type === 'talk' || s.type === 'effect') &&
      string(s.caution) && !!s.caution.trim() && s.caution.length <= 180)) &&
    number(s.id) &&
    s.id > 0 &&
    string(s.title) &&
    typeof s.type === 'string' &&
    Object.hasOwn(kinds, s.type) &&
    number(s.bg) && s.bg < places &&
    number(s.to) &&
    string(s.question) &&
    Array.isArray(s.cast) &&
    s.cast.length <= actors &&
    s.cast.every(a => typeof a === 'object' && a !== null &&
      object(a, 3 + Number('y' in a) + Number('flip' in a)) &&
      actor(a.who) && between(a.x, 0, 100) && between(a.size, 10, 125) &&
      (!('y' in a) || between(a.y, 0, 85)) && (!('flip' in a) || typeof a.flip === 'boolean')) &&
    unique(s.cast, 'who') &&
    Array.isArray(s.lines) &&
    between(s.lines.length, 1, 299) &&
    s.lines.every((line) => object(line, 2) && (line.who === -1 || actor(line.who)) && string(line.text)) &&
    Array.isArray(s.options) &&
    s.options.length <= 6 &&
    s.options.every((o) => object(o, 2) && string(o.text) && number(o.to))
  )
}

function validCasting(casting: unknown, actors: number) {
  return (
    object(casting, actors + 1) &&
    Object.keys(casting).every(key => {
      const who = Number(key)
      if (!Number.isInteger(who) || String(who) !== key || who < -1 || who >= actors) return false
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
  if (typeof d !== 'object' || d === null) return false
  let assets: Artwork | undefined
  if ('art' in d) {
    if (!validArt(d.art)) return false
    assets = d.art
  }
  const actors = assets?.characters.length ?? actorNames.length
  const places = backgrounds.length + (assets?.backgrounds.length ?? 0)
  return (
    object(d, 3 + Number('casting' in d) + Number('chapters' in d) + Number('art' in d)) &&
    ('casting' in d ? validCasting(d.casting, actors) : actors === actorNames.length) &&
    (!('chapters' in d) || (Array.isArray(d.chapters) && between(d.chapters.length, 1, 16) &&
      d.chapters.every(c => object(c, 3) && number(c.start) && number(c.minh) && number(c.an)) &&
      new Set(d.chapters.flatMap(c => [c.start, c.minh, c.an])).size === 3 * d.chapters.length)) &&
    string(d.title) &&
    Array.isArray(d.guide) &&
    d.guide.length === 3 &&
    d.guide.every(string) &&
    Array.isArray(d.scenes) &&
    between(d.scenes.length, 1, 150) &&
    d.scenes.every(s => validScene(s, actors, places)) &&
    unique(d.scenes, 'id')
  )
}
