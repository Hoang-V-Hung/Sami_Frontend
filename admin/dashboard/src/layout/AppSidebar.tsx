'use client'
import React, { useState } from 'react'

import Image from 'next/image'
import { states } from '../components/workspace/model'
import { useStaff } from '../context/StaffContext'
import { useSidebar } from '../context/SidebarContext'
import { ChevronDownIcon, GridIcon, HorizontaLDots, ListIcon, DocsIcon, AlertIcon } from '../icons'

type NavItem = {
  name: string
  icon: React.ReactNode
  path?: string
  subItems?: { name: string; path: string }[]
}

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar()
  const { office, page } = useStaff()
  const { role } = office.user
  const expanded = isExpanded || isHovered || isMobileOpen
  const navItems: NavItem[] = [
    { name: 'Tổng quan', icon: <GridIcon />, path: '/admin' },
    {
      name: role === 'reviewer' ? 'Thẩm định' : 'Kịch bản',
      icon: <ListIcon />,
      subItems: [
        { name: 'Tất cả kịch bản', path: '/admin?page=cms' },
        ...Object.entries(states)
          .filter(([key]) => role !== 'reviewer' || key !== 'draft')
          .map(([key, name]) => ({ name, path: '/admin?page=cms&status=' + key })),
      ],
    },
    ...(role === 'admin' ? [{ name: 'Gia đình và vận hành', icon: <GridIcon />, path: '/admin?page=operations' }] : []),
    ...(role !== 'editor'
      ? [{ name: 'Báo cáo hỗ trợ', icon: <AlertIcon />, path: '/admin?page=support' }]
      : []),
    { name: 'Danh sách chức năng', icon: <DocsIcon />, path: '/admin?page=backlog' },
  ]
  const params = new URLSearchParams(window.location.search)
  const status = page === 'cms' ? params.get('status') : ''
  const pathname =
    page === 'home'
      ? '/admin'
      : '/admin?page=' + page + (status ? '&status=' + encodeURIComponent(status) : '')
  const [clickedSubmenu, setClickedSubmenu] = useState<{
    pathname: string
    index: number
  } | null>(null)
  const isActive = (path: string) => pathname === path
  const routeSubmenu = navItems.findIndex((item) => item.subItems?.some((sub) => isActive(sub.path)))
  const openSubmenu = clickedSubmenu?.pathname === pathname ? clickedSubmenu.index : routeSubmenu
  const handleSubmenuToggle = (index: number) => {
    setClickedSubmenu({
      pathname,
      index: openSubmenu === index ? -1 : index,
    })
  }

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200
        ${expanded ? 'w-[290px]' : 'w-[90px]'}
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex h-20 shrink-0 items-center">
        <a href="/admin" aria-label="Trang quản trị" className="flex items-center gap-3 px-1 font-semibold">
          <Image src="/favicon.svg" unoptimized alt="" width={36} height={36} />
          {expanded && <span>SAMI · 12 Giây</span>}
        </a>
      </div>
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <h2
            className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
              !isExpanded && !isHovered ? 'lg:justify-center' : 'justify-start'
            }`}
          >
            {expanded ? 'Danh mục' : <HorizontaLDots />}
          </h2>
          <ul className="flex flex-col gap-4">
            {navItems.map(({ name, icon, path, subItems }, index) => {
              const active = path ? isActive(path) : openSubmenu === index
              const style = 'menu-item group ' + (active ? 'menu-item-active' : 'menu-item-inactive')
              const label = <>
                <span className={active ? 'menu-item-icon-active' : 'menu-item-icon-inactive'}>{icon}</span>
                {expanded && <span className="menu-item-text">{name}</span>}
              </>
              return (
                <li key={name}>
                  {subItems ? (
                    <button
                      type="button"
                      aria-label={name}
                      aria-expanded={active}
                      onClick={() => handleSubmenuToggle(index)}
                      className={style + ' cursor-pointer ' + (expanded ? 'lg:justify-start' : 'lg:justify-center')}
                    >
                      {label}
                      {expanded && (
                        <ChevronDownIcon className={'ml-auto w-5 h-5 transition-transform duration-200 ' +
                          (active ? 'rotate-180 text-brand-500' : '')} />
                      )}
                    </button>
                  ) : (
                    <a aria-label={name} href={path} className={style}>{label}</a>
                  )}
                  {subItems && expanded && (
                    <div inert={!active} className={'grid transition-[grid-template-rows] duration-300 ' +
                      (active ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
                      <div className="min-h-0 overflow-hidden">
                        <ul className="mt-2 space-y-1 ml-9">
                          {subItems.map(item => (
                            <li key={item.path}>
                              <a href={item.path} className={'menu-dropdown-item ' +
                                (isActive(item.path) ? 'menu-dropdown-item-active' : 'menu-dropdown-item-inactive')}>
                                {item.name}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </aside>
  )
}

export default AppSidebar
