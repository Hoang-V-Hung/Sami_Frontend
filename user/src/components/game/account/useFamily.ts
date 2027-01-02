import { sessionKey as key } from '../../../lib/api/session'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Access, Action, Household } from '@shared/family'
import { changeFamily, loadFamily, logout } from '../../../lib/api/family'
import { ApiError, standalone } from '../../../lib/api/game'

export type Update = (action: Action) => Promise<Household | null | undefined>
export const pictures = ['plane','book','heart','controller'] as const

export function useFamily() {
  const [account, set] = useState<Household>()
  const [recovery, code] = useState<string>()
  const [error, warn] = useState('')
  const [expired, expire] = useState<'permission' | 'session'>()
  const [ready, mark] = useState(standalone)
  const token = useRef('')
  const pending = useRef<Promise<unknown>>(Promise.resolve())
  const leave = useCallback(() => {
    token.current = ''
    sessionStorage.removeItem(key)
    code(undefined)
    set(undefined)
  }, [])
  const enter = ({ profile, token: value, recovery }: Access) => {
    sessionStorage.setItem(key, value)
    token.current = value
    code(recovery)
    set(profile)
    warn('')
  }

  // Keep saves and revalidation ordered so a slow reply cannot overwrite a newer bookmark.
  const send = useCallback((action?: Action) => {
    const current = token.current
    const job = pending.current.then(async () => {
      if (!current || current !== token.current) return
      try {
        const view = await (action ? changeFamily(current, action) : loadFamily(current))
        if (current !== token.current) return
        if (view) set(view)
        else leave()
        return view
      } catch (e) {
        if (current !== token.current) return
        if (e instanceof ApiError && (e.status === 401 || (!action && e.status === 403))) {
          leave()
          expire(e.status === 403 ? 'permission' : 'session')
          return
        }
        if (!action && token.current && ready && !(e instanceof ApiError)) return
        if ((action?.action === 'progress' || action?.action === 'quiz') && !(e instanceof ApiError)) return
        warn(e instanceof ApiError ? e.message : 'Chưa kết nối được máy chủ. Dữ liệu mới chưa được lưu.')
      }
    })
    pending.current = job
    return job
  }, [leave, ready])
  useEffect(() => {
    if (standalone || ready) return
    token.current = sessionStorage.getItem(key) ?? ''
    if (!token.current) mark(true)
    else void send().finally(() => mark(true))
  }, [send, ready])
  useEffect(() => {
    if (!account) return
    const check = () => { if (document.visibilityState === 'visible') void send() }
    const id = window.setInterval(check, 20_000)
    window.addEventListener('focus', check)
    return () => { clearInterval(id); window.removeEventListener('focus', check) }
  }, [account, send])

  async function signOut() {
    const current = token.current
    leave()
    try { await logout(current) } catch { warn('Đã thoát trên máy này. Chưa thể đóng phiên trên máy chủ.') }
  }
  return { account, ready, send, enter, expired, clearExpiry: () => expire(undefined), error, warn, recovery, hideCode: () => code(undefined), signOut }
}
