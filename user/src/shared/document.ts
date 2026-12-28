// Generated from be/shared by npm run shared:sync.
import type { Scene, SceneKind, StudioDoc } from './model.ts'

export function sceneFrame(id: number, title: string, type: SceneKind, bg: number, cast: number[][], to: number) {
  return {
    id, title, type, bg,
    cast: cast.map(([who, x, size = 85]) => ({ who, x, size })),
    question: '', to, options: [] as Scene['options'],
  }
}

export function scene(
  id: number,
  title: string,
  type: SceneKind,
  bg: number,
  cast: number[][],
  words: [number, string][],
  to = 0,
): Scene {
  return {
    ...sceneFrame(id, title, type, bg, cast, to),
    lines: words.map(([who, text]) => ({ who, text })),
  }
}

export function newDocument(title: string): StudioDoc {
  return {
    title,
    scenes: [scene(1, 'Mở đầu', 'talk', 0, [], [[-1, '']])],
    guide: ['', '', ''],
  }
}
