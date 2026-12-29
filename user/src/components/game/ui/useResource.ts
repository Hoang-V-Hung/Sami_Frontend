import { useCallback, useEffect, useRef, useState } from 'react'

type Transport = <T>(path: string, method?: string, body?: unknown) => Promise<T>

export function useResource<T>(request: Transport, path: string) {
  const [data, set] = useState<T>()
  const [error, warn] = useState('')
  const [busy, wait] = useState(false)
  const active = useRef(0)
  const load = useCallback(async (suffix = '', method = 'GET', body?: unknown) => {
    const seq = ++active.current
    wait(true)
    warn('')
    try {
      const next = await request<T>(path + suffix,method,body)
      if (seq === active.current) set(next)
      return next
    } catch (err) {
      if (seq === active.current) warn(err instanceof Error ? err.message : 'Chưa kết nối được. Vui lòng thử lại.')
    } finally {
      if (seq === active.current) wait(false)
    }
  }, [request,path])
  useEffect(() => {
    let closed = false
    const refresh = () => { if (!closed) void load() }
    queueMicrotask(refresh)
    return () => { closed = true }
  }, [load])
  return { data, busy, error, load }
}
