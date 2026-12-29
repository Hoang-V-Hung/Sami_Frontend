'use client'

import { Icon } from '@game/ui/Icon'
import { useRef, useState } from 'react'
import { useStaff } from '@/context/StaffContext'
import { logoutStaff } from '@/lib/staff'
import { Dropdown } from '../ui/dropdown/Dropdown'

const identities = {
  editor: 'bientap',
  reviewer: 'kiemduyet',
  admin: 'quantri',
}

export default function UserDropdown() {
  const {
    office: { user },
    busy,
  } = useStaff()
  const [isOpen, setOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState('')
  const trigger = useRef<HTMLButtonElement>(null)

  async function handleLogout() {
    if (busy || loggingOut) return
    setLoggingOut(true)
    setError('')
    try {
      await logoutStaff()
      window.location.assign('/signin')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể đăng xuất. Vui lòng thử lại.')
      setLoggingOut(false)
    }
  }

  return (
    <div
      className="relative min-w-0"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !isOpen) return
        setOpen(false)
        trigger.current?.focus()
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <button
        type="button"
        ref={trigger}
        id="account-menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? 'account-details' : undefined}
        onClick={() => setOpen((open) => !open)}
        className="dropdown-toggle flex max-w-full items-center rounded-full text-gray-700 dark:text-gray-400"
      >
        <span className="mr-2 grid size-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600 sm:mr-3 sm:size-11 dark:bg-brand-500/15 dark:text-brand-300">
          <Icon name="user" size={22} />
        </span>
        <span className="mr-1 block max-w-[32vw] truncate text-theme-sm font-medium sm:max-w-48">
          {user.name}
        </span>
        <svg
          aria-hidden="true"
          width="18"
          height="20"
          viewBox="0 0 18 20"
          fill="none"
          className={`shrink-0 stroke-gray-500 transition-transform duration-200 dark:stroke-gray-400 ${isOpen ? 'rotate-180' : ''}`}
        >
          <path
            d="m4.3125 8.65625 4.6875 4.6875 4.6875-4.6875"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <Dropdown
        isOpen={isOpen}
        onClose={() => setOpen(false)}
        className="absolute right-0 mt-[17px] flex w-[260px] max-w-[calc(100vw-40px)] flex-col rounded-2xl border border-gray-200 bg-white p-3 shadow-theme-lg dark:border-gray-800 dark:bg-gray-dark"
      >
        <div id="account-details" className="border-b border-gray-200 px-3 pt-1 pb-3 dark:border-gray-800">
          <p className="text-theme-sm font-medium text-gray-700 dark:text-gray-200">{user.name}</p>
          <p className="mt-0.5 text-theme-xs text-gray-500 dark:text-gray-400">@{user.identity ?? identities[user.role]}</p>
        </div>
        {error && (
          <p role="alert" className="mt-3 px-3 text-sm text-error-600 dark:text-error-400">
            {error}
          </p>
        )}
        <button
          type="button"
          id="staff-logout"
          disabled={busy || loggingOut}
          onClick={handleLogout}
          className="mt-3 flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-theme-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-wait disabled:opacity-60 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
        >
          <svg
            aria-hidden="true"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M14 8V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-3M4 12h12M9 7l-5 5 5 5" />
          </svg>
          {loggingOut ? 'Đang đăng xuất…' : 'Đăng xuất'}
        </button>
      </Dropdown>
    </div>
  )
}
