'use client'
import React, { useState } from 'react'

import Image from 'next/image'
import { useStaff } from '../context/StaffContext'
import { useSidebar } from '../context/SidebarContext'
import { ChevronDownIcon, GridIcon, HorizontaLDots, ListIcon, DocsIcon, AlertIcon } from '../icons'

type NavItem = {
  name: string
  icon: React.ReactNode
  path?: string
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean }[]
}

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar()
  const { office, page } = useStaff()
  const { role } = office.user
  const navItems: NavItem[] = [
    { name: 'Tổng quan', icon: <GridIcon />, path: '/admin' },
    {
      name: role === 'reviewer' ? 'Thẩm định' : 'Kịch bản',
      icon: <ListIcon />,
      subItems: [
        { name: 'Tất cả kịch bản', path: '/admin?page=cms' },
        ...(role !== 'reviewer' ? [{ name: 'Bản nháp', path: '/admin?page=cms&status=draft' }] : []),
        { name: 'Chờ kiểm duyệt', path: '/admin?page=cms&status=review' },
        { name: 'Cần chỉnh sửa', path: '/admin?page=cms&status=changes' },
        { name: 'Đã duyệt', path: '/admin?page=cms&status=approved' },
        { name: 'Đã xuất bản', path: '/admin?page=cms&status=published' },
      ],
    },
    ...(role === 'admin'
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
  const renderMenuItems = () => (
    <ul className="flex flex-col gap-4">
      {navItems.map((nav, index) => (
        <li key={nav.name}>
          {nav.subItems ? (
            <button
              type="button"
              aria-label={nav.name}
              aria-expanded={openSubmenu === index}
              onClick={() => handleSubmenuToggle(index)}
              className={`menu-item group  ${
                openSubmenu === index ? 'menu-item-active' : 'menu-item-inactive'
              } cursor-pointer ${!isExpanded && !isHovered ? 'lg:justify-center' : 'lg:justify-start'}`}
            >
              <span
                className={` ${openSubmenu === index ? 'menu-item-icon-active' : 'menu-item-icon-inactive'}`}
              >
                {nav.icon}
              </span>
              {(isExpanded || isHovered || isMobileOpen) && (
                <span className={`menu-item-text`}>{nav.name}</span>
              )}
              {(isExpanded || isHovered || isMobileOpen) && (
                <ChevronDownIcon
                  className={`ml-auto w-5 h-5 transition-transform duration-200  ${
                    openSubmenu === index ? 'rotate-180 text-brand-500' : ''
                  }`}
                />
              )}
            </button>
          ) : (
            nav.path && (
              <a
                aria-label={nav.name}
                href={nav.path}
                className={`menu-item group ${
                  isActive(nav.path) ? 'menu-item-active' : 'menu-item-inactive'
                }`}
              >
                <span
                  className={`${isActive(nav.path) ? 'menu-item-icon-active' : 'menu-item-icon-inactive'}`}
                >
                  {nav.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className={`menu-item-text`}>{nav.name}</span>
                )}
              </a>
            )
          )}
          {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
            <div
              className={`grid transition-[grid-template-rows] duration-300 ${openSubmenu === index ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
            >
              <div className="min-h-0 overflow-hidden">
                <ul className="mt-2 space-y-1 ml-9">
                  {nav.subItems.map((subItem) => (
                    <li key={subItem.name}>
                      <a
                        href={subItem.path}
                        className={`menu-dropdown-item ${
                          isActive(subItem.path) ? 'menu-dropdown-item-active' : 'menu-dropdown-item-inactive'
                        }`}
                      >
                        {subItem.name}
                        <span className="flex items-center gap-1 ml-auto">
                          {subItem.new && (
                            <span
                              className={`ml-auto ${
                                isActive(subItem.path)
                                  ? 'menu-dropdown-badge-active'
                                  : 'menu-dropdown-badge-inactive'
                              } menu-dropdown-badge `}
                            >
                              new
                            </span>
                          )}
                          {subItem.pro && (
                            <span
                              className={`ml-auto ${
                                isActive(subItem.path)
                                  ? 'menu-dropdown-badge-active'
                                  : 'menu-dropdown-badge-inactive'
                              } menu-dropdown-badge `}
                            >
                              pro
                            </span>
                          )}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </li>
      ))}
    </ul>
  )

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
        ${isExpanded || isMobileOpen ? 'w-[290px]' : isHovered ? 'w-[290px]' : 'w-[90px]'}
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className={`py-8 flex  ${!isExpanded && !isHovered ? 'lg:justify-center' : 'justify-start'}`}>
        <a href="/admin" className="flex items-center gap-3">
          {isExpanded || isHovered || isMobileOpen ? (
            <>
              <Image src="/favicon.svg" unoptimized alt="Logo" width={40} height={40} />
              <span className="text-xl font-bold text-gray-900 dark:text-white">12 Giây</span>
            </>
          ) : (
            <Image src="/favicon.svg" unoptimized alt="Logo" width={32} height={32} />
          )}
        </a>
      </div>
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <h2
            className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
              !isExpanded && !isHovered ? 'lg:justify-center' : 'justify-start'
            }`}
          >
            {isExpanded || isHovered || isMobileOpen ? 'Danh mục' : <HorizontaLDots />}
          </h2>
          {renderMenuItems()}
        </nav>
      </div>
    </aside>
  )
}

export default AppSidebar
