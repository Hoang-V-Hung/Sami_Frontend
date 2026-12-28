// Generated from be/shared by npm run shared:sync.
import { perspectives, type Book, type Scene } from './model.ts'

export function bookQuestion(scene: Scene) {
  const answers = scene.options.map((option, i) => `Phương án ${i + 1}. ${option.text}`)
  return scene.question + ' ' + answers.join(' ')
}

export function narrationLines(story: Book) {
  const lines = new Set<string>()
  for (const role of perspectives) {
    for (const chapter of story.handoffs) {
      for (const text of chapter[role]) lines.add(text)
    }
    for (const scene of story.chaptersByRole[role]) {
      if (scene.type === 'choice') lines.add(bookQuestion(scene))
      for (const line of scene.lines) {
        if (line.who === -1 && !line.inner) lines.add(line.text)
      }
    }
  }
  return lines
}

export function dialogueLines(story: Book) {
  const lines = new Set<string>()
  for (const scenes of Object.values(story.chaptersByRole)) {
    for (const scene of scenes) {
      for (const line of scene.lines) if (line.who !== -1) lines.add(line.text)
    }
  }
  for (const role of Object.values(story.afterthought)) {
    for (const text of Object.values(role).flat()) lines.add(text)
  }
  return lines
}
