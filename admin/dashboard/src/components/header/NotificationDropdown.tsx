'use client'

import { WorkspaceLink } from '@/components/workspace/WorkspaceLink'
import { useState, useEffect } from 'react'
import { useStaff } from '@/context/StaffContext'
import { BellIcon } from '@/icons'
import { Dropdown } from '../ui/dropdown/Dropdown'

export default function NotificationDropdown() {
  const {
    office: { user, projects, reports },
  } = useStaff()
  const [open, setOpen] = useState(false)
  const target = { editor: 'changes', reviewer: 'review', admin: 'approved' }[user.role]
  const label = { editor: 'Cần chỉnh sửa', reviewer: 'Chờ kiểm duyệt', admin: 'Sẵn sàng xuất bản' }[user.role]
  const alerts = projects
    .filter((p) => p.status === target)
    .map((p) => ({
      href: '/admin?project=' + encodeURIComponent(p.id),
      name: p.title,
      info: label,
    }))
  const outstanding = reports.filter((r) => !r.resolved).length
  if (outstanding)
    alerts.push({ href: '/admin?page=support', name: outstanding + ' báo cáo chưa xử lý', info: 'Hỗ trợ' })
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label="Thông báo"
        className="dropdown-toggle relative grid size-11 place-items-center rounded-full border border-gray-200 bg-white text-gray-500 transition-colors hover:bg-gray-100 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800"
      >
        <BellIcon className="size-5" />
        {alerts.length > 0 && <span className="absolute top-0 right-0 size-2 rounded-full bg-orange-400" />}
      </button>
      <Dropdown
        isOpen={open}
        onClose={() => setOpen(false)}
        className="max-h-80 w-[min(340px,90vw)] overflow-y-auto p-4 max-lg:fixed! max-lg:right-3!"
      >
        <h2 className="mb-3 font-semibold text-gray-800 dark:text-white">Thông báo</h2>
        {alerts.map((item) => (
          <WorkspaceLink
            key={item.href}
            className="block border-t border-gray-100 py-3 text-theme-sm text-gray-700 hover:text-brand-500 dark:border-gray-800 dark:text-gray-300"
            href={item.href}
            onFollow={() => setOpen(false)}
          >
            <span className="block text-theme-xs text-gray-500 dark:text-gray-400">{item.info}</span>
            {item.name}
          </WorkspaceLink>
        ))}
        {!alerts.length && (
          <p className="text-theme-sm text-gray-500 dark:text-gray-400">Chưa có việc cần xử lý.</p>
        )}
      </Dropdown>
    </div>
  )
}
