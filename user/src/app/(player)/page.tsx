import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { Viewport } from 'next'
import Game from '@/components/game/Game'
import '@/components/game/game.css'
import '@/voice/library.css'

export const viewport: Viewport = { themeColor: '#68c6f9', viewportFit: 'cover' }

export default function HomePage() {
  const theme = ['mp3', 'm4a', 'ogg', 'wav']
    .map(format => 'home-theme.' + format)
    .find(file => existsSync(join(process.cwd(), 'public', 'game', file)))
  return <Game homeMusic={theme ? '/game/' + theme : undefined} />
}
