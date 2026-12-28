import { useEffect, useState } from 'react'
import type { Published } from '@shared/project'
import { listPublished, standalone } from '../../../lib/api/game'

export function usePublished(active: boolean) {
  const [stories, setStories] = useState<Published[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error' | 'unavailable'>(standalone ? 'unavailable' : 'loading')
  const [version, refresh] = useState(0)
  useEffect(() => {
    if (standalone || !active) return
    let current = 0
    let mounted = true
    async function load() {
      const request = ++current
      setStatus('loading')
      try {
        const items = await listPublished()
        if (mounted && current === request) {
          setStories(items)
          setStatus('ready')
        }
      } catch {
        if (mounted && current === request) {
          setStories([])
          setStatus('error')
        }
      }
    }
    void load()
    window.addEventListener('focus', load)
    return () => {
      mounted = false
      window.removeEventListener('focus', load)
    }
  }, [active, version])
  return { stories, status, refresh: () => refresh(v => v + 1) }
}
