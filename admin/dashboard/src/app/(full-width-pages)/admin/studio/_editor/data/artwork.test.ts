import { describe, expect, it } from 'vitest'
import { artBudget, castNames, imageBytes, sceneryNames } from '@shared/artwork'
import { validate } from '@shared/branches'
import { newDocument, scene } from '@shared/document'
import { restore } from '@shared/progress'
import { valid } from '@shared/schema'
import { addToScene, assignVoice, checkBudget, editableArt, removeVisual, snapshot } from './artwork'

// One transparent pixel encoded as WebP.
const image = 'data:image/webp;base64,UklGRkAAAABXRUJQVlA4WAoAAAAQAAAAAAAAAAAAQUxQSAIAAAAAAFZQOCAYAAAAMAEAnQEqAQABAAFAJiWkAANwAP79NmgA'
const background = (label: string) => ({ label, image, preview: image })

function draft() {
  const doc = newDocument('Khu vườn')
  doc.art = editableArt(doc)
  doc.art.backgrounds.push(background('Vườn'), background('Bờ ao'))
  doc.art.characters.push(image, 2)
  assignVoice(doc, 3, 'Hạ', 'bacnu')
  assignVoice(doc, 4, 'Cô Ngân', 'teacher')
  const opening = doc.scenes[0]
  opening.bg = 3
  addToScene(opening, 3)
  addToScene(opening, 4)
  opening.lines = [{ who: 3, text: 'Chào cô!' }, { who: 4, text: 'Chào Hạ.' }]
  doc.scenes.push(scene(2, 'Đi dạo', 'end', 4, [[4, 50]], [[4, 'Em thấy gì?']]))
  return doc
}

describe('Studio artwork', () => {
  it('uses one image per asset, including after a JSON round trip', () => {
    const doc = draft()
    const amount = imageBytes(doc.art)
    doc.scenes[1].bg = 3
    addToScene(doc.scenes[1], 3)
    Object.assign(doc.scenes[1].cast[1], { y: 31, flip: true })
    expect(imageBytes(doc.art)).toBe(amount)
    expect(valid(JSON.parse(JSON.stringify(doc)))).toBe(true)
    expect(castNames(doc).slice(3)).toEqual(['Hạ', 'Cô Ngân'])
    expect(sceneryNames(doc.art).slice(3)).toEqual(['Vườn', 'Bờ ao'])
  })

  it('remaps scene, line and voice references without mutating undo history', () => {
    const doc = draft()
    const before = snapshot(doc)
    removeVisual(doc, true, 3)
    removeVisual(doc, false, 3)
    expect(doc.scenes.map(s => s.bg)).toEqual([0, 3])
    expect(doc.scenes[0].lines.map(l => l.who)).toEqual([-1, 3])
    expect(doc.scenes.map(s => s.cast[0].who)).toEqual([3, 3])
    expect(doc.casting?.[3].label).toBe('Cô Ngân')
    expect(valid(doc)).toBe(true)
    expect(before).toEqual(draft())
  })

  it('rejects untrusted sources, missing voices and dangling references', () => {
    const doc = draft()
    const art = doc.art!
    art.characters[3] = 'https://example.org/photo.webp'
    expect(valid(doc)).toBe(false)
    art.characters[3] = image
    doc.scenes[0].bg = 5
    expect(valid(doc)).toBe(false)
    doc.scenes[0].bg = 3
    delete doc.casting![3]
    expect(valid(doc)).toBe(false)
    art.characters[3] = image + 'A'.repeat(artBudget)
    expect(() => checkBudget(art)).toThrow(/đầy/)
  })

  it('allows two to six choices and replays the sixth choice', () => {
    const doc = draft()
    const start = doc.scenes[0]
    start.type = 'choice'
    start.question = 'Đi đường nào?'
    doc.guide = ['Hỏi', 'Lắng nghe', 'Trò chuyện']
    doc.scenes.push(scene(3, 'Kết quả', 'effect', 0, [], [[-1, 'Đi qua cầu.']], 2))
    start.options = Array.from({ length: 6 }, (_, i) => ({ text: 'Đường ' + (i + 1), to: 3 }))
    expect(validate(doc)).toEqual([])
    expect(restore({ doc, published: true }, 'n5')?.steps[0].title).toBe('Đường 6')
    start.options.length = 2
    expect(validate(doc)).toEqual([])
    start.options.length = 1
    expect(validate(doc)).not.toEqual([])
  })
})
