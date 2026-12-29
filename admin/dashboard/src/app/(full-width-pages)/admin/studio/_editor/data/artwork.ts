import { actorNames, backgrounds, type Artwork, type Scene, type StudioDoc } from '@shared/model'
import { roles } from '@shared/catalog'
import { artBudget, imageBytes } from '@shared/artwork'

// Images are immutable. Share their strings across undo steps and autosaves.
export function snapshot(doc: StudioDoc): StudioDoc {
  const { art, ...content } = doc
  return { ...structuredClone(content), ...(art && { art }) }
}

export function editableArt(doc: StudioDoc): Artwork {
  return {
    backgrounds: doc.art?.backgrounds.slice() ?? [],
    characters: doc.art?.characters.slice() ?? actorNames.map((_, i) => i),
  }
}

export function assignVoice(doc: StudioDoc, who: number, label: string, profile: string) {
  doc.casting ??= Object.fromEntries(roles.map(role => [
    role.who, { label: role.label, profile: role.defaultId, rate: 1 },
  ]))
  doc.casting[who] = { label, profile, rate: doc.casting[who]?.rate ?? 1 }
}

export function addToScene(scene: Scene, who: number) {
  const occupied = scene.cast.map(a => a.x)
  const distance = (x: number) => Math.min(...occupied.map(pos => Math.abs(x - pos)))
  const choices = [50, 22, 78, 10, 90, 36, 64, 16, 84]
  const x = choices.reduce((best, value) => distance(value) > distance(best) ? value : best)
  scene.cast.push({ who, x, size: 84 })
}

export function removeVisual(doc: StudioDoc, person: boolean, id: number) {
  const art = editableArt(doc)
  if (person) {
    if (id < actorNames.length || !doc.casting) return
    art.characters.splice(id, 1)
    for (let n = id; n < art.characters.length; n++) doc.casting[n] = doc.casting[n + 1]
    delete doc.casting[art.characters.length]
    for (const scene of doc.scenes) {
      scene.cast = scene.cast.filter(a => a.who !== id)
      for (const a of scene.cast) if (a.who > id) a.who--
      for (const line of scene.lines) {
        if (line.who === id) line.who = -1
        else if (line.who > id) line.who--
      }
    }
  } else {
    if (id < backgrounds.length) return
    art.backgrounds.splice(id - backgrounds.length, 1)
    for (const scene of doc.scenes) {
      if (scene.bg === id) scene.bg = 0
      else if (scene.bg > id) scene.bg--
    }
  }
  doc.art = art
}

export function checkBudget(art: Artwork) {
  if (imageBytes(art) > artBudget) {
    throw Error('Kho ảnh của truyện đã đầy. Hãy thay bằng ảnh nhẹ hơn hoặc xóa ảnh chưa dùng.')
  }
}
