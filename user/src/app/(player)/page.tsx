import type { Viewport } from 'next'
import Game from '@/components/game/Game'
import '@/components/game/game.css'
import '@/components/game/integration.css'
import '@/voice/library.css'

export const viewport: Viewport = { themeColor: '#68c6f9', viewportFit: 'cover' }

export default function HomePage() {
  return <Game />
}
