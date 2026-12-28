'use client'

import Image from 'next/image'
import { useState, type FormEvent } from 'react'
import { useTheme } from '@/context/ThemeContext'
import { loginStaff } from '@/lib/staff'

const demoAccounts = [
  { label: 'Biên tập viên', identity: 'bientap' },
  { label: 'Kiểm duyệt viên', identity: 'kiemduyet' },
  { label: 'Quản trị viên', identity: 'quantri' },
]
const demoPassword = '12giay-demo'
const labelClass = 'mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300'
const fieldClass =
  'h-11 w-full appearance-none rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-base text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 focus:outline-hidden disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-gray-500 dark:focus:border-brand-500 sm:text-sm'

function returnPath() {
  const next = new URLSearchParams(window.location.search).get('next')
  if (!next) return '/admin'
  if (/^\/admin(?:\/studio)?(?:\?project=[\w-]+)?$/.test(next)) return next
  if (/^\/admin\?page=(?:cms|support|backlog)(?:&status=[\w-]+)?$/.test(next)) return next
  if (/^\/preview\?(?:preview=[\w-]+|play=studio)$/.test(next)) return next
  return '/admin'
}

export default function SignInForm() {
  const { theme, toggleTheme } = useTheme()
  const [identity, setIdentity] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function fillDemo(name: string) {
    setIdentity(name)
    setPassword(demoPassword)
    setError('')
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loading) return
    const fields = new FormData(event.currentTarget)
    setError('')
    setLoading(true)
    try {
      await loginStaff(String(fields.get('identity') ?? '').trim(), String(fields.get('pass') ?? ''))
      window.location.replace(returnPath())
    } catch (cause) {
      setError(
        cause instanceof TypeError
          ? 'Không kết nối được với máy chủ. Hãy kiểm tra kết nối và thử lại.'
          : cause instanceof Error
            ? cause.message
            : 'Đăng nhập không thành công. Vui lòng thử lại.',
      )
      setLoading(false)
    }
  }

  return (
    <section className="flex w-full flex-1 flex-col justify-center px-6 py-8 sm:px-8 lg:w-1/2">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 flex items-center justify-between lg:mb-0">
          <div className="flex items-center gap-3 text-lg font-bold text-gray-900 dark:text-white lg:hidden">
            <Image width={36} height={36} src="/favicon.svg" unoptimized alt="" />
            12 Giây
          </div>
          <button
            type="button"
            aria-label={theme === 'dark' ? 'Bật giao diện sáng' : 'Bật giao diện tối'}
            onClick={toggleTheme}
            className="z-50 inline-flex size-11 items-center justify-center rounded-full bg-brand-500 text-white transition-colors hover:bg-brand-600 lg:fixed lg:right-6 lg:bottom-6 lg:size-14"
          >
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
            >
              {theme === 'dark' ? (
                <>
                  <circle cx="12" cy="12" r="4.25" />
                  <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
                </>
              ) : (
                <path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z" />
              )}
            </svg>
          </button>
        </div>
        <div className="mb-5 sm:mb-8">
          <h1 className="mb-2 text-title-sm font-semibold text-gray-800 dark:text-white/90 sm:text-title-md">
            Đăng nhập
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Nhập tài khoản và mật khẩu để vào trang quản trị 12 Giây.
          </p>
        </div>
        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg bg-error-50 p-3 text-sm text-error-700 dark:bg-error-500/10 dark:text-error-300"
          >
            {error}
          </p>
        )}
        <form id="staff-login" method="post" onSubmit={handleLogin} aria-busy={loading} className="space-y-6">
          <div>
            <label className={labelClass} htmlFor="identity">
              Tài khoản <span className="text-error-500">*</span>
            </label>
            <input
              id="identity"
              name="identity"
              type="text"
              autoComplete="username"
              required
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Nhập tên tài khoản"
              className={fieldClass}
              value={identity}
              disabled={loading}
              onChange={(event) => setIdentity(event.target.value)}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="pass">
              Mật khẩu <span className="text-error-500">*</span>
            </label>
            <div className="relative">
              <input
                id="pass"
                name="pass"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                placeholder="Nhập mật khẩu"
                className={fieldClass + ' pr-12'}
                value={password}
                disabled={loading}
                onChange={(event) => setPassword(event.target.value)}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                className="absolute inset-y-0 right-0 flex size-11 items-center justify-center rounded-lg text-gray-500 hover:text-brand-600 dark:text-gray-400 dark:hover:text-white"
                onClick={() => setShowPassword((value) => !value)}
              >
                <svg
                  aria-hidden="true"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  fill="none"
                >
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                  <circle cx="12" cy="12" r="3" />
                  {!showPassword && <path d="m3 3 18 18" />}
                </svg>
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white shadow-theme-xs transition hover:bg-brand-600 disabled:cursor-wait disabled:opacity-70"
          >
            {loading ? 'Đang đăng nhập…' : 'Đăng nhập'}
          </button>
        </form>
        <div className="mt-7 border-t border-gray-200 pt-5 dark:border-gray-800">
          <h2 className="text-sm font-medium text-gray-700 dark:text-gray-200">Điền nhanh tài khoản mẫu</h2>
          <div className="mt-3 grid gap-2 xsm:grid-cols-3">
            {demoAccounts.map((account) => (
              <button
                key={account.identity}
                type="button"
                disabled={loading}
                onClick={() => fillDemo(account.identity)}
                className="flex min-h-11 items-center justify-between gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:border-brand-300 hover:bg-brand-50 dark:border-gray-700 dark:text-gray-200 dark:hover:border-brand-500 dark:hover:bg-brand-500/10 xsm:flex-col xsm:justify-center xsm:px-1"
              >
                <span className="font-medium">{account.label}</span>
                <span className="text-theme-xs text-gray-500 dark:text-gray-400">{account.identity}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-theme-xs text-gray-500 dark:text-gray-400">
            Mật khẩu mẫu{' '}
            <strong className="font-medium text-gray-700 dark:text-gray-200">{demoPassword}</strong>
          </p>
        </div>
      </div>
    </section>
  )
}
