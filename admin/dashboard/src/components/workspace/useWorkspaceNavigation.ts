import { useEffect, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { guardHistory } from '@/lib/guardHistory'
import { useSidebar } from '@/context/SidebarContext'

export function useWorkspaceNavigation() {
  const router = useRouter()
  const search = useSearchParams().toString()
  const { isMobileOpen, toggleMobileSidebar } = useSidebar()
  const dirty = useRef(false)

  function canLeave() {
    if (!dirty.current) return true
    if (!window.confirm('Bạn còn thay đổi chưa lưu. Rời trang và bỏ các thay đổi này?')) return false
    dirty.current = false
    return true
  }

  useEffect(() => {
    const stopGuard = guardHistory(canLeave)
    function beforeUnload(e: BeforeUnloadEvent) {
      if (dirty.current) {
        e.preventDefault()
        e.returnValue = true
      }
    }
    window.addEventListener('beforeunload', beforeUnload)
    return () => {
      window.removeEventListener('beforeunload', beforeUnload)
      stopGuard()
    }
  }, [search])

  function navigate(href: string, replace = false) {
    const url = new URL(href, location.href)
    if (url.origin !== location.origin) return false
    if (url.href !== location.href) {
      if (!canLeave()) return false
      const path = url.pathname + url.search
      if (url.pathname === '/admin') {
        // The dashboard already has the data for these tabs. Next keeps
        // useSearchParams in sync with native history, including Back/Forward.
        if (replace) window.history.replaceState(null, '', path)
        else window.history.pushState(null, '', path)
        window.scrollTo({ top: 0, behavior: 'instant' })
      } else if (replace) router.replace(path)
      else router.push(path)
    }
    if (isMobileOpen) toggleMobileSidebar()
    return true
  }

  function setDirty(value: boolean) {
    dirty.current = value
  }

  return { setDirty, navigate }
}
