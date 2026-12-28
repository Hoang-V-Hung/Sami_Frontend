// Generated from be/shared by npm run shared:sync.
import type { Role, StudioDoc } from './model.ts'
import { story } from './stories/blue-chair.ts'

export { story }

// Studio edits a single perspective. Keep the original game immutable.
export function bookDocument(role: Role = 'minh'): StudioDoc {
  return {
    title: story.bookTitle,
    guide: [...story.bookGuide],
    scenes: structuredClone(story.chaptersByRole[role]).map((scene) => ({
      ...scene,
      lines: scene.lines.map(({ who, text }) => ({ who, text })),
    })),
  }
}
