import type { Metadata, Viewport } from 'next'
import '@/components/game/styles/base.css'
import '@/components/game/styles/theme.css'
import '@/components/game/styles/dialogs.css'

export const metadata: Metadata = {
  title: 'Dấu Chân · Trò chơi nhập vai cho gia đình',
  description: 'Cùng Minh và An khám phá những câu chuyện học đường qua hai góc nhìn. Chơi thử Dấu Chân của SAMI dành cho trẻ 10–15 tuổi và gia đình.',
}
export const viewport: Viewport = { themeColor: '#092e49', viewportFit: 'cover' }

export { default } from './Introduction'
