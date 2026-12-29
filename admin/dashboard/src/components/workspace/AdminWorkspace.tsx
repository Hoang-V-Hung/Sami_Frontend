'use client'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { staffRequest } from '@/lib/staff'
import { StaffContext } from '@/context/StaffContext'
import AdminLayout from '@/layout/AdminLayout'
import { Button } from './Controls'
import { Dashboard } from './views/Dashboard'
import { Listing } from './views/Listing'
import { Support } from './views/Support'
import { failure, projectPath, type Workspace } from './loadWorkspace'
import { useWorkspace } from './useWorkspace'
import { useWorkspaceNavigation } from './useWorkspaceNavigation'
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
  const { workspace, project, projectError, loadError, refresh, updateProject, reload } = useWorkspace()
  const { setDirty, navigate } = useWorkspaceNavigation()
  const [dialog, setDialog] = useState<Modal | null>(null)
  const [dialogError, setDialogError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const inFlight = useRef(false)
  const toastTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  function toast(message: string) {
    setNotice(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setNotice(''), 3400)
  }
  function show(modal: Modal | null) {
    setDialogError('')
    setDialog(modal)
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
      await refresh()
      toast(decision ? 'Đã cập nhật đánh giá.' : 'Đã xử lý báo cáo.')
    })
  }
  function createProject(input: Metadata) {
    void run(async () => {
      const created = await staffRequest<Project>('/projects', 'POST', input)
      show(null)
      navigate('/admin?project=' + encodeURIComponent(created.id))
      void refresh()
    })
  }
  async function transition(current: Project, action: Transition, review?: Review) {
    const next = await staffRequest<Project>(projectPath(current.id) + '/' + action, 'POST', {
      revision: current.revision,
      ...review,
    })
    setDirty(false)
    show(null)
    if (action === 'reject') {
      navigate('/admin?page=cms', true)
      void refresh()
      return
    }
    updateProject(next)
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
        setDirty(false)
        updateProject(next)
      }
      if (action === 'submit') await transition(next, 'submit')
      else if (action === 'save') toast('Đã lưu bản nháp.')
      else
        navigate(
          (action === 'studio' ? '/admin/studio?project=' : '/preview?preview=') +
            encodeURIComponent(project.id),
        )
    })
  }
  function content({ office, page, selected, projectId }: Workspace) {
    const create = () => {
      if (office.user.role === 'editor') navigate('/admin/studio?new=1')
      else show({ type: 'create' })
    }
    switch (page) {
      case 'home':
        return <Dashboard office={office} onCreate={create} />
      case 'cms':
        if (projectId && !project) {
          return projectError ? (
            <section className="panel" role="alert">
              <p>{projectError}</p>
              <Button action="retry" onClick={reload}>Thử lại</Button>
            </section>
          ) : <p role="status">Đang mở kịch bản…</p>
        }
        return project ? (
          <ProjectDetail
            key={project.id + '-' + project.revision}
            role={office.user.role}
            project={project}
            busy={busy}
            toast={toast}
            onDirty={setDirty}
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
          <StaffContext.Provider value={{ office: workspace.office, page: workspace.page, selected: workspace.selected, busy, navigate, refresh }}>
            <AdminLayout>
              <main id="main" className="content-workspace" tabIndex={-1}>
                {loadError && <p role="alert" className="error">{loadError} <button className="text-btn" onClick={() => void refresh()}>Thử lại</button></p>}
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
          reload={() => {
            setDirty(false)
            show(null)
            reload()
          }}
        />
        <div id="toast" role="status" hidden={!notice}>
          {notice}
        </div>
      </div>
    </>
  )
}
