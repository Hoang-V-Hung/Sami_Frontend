import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '@shared/typography.css'

export const metadata: Metadata = {
  title: { default: 'Dấu Chân · 12 Giây', template: '%s · 12 Giây' },
  description: 'Câu chuyện học đường tương tác cho bạn và gia đình.',
  icons: { icon: '/favicon.svg' },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  )
}
