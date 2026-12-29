// Generated from be/shared by npm run shared:sync.
import { bookNames, perspectives } from './model.ts'
import type { Book, BookScene, Role, Scene, StudioDoc } from './model.ts'
import type { Script } from './progress.ts'
import { bookQuestion } from './narration.ts'

const indexScenes = (doc: StudioDoc) => new Map(doc.scenes.map(s => [s.id, s]))

export function chapterIssues(doc: StudioDoc, scenes = indexScenes(doc)) {
  const issues: { id: number; msg: string; area: string }[] = []
  const fail = (id: number, msg: string) => issues.push({ id, msg, area: 'links' })
  const chapters = doc.chapters
  if (!chapters) return issues
  const used = new Set<number>()
  if (chapters[0].start !== doc.scenes[0].id) fail(doc.scenes[0].id, 'Cần mở đầu từ chương đầu tiên.')
  for (const [i, part] of chapters.entries()) {
    const start = scenes.get(part.start)
    if (start?.type !== 'talk' || start.to !== part.minh) {
      fail(part.start, 'Cảnh mở chương phải dẫn đến lựa chọn của vai thứ nhất.')
    }
    for (const role of perspectives) {
      const choice = scenes.get(part[role])
      if (choice?.type !== 'choice' || choice.lines.length !== 1 || choice.lines[0].who !== (role === 'minh' ? 0 : 1)) {
        fail(part[role], 'Mỗi vai cần một cảnh lựa chọn với một dòng suy nghĩ của chính vai đó.')
        continue
      }
      if (choice.options.length !== 3 || bookQuestion(choice).length > 320) {
        fail(choice.id, 'Mỗi câu hỏi cần ba phương án và tổng lời đọc tối đa 320 ký tự.')
      }
      for (const { to } of choice.options) {
        const effect = scenes.get(to)
        if (effect?.type !== 'effect' || used.has(to)) {
          fail(choice.id, 'Mỗi phương án cần một cảnh hệ quả riêng.')
          continue
        }
        used.add(to)
        if (effect.lines.length < 4 || effect.lines.at(-3)?.who !== 0 ||
          effect.lines.at(-2)?.who !== 1 || effect.lines.at(-1)?.who !== -1) {
          fail(to, 'Sau lời thoại cần ba dòng cuối theo thứ tự suy nghĩ vai 1, suy nghĩ vai 2, lời kể chuyển cảnh.')
        }
        const next = chapters[i + 1]
        const end = scenes.get(effect.to)
        if (next ? effect.to !== next.start : end?.type !== 'end' || end.lines.length !== 1 || end.lines[0].who !== -1) {
          fail(to, next ? 'Hệ quả phải dẫn tới đầu chương sau.' : 'Chương cuối cần dẫn tới một câu suy ngẫm của người kể.')
        }
      }
    }
  }
  for (const s of doc.scenes) {
    if (s.lines.some(l => l.text.length > 320)) fail(s.id, 'Mỗi câu đọc tối đa 320 ký tự.')
  }
  return issues
}

// Both decisions occupy the same position during play. Only the chosen
// consequence is locked, so changing perspective never rewrites a decision.
export function playable(doc: StudioDoc, summary: string, published: boolean, projectId?: string): Script {
  if (!doc.chapters) return { doc, published, projectId }
  const scenes = indexScenes(doc)
  if (chapterIssues(doc, scenes).length) throw Error('Chưa nối đủ chương và hai góc nhìn.')
  const get = (id: number) => scenes.get(id)!
  const book: Book = {
    bookTitle: doc.title, bookSummary: summary, bookGuide: doc.guide, casting: doc.casting, art: doc.art,
    bookNames: bookNames(doc.casting),
    chapters: [], bio: { minh: [], an: [] }, chaptersByRole: { minh: [], an: [] },
    afterthought: { minh: {}, an: {} }, handoffs: [],
  }
  const frame = (s: Scene, inner = false): BookScene => ({
    ...s, lines: s.lines.map(line => ({ ...line, inner })),
  })
  for (const chapter of doc.chapters) {
    const start = get(chapter.start)
    book.chapters.push(start.title)
    const handoff: Record<Role, string[]> = { minh: [], an: [] }
    book.handoffs.push(handoff)
    for (const role of perspectives) {
      const choice = get(chapter[role])
      const track = book.chaptersByRole[role]
      book.bio[role].push(choice.lines[0].text)
      track.push(frame(start), frame({ ...choice, id: chapter.minh }, true))
      for (const option of choice.options) {
        const effect = get(option.to)
        const lines = effect.lines
        track.push(frame({ ...effect, lines: lines.slice(0, -3) }))
        book.afterthought[role][effect.id] = lines.slice(-3, -1).map(l => l.text)
        handoff[role].push(lines.at(-1)!.text)
      }
    }
  }
  for (const end of doc.scenes.filter(s => s.type === 'end')) {
    book.chaptersByRole.minh.push(frame(end))
    book.chaptersByRole.an.push(frame(end))
  }
  return { book, published, projectId }
}
