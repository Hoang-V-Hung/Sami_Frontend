// Only complete, scripted lines can be sent to the speech provider.
export const shortQuestion = (who) => `Nếu là ${who}, bạn sẽ làm gì?`
export const shortEnding = (who) => `Cảm ơn bạn đã thử nhìn câu chuyện qua đôi mắt của ${who}.`
export const shortReflection = 'Minh có thể đang cảm thấy thế nào? Mỗi người có thể cảm thấy khác nhau.'

export function bookQuestion(scene) {
  const answers = scene.options.map((option, i) => `Phương án ${i + 1}. ${option.text}`)
  return scene.question + ' ' + answers.join(' ')
}

/** @returns {Set<string>} */
export function narrationLines(story) {
  const lines = new Set([shortReflection])
  for (const [, text, who] of story.spokenLines) {
    if (who === -1) lines.add(text)
  }
  for (const role of ['minh', 'an']) {
    const name = story.bookNames[role]
    lines.add(shortQuestion(name))
    lines.add(shortEnding(name))
    for (const text of story.effects[role]) lines.add(text)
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

export function dialogueLines(story) {
  const lines = new Set(story.spokenLines.filter(([, , who]) => who !== -1).map(([, text]) => text))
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
