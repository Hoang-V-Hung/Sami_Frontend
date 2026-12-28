import { expect, it } from 'vitest'
import { story as book } from '@shared/story'
import { bookDocument } from '@shared/blue-chair/document'
import { advance, cue, current, initial, opposite, switchRole } from './progress'

it('giữ nguyên hệ quả khi đổi vai và đọc lời nối theo lựa chọn cũ', () => {
  for (const first of ['minh', 'an'] as const)
    for (let index = 0; index < 27; index++) {
      const script = { book }
      let p = initial(script)
      for (let turn = 0; turn < 160 && p.stage !== 'end'; turn++) {
        if (p.stage === 'roles') {
          p = switchRole(p, first)
          continue
        }
        const scene = current(script, p)
        if (scene.type === 'choice') p = { ...p, selected: Math.floor(index / 3 ** p.steps.length) % 3 }
        if (p.stage === 'thought') {
          const last = p.steps.at(-1)!
          const other = switchRole(p, opposite(p.role!))
          expect(current(script, other).title).toEqual(last.title)
          const next = advance(script, other)!
          expect(cue(script, next)?.text).toEqual(book.handoffs[p.steps.length - 1][last.role][last.option])
          p = next
        } else p = advance(script, p)!
      }
      expect(p.stage).toBe('end')
      expect(p.steps).toHaveLength(3)
    }
})

it('không áp dụng quy tắc đổi vai vào kịch bản riêng của Studio', () => {
  const script = { doc: bookDocument(), published: false }
  let p = initial(script)
  for (let i = 0; i < 100 && p.stage !== 'end'; i++) {
    expect(p.stage).toBe('scene')
    p = advance(script, { ...p, selected: 0 })!
  }
  expect(p.stage).toBe('end')
  script.doc.scenes[0].to = 0
  expect(advance(script, { ...initial(script), index: 3 })).toBeUndefined()
})
