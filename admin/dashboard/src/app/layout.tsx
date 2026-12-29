import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '@shared/typography.css'
import { OfficeProvider } from '@/context/OfficeProvider'

export const metadata: Metadata = {
  title: 'Quản trị · 12 Giây',
  description: 'Biên tập và kiểm duyệt truyện tương tác.',
  icons: { icon: '/favicon.svg' },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body className="dark:bg-gray-900"><OfficeProvider>{children}</OfficeProvider></body>
    </html>
  )
}
