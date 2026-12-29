// Generated from be/shared by npm run shared:sync.
import { actorNames, backgrounds, type Artwork, type StudioDoc } from './model.ts'

// Leave room for dialogue, learning materials and the request envelope.
export const artBudget = 1_750_000

export function imageBytes(art?: Artwork) {
  if (!art) return 0
  const total = art.backgrounds.reduce((n, b) => n + b.image.length + b.preview.length, 0)
  return art.characters.reduce<number>((n, entry) => n + (typeof entry === 'string' ? entry.length : 0), total)
}

export function sceneryNames(art?: Artwork): string[] {
  return [...backgrounds, ...(art?.backgrounds.map(b => b.label) ?? [])]
}

export function backdrop(art: Artwork | undefined, id: number) {
  return art?.backgrounds[id - backgrounds.length]
}

export function appearance(art: Artwork | undefined, who: number) {
  return art?.characters[who] ?? who
}

export function castNames(doc: StudioDoc) {
  return Array.from({ length: doc.art?.characters.length ?? actorNames.length },
    (_, i) => doc.casting?.[i]?.label ?? actorNames[i])
}

export function isWebp(data: unknown): data is string {
  if (typeof data !== 'string' || !data.startsWith('data:image/webp;base64,UklGR')) return false
  const payload = data.slice('data:image/webp;base64,'.length)
  if (payload.length < 32 || payload.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(payload)) return false
  const header = atob(payload.slice(0, 24))
  const size = header.charCodeAt(4) + header.charCodeAt(5) * 256 +
    header.charCodeAt(6) * 65536 + header.charCodeAt(7) * 16777216
  const padding = payload.endsWith('==') ? 2 : payload.endsWith('=') ? 1 : 0
  return header.startsWith('RIFF') && /^WEBPVP8[ XL]$/.test(header.slice(8, 16)) &&
    size + 8 === payload.length / 4 * 3 - padding
}
