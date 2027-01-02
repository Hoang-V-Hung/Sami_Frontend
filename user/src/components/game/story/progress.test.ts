import { expect, it } from 'vitest'
import { story as book, bookDocument } from '@shared/story'
import { playable } from '@shared/chapters'
import { samples } from '@shared/stories'
import { valid } from '@shared/schema'
import { validate } from '@shared/branches'
import { chapter, restore, skipPassage, turn, advance, cue, current, initial, opposite, switchRole } from '@shared/progress'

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

for (const sample of samples) {
  it(sample.title + ' · mỗi chương có hai vai, ba lựa chọn và khôi phục đúng góc nhìn', async () => {
    const doc = await sample.load()
    expect(valid(doc)).toBe(true)
    expect(validate(doc)).toEqual([])
    const script = playable(doc, sample.summary, false, sample.id)
    const book = script.book!
    expect(book.chapters).toHaveLength(3)
    const endings = new Set<number>()
    const paths = new Set<string>()
    for (let route = 0; route < 6 ** 3; route++) {
      let p = initial(script)
      let path = ''
      let decisions = 0
      for (let n = 0; n < 80 && p.stage !== 'end'; n++) {
        const scene = current(script, p)
        const code = Math.floor(route / 6 ** p.steps.length) % 6
        const role = code < 3 ? 'minh' : 'an'
        const ch = chapter(p, book)
        if (ch < 0 || ch > 2) throw Error('Sai số chương')
        const decide = p.stage === 'scene' && scene.type === 'choice'
        if (decide && role === p.role) {
          p = { ...p, selected: code % 3 }
          decisions++
          expect(scene.lines[0].who).toBe(role === 'minh' ? 0 : 1)
        }
        if (p.stage === 'thought') {
          const other = switchRole(p, opposite(p.role!))
          expect(cue(script, other)?.text).not.toBe(cue(script, p)?.text)
          expect(current(script, other).title).toBe(p.steps.at(-1)!.title)
        }
        const next = p.stage === 'roles' || (decide && p.role !== role) ||
          (p.stage === 'thought' && p.steps.length < 3 && p.role !== role)
          ? switchRole(p, role) : advance(script, p)!
        path += turn(p, next)
        if (route < 6 || next.stage === 'thought') expect(restore(script, path)).toEqual(next)
        p = next
      }
      expect(p.stage).toBe('end')
      expect(decisions).toBe(3)
      expect(restore(script, path)).toEqual(p)
      paths.add(path)
      endings.add(p.id)
    }
    expect(paths.size).toBe(216)
    expect(endings.size).toBe(3)
  })
}

it('kiểm tra cả góc nhìn thứ hai và lời chuyển chương trước khi gửi duyệt', async () => {
  const doc = structuredClone(await samples[0].load())
  const choice = doc.scenes.find(s => s.id === doc.chapters![1].an)!
  const effect = doc.scenes.find(s => s.id === choice.options[0].to)!
  effect.to = doc.chapters![0].start
  effect.lines.pop()
  expect(validate(doc).filter(issue => issue.id === effect.id)).toHaveLength(2)
  expect(() => playable(doc, '', false)).toThrow()
})

it('restores a switched role, a choice and a back step in the book', () => {
  const script = { book }
  let path = ''
  let p = initial(script)
  for (let i = 0; i < 120 && p.stage !== 'end'; i++) {
    if (current(script, p).type === 'choice') p = { ...p, selected: 2 }
    const next = p.stage === 'roles' ? switchRole(p,'minh') :
      p.stage === 'thought' && p.role === 'minh' ? switchRole(p,'an') :
      i === 1 && p.index ? { ...p, index: p.index - 1 } : advance(script,p)!
    path += turn(p,next)
    expect(restore(script,path)).toEqual(next)
    p = next
  }
  expect(p.stage).toBe('end')
})

it('bỏ qua đoạn có lưu ý, khôi phục đúng vị trí và không chọn thay người chơi', async () => {
  const sample = samples[0]
  const doc = structuredClone(await sample.load())
  doc.scenes[0].caution = 'Tranh luận trong lớp'
  for (const scene of doc.scenes) if (scene.type === 'effect') scene.caution = 'Bạn có thể thấy buồn'
  expect(valid(doc)).toBe(true)
  const script = playable(doc, sample.summary, false, sample.id)
  const opening = skipPassage(script, initial(script))!
  expect(opening.position.stage).toBe('roles')
  expect(restore(script, opening.route)).toEqual(opening.position)
  let p = switchRole(opening.position, 'an')
  expect(skipPassage(script, p)).toBeUndefined()
  let route = opening.route + 'a'
  while (p.index < current(script, p).lines.length - 1) {
    p = advance(script, p)!
    route += 'n'
  }
  p = advance(script, { ...p, selected: 1 })!
  const result = skipPassage(script, p)!
  expect(restore(script, route + '1' + result.route)).toEqual(result.position)
  expect(result.position.steps).toHaveLength(1)
  expect(result.position.steps[0].option).toBe(1)
  expect(result.position.stage).toBe('scene')
  doc.scenes.find(scene => scene.type === 'choice')!.caution = 'Không chọn thay'
  expect(valid(doc)).toBe(false)
})

it('kiểm tra độ dài và nội dung của lưu ý trước khi hiển thị', async () => {
  const doc = structuredClone(await samples[0].load())
  for (const caution of ['  ', 'a'.repeat(181)]) {
    doc.scenes[0].caution = caution
    expect(valid(doc)).toBe(false)
  }
})
