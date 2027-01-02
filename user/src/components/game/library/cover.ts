import type { CSSProperties } from 'react'
import type { Published } from '@shared/project'

type Cover = Pick<Published, 'topic' | 'cover' | 'coverImage' | 'customArt'>
const illustrations = ['cover-class', 'cover-yard', 'cover-library']

export function coverStyle({ cover, coverImage, customArt, topic }: Cover): CSSProperties {
  if (coverImage) return { backgroundImage: 'url("' + coverImage + '")' }

  const index = cover === undefined
    ? topic === 'friendship' ? 1 : topic === 'emotion' ? 2 : 0
    : cover === 1 || cover === 2 ? cover : 0

  // The built-in illustrations show Minh and An. Custom casts only use the scenery.
  if (customArt) {
    return {
      backgroundImage: "url('/game/locations.webp')",
      backgroundPosition: 'center ' + index * 50 + '%',
      backgroundSize: '100% 300%',
    }
  }
  return { backgroundImage: "url('/game/" + illustrations[index] + ".webp')" }
}
