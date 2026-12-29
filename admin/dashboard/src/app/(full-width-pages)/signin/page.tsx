import type { Metadata } from 'next'
import Image from 'next/image'
import { adminName } from '@/components/common/AdminBrand'
import SignInForm from '@/components/auth/SignInForm'
import { ThemeProvider } from '@/context/ThemeContext'
import '../../globals.css'

export const metadata: Metadata = {
  title: 'Đăng nhập · Quản trị 12 Giây',
  description: 'Đăng nhập để biên tập, kiểm duyệt và quản lý nội dung 12 Giây.',
}

const grid = {
  backgroundImage:
    'linear-gradient(#ffffff26 1px, transparent 1px), linear-gradient(90deg, #ffffff26 1px, transparent 1px)',
  backgroundSize: '52px 52px',
  maskImage: 'radial-gradient(ellipse at top right, black 10%, transparent 75%)',
}

export default function SignIn() {
  return (
    <ThemeProvider>
      <main className="relative flex min-h-dvh w-full flex-col justify-center bg-white font-inter dark:bg-gray-900 lg:flex-row">
        <SignInForm />
        <aside className="relative hidden w-1/2 items-center overflow-hidden bg-brand-950 dark:bg-white/5 lg:grid">
          <div aria-hidden="true" className="absolute top-0 right-0 h-64 w-full max-w-[450px]" style={grid} />
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-64 w-full max-w-[450px] rotate-180"
            style={grid}
          />
          <div className="relative mx-auto flex max-w-xs flex-col items-center text-center">
            <Image
              width={150}
              height={150}
              src="/favicon.svg"
              unoptimized
              alt=""
              className="mb-4 rounded-[30%] shadow-lg"
            />
            <p className="mb-2 text-3xl font-bold text-white">{adminName}</p>
            <p className="text-lg text-gray-300 dark:text-white/80">Hệ thống quản trị</p>
          </div>
        </aside>
      </main>
    </ThemeProvider>
  )
}
