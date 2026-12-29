// Generated from be/shared by npm run shared:sync.
import type { Scene, StudioDoc } from './model.ts'
import { chapterIssues } from './chapters.ts'

interface Issue {
  id: number
  msg: string
  area: string
}
const letter = (index: number) => String.fromCharCode(65 + index)

export const edges = (s: Scene) =>
  s.type === 'choice' ? s.options.map((o) => o.to) : s.type === 'end' ? [] : [s.to]

export function destinations(doc: StudioDoc, scene: Scene) {
  const chapter = doc.chapters?.find(c => c.start === scene.id)
  return chapter ? [...edges(scene), chapter.an] : edges(scene)
}

function reachable(start: number[], next: (id: number) => number[]) {
  const seen = new Set<number>()
  while (start.length) {
    const id = start.pop()!
    if (seen.has(id)) continue
    seen.add(id)
    start.push(...next(id))
  }
  return seen
}

export function validate(doc: StudioDoc) {
  const out: Issue[] = chapterIssues(doc)
  const nodes = new Map(doc.scenes.map((s) => [s.id, s]))
  const incoming = new Map<number, number[]>()
  for (const s of doc.scenes) {
    for (const to of destinations(doc, s)) {
      const ids = incoming.get(to) ?? []
      ids.push(s.id)
      incoming.set(to, ids)
    }
  }
  const visited = reachable([doc.scenes[0].id], (id) => (nodes.has(id) ? destinations(doc, nodes.get(id)!) : []))
  const end = reachable(
    doc.scenes.filter((s) => s.type === 'end').map((s) => s.id),
    (id) => incoming.get(id) ?? [],
  )
  for (const s of doc.scenes) {
    const fail = (msg: string, area: string) => out.push({ id: s.id, msg, area })
    if (!visited.has(s.id)) fail('Chưa có đường đi từ cảnh mở đầu.', 'map')
    if (!s.title.trim()) fail('Thiếu tên cảnh.', 'metadata')
    if (s.lines.some((l) => !l.text.trim())) fail('Còn lượt thoại trống.', 'voice')
    if (s.type === 'choice') {
      if (!s.question.trim()) fail('Chưa nhập câu hỏi.', 'links')
      if (!doc.chapters && s.options.length < 2) fail('Thêm ít nhất hai phương án để người chơi lựa chọn.', 'links')
      s.options.forEach((o, i) => {
        if (!o.text.trim()) fail('Phương án ' + letter(i) + ' còn trống.', 'links')
      })
    }
    edges(s).forEach((n, i) => {
      if (!nodes.has(n))
        fail((s.type === 'choice' ? 'Phương án ' + letter(i) : 'Cảnh này') + ' chưa có cảnh đích.', 'links')
    })
    if (!end.has(s.id) && edges(s).every((n) => nodes.has(n)))
      fail('Không có đường đến phần suy ngẫm.', 'links')
  }
  if (!doc.scenes.some(s => s.type === 'choice') || !doc.scenes.some(s => s.type === 'effect')) {
    out.push({ id: doc.scenes[0].id, msg: 'Cần ít nhất một điểm lựa chọn và một cảnh hệ quả.', area: 'map' })
  }
  if (doc.guide.some((x) => !x.trim()))
    out.push({ id: 0, msg: 'Hướng dẫn phụ huynh chưa đủ ba bước.', area: 'guide' })
  return out
}
