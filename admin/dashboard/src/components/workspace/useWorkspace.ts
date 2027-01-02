import { scopes } from '@shared/review'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { useOffice } from '@/context/StaffContext'
import { signInAgain, staffHeaders, staffRequest } from '@/lib/staff'
import { failure, listingPath, projectPath, workspaceRoute } from './loadWorkspace'
import type { Office, Project } from './model'

type Detail = { id: string; project?: Project; error?: string }

export function useWorkspace() {
  const params = useSearchParams()
  const [office, setOffice] = useOffice()
  const [detail, setDetail] = useState<Detail>()
  const [loadError, setLoadError] = useState('')
  const [retry, setRetry] = useState(0)
  const request = useRef(0)
  const loadedAt = useRef(0)
  const workspace = office && workspaceRoute(office, params)
  const id = workspace?.projectId
  const current = detail?.id === id ? detail : undefined

  const invalidate = useCallback(() => { request.current++ }, [])
  const refresh = useCallback(async () => {
    if (!staffHeaders().Authorization) return signInAgain()
    const version = ++request.current
    try {
      const next = await staffRequest<Office>('')
      if (version !== request.current) return
      loadedAt.current = Date.now()
      setOffice(next)
      setLoadError('')
    } catch (error) {
      if (version !== request.current) return
      const { status, message } = failure(error)
      if (status === 401) signInAgain()
      else setLoadError(message)
    }
  }, [setOffice])

  useEffect(() => {
    let active = true
    function revalidate() {
      if (Date.now() - loadedAt.current > 30_000) void refresh()
    }
    function restore(e: PageTransitionEvent) {
      if (e.persisted) void refresh()
    }
    queueMicrotask(() => { if (active) void refresh() })
    window.addEventListener('focus', revalidate)
    window.addEventListener('pageshow', restore)
    return () => {
      active = false
      invalidate()
      window.removeEventListener('focus', revalidate)
      window.removeEventListener('pageshow', restore)
    }
  }, [refresh, invalidate])

  useEffect(() => {
    if (!office || Date.now() - loadedAt.current <= 30_000 || !loadedAt.current) return
    const timer = setTimeout(() => void refresh(), 100)
    return () => clearTimeout(timer)
  }, [params, office, refresh])

  const missing = Boolean(office && params.get('project') && !id)
  useEffect(() => {
    if (missing) window.history.replaceState(null, '', listingPath())
  }, [missing])

  useEffect(() => {
    if (!id) return
    let active = true
    staffRequest<Project>(projectPath(id)).then(project => {
      if (active) setDetail({ id, project })
    }).catch(error => {
      if (!active) return
      const { status, message } = failure(error)
      if (status === 401) signInAgain()
      else setDetail({ id, error: message })
    })
    return () => { active = false }
  }, [id, retry])

  // Reset only the detail panel when switching projects. A late response must
  // never replace another project's form, including after browser Back.
  if (detail && detail.id !== id) setDetail(undefined)

  function updateProject(project: Project) {
    invalidate()
    setDetail({ id: project.id, project })
    const { doc: _doc, history: _history, assessment, ...summary } = project
    summary.reviewed = scopes.filter(scope => !!assessment?.[scope])
    setOffice(previous => previous && ({
      ...previous,
      projects: previous.projects.map(row => row.id === project.id ? summary : row),
    }))
  }

  function reload() {
    setDetail(undefined)
    setRetry(n => n + 1)
    void refresh()
  }

  return { workspace, project: current?.project, projectError: current?.error, loadError, refresh, updateProject, reload }
}
