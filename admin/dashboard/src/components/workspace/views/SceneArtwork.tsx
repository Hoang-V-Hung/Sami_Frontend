import { appearance, backdrop } from '@shared/artwork'
import type { Artwork, Scene } from '@shared/model'

function sceneBackground(art: Artwork | undefined, bg: number) {
  const place = backdrop(art, bg)
  return place
    ? 'url("' + place.image + '") center / cover no-repeat'
    : "url('/game/locations.webp') center " + (bg * 50) + '% / auto 300% no-repeat'
}

function portrait(look: number | string) {
  return typeof look === 'string'
    ? 'url("' + look + '") center bottom / contain no-repeat'
    : "url('/game/actors.webp') " + (look * 50) + '% top / 300% 100% no-repeat'
}

export function CastPortrait({ look }: { look: number | string }) {
  return <span className="h-16 shrink-0" style={{ aspectRatio: '2/3', background: portrait(look) }} />
}

export function BackgroundTile({ art, bg }: { art?: Artwork; bg: number }) {
  return <span className="block rounded-lg aspect-video mb-2" style={{ background: sceneBackground(art, bg) }} />
}

export function SceneArtwork({ scene, art }: { scene: Scene; art?: Artwork }) {
  return (
    <div className="relative overflow-hidden rounded-xl my-3" aria-hidden="true"
      style={{ aspectRatio: '2.04', background: sceneBackground(art, scene.bg) }}>
      {scene.cast.map(a => (
        <span key={a.who} className="absolute" style={{
          left: a.x + '%', bottom: (a.y ?? 0) + '%', height: a.size + '%',
          aspectRatio: '2/3', transform: 'translateX(-50%) scaleX(' + (a.flip ? -1 : 1) + ')',
          background: portrait(appearance(art, a.who)),
        }} />
      ))}
    </div>
  )
}
