'use client'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { staffRequest, staffHeaders, signInAgain } from '@/lib/staff'
import { StaffContext } from '@/context/StaffContext'
import AdminLayout from '@/layout/AdminLayout'
import { Button } from './Controls'
import { Dashboard } from './views/Dashboard'
import { Listing } from './views/Listing'
import { Support } from './views/Support'
import { loadWorkspace, failure, projectPath, type Workspace } from './loadWorkspace'
import ProjectDetail from './ProjectDetail'
import WorkspaceDialog from './WorkspaceDialog'
import {
  messages,
  type Project,
  type Review,
  type Transition,
  type Modal,
  type Metadata,
  type EditAction,
} from './model'
import './workspace.css'

const Operations = lazy(() => import('./operations/Operations'))
const Backlog = lazy(() => import('./Backlog'))

export default function AdminWorkspace() {
  const [workspace, setWorkspace] = useState<Workspace | null>(null)
  const [loadError, setLoadError] = useState('')
  const [dialog, setDialog] = useState<Modal | null>(null)
  const [dialogError, setDialogError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const dirty = useRef(false)
  const inFlight = useRef(false)
  const toastTimer = useRef<number | undefined>(undefined)
  const project = workspace?.project

  useEffect(() => {
    if (!staffHeaders().Authorization) {
      signInAgain()
      return
    }
    let current = true
    loadWorkspace()
      .then((data) => {
        if (current) setWorkspace(data)
      })
      .catch((e) => {
        if (!current) return
        if (failure(e).status === 401) signInAgain()
        else setLoadError(failure(e).message)
      })
    function beforeUnload(e: BeforeUnloadEvent) {
      if (dirty.current) {
        e.preventDefault()
        e.returnValue = true
      }
    }
    function restore(e: PageTransitionEvent) {
      if (e.persisted) location.reload()
    }
    window.addEventListener('beforeunload', beforeUnload)
    window.addEventListener('pageshow', restore)
    return () => {
      current = false
      window.clearTimeout(toastTimer.current)
      window.removeEventListener('beforeunload', beforeUnload)
      window.removeEventListener('pageshow', restore)
    }
  }, [])
  function toast(message: string) {
    setNotice(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setNotice(''), 3400)
  }
  function show(modal: Modal | null) {
    setDialogError('')
    setDialog(modal)
  }
  function reload() {
    dirty.current = false
    location.reload()
  }
  async function run(operation: () => Promise<void>) {
    if (inFlight.current) return
    inFlight.current = true
    setBusy(true)
    setDialogError('')
    try {
      await operation()
    } catch (e) {
      const { status, message } = failure(e)
      if (dialog) setDialogError(message)
      else show({ type: 'error', message, reload: status === 401 || status === 409 })
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }
  function resolveReport(id: string, decision?: 'review' | 'urgent' | 'safe') {
    void run(async () => {
      const path = '/reports/' + encodeURIComponent(id)
      if (decision) await staffRequest(path+'/triage','PUT',{decision})
      else await staffRequest(path+'/resolve','POST')
      setWorkspace(await loadWorkspace())
      toast(decision ? 'Đã cập nhật đánh giá.' : 'Đã xử lý báo cáo.')
    })
  }
  function createProject(input: Metadata) {
    void run(async () => {
      const created = await staffRequest<Project>('/projects', 'POST', input)
      location.assign('/admin?project=' + encodeURIComponent(created.id))
    })
  }
  function updateProject(next: Project) {
    dirty.current = false
    setWorkspace((previous) =>
      previous
        ? {
            ...previous,
            project: next,
            office: {
              ...previous.office,
              projects: previous.office.projects.map((p) => (p.id === next.id ? next : p)),
            },
          }
        : previous,
    )
  }
  async function transition(current: Project, action: Transition, review?: Review) {
    const next = await staffRequest<Project>(projectPath(current.id) + '/' + action, 'POST', {
      revision: current.revision,
      ...review,
    })
    if (action === 'reject') {
      location.assign('/admin?page=cms')
      return
    }
    updateProject(next)
    show(null)
    toast(messages[action])
    window.requestAnimationFrame(() => {
      window.scrollTo(0, 0)
      document.getElementById('page-heading')?.focus({ preventScroll: true })
    })
  }
  function editProject(action: EditAction, metadata?: Metadata) {
    if (!project) return
    void run(async () => {
      let next = project
      if (metadata && (metadata.title !== next.title || metadata.summary !== next.summary || metadata.topic !== next.topic || JSON.stringify(metadata.education) !== JSON.stringify(next.education))) {
        next = await staffRequest<Project>(projectPath(project.id), 'PUT', {
          revision: project.revision,
          ...metadata,
        })
        updateProject(next)
      }
      if (action === 'submit') await transition(next, 'submit')
      else if (action === 'save') toast('Đã lưu bản nháp.')
      else
        location.assign(
          (action === 'studio' ? '/admin/studio?project=' : '/preview?preview=') +
            encodeURIComponent(project.id),
        )
    })
  }
  function content({ office, page, selected }: Workspace) {
    const create = () => show({ type: 'create' })
    switch (page) {
      case 'home':
        return <Dashboard office={office} onCreate={create} />
      case 'cms':
        return project ? (
          <ProjectDetail
            key={project.id + '-' + project.revision}
            role={office.user.role}
            project={project}
            busy={busy}
            toast={toast}
            onDirty={(value) => {
              dirty.current = value
            }}
            onEdit={editProject}
            onReview={(action, review) => void run(() => transition(project, action, review))}
            onConfirm={(action) => show({ type: 'confirmation', action })}
          />
        ) : (
          <Listing selected={selected} office={office} onCreate={create} />
        )
      case 'operations':
        return <Suspense fallback={<p role="status">Đang tải…</p>}><Operations /></Suspense>
      case 'support':
        return <Support office={office} onResolve={resolveReport} />
      case 'backlog':
        return (
          <Suspense fallback={<p role="status">Đang tải danh sách…</p>}>
            <Backlog />
          </Suspense>
        )
    }
  }
  return (
    <>
      <div className="content-workspace">
        <a className="skip" href="#main">
          Đến nội dung chính
        </a>
      </div>
      <div id="app" aria-busy={busy || undefined}>
        {workspace ? (
          <StaffContext.Provider value={{ office: workspace.office, page: workspace.page, busy }}>
            <AdminLayout>
              <main id="main" className="content-workspace" tabIndex={-1}>
                {content(workspace)}
              </main>
            </AdminLayout>
          </StaffContext.Provider>
        ) : loadError ? (
          <main id="main" className="content-workspace standalone">
            <div className="panel">
              <h1>Không mở được trang</h1>
              <p>{loadError}</p>
              <div className="actions">
                <a className="btn primary" href="/admin">
                  Về tổng quan
                </a>
                <Button action="reload" kind="secondary" onClick={reload}>
                  Thử lại
                </Button>
              </div>
            </div>
          </main>
        ) : (
          <main className="content-workspace standalone" id="main" role="status">
            Đang mở không gian làm việc…
          </main>
        )}
      </div>
      <div className="content-workspace">
        <WorkspaceDialog
          dialog={dialog}
          error={dialogError}
          busy={busy}
          onCreate={createProject}
          onClose={() => show(null)}
          onConfirm={(action) => {
            if (project) void run(() => transition(project, action))
          }}
          reload={reload}
        />
        <div id="toast" role="status" hidden={!notice}>
          {notice}
        </div>
      </div>
    </>
  )
}
