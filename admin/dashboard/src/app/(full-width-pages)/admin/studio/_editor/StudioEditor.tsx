'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { AdminBrand } from '@/components/common/AdminBrand'

export default function StudioEditor() {
  const params = useSearchParams()
  return <StudioSession key={params.toString()} />
}

function StudioSession() {
  const router = useRouter()
  const editor = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<{ message: string; back: string } | null>(null)

  useEffect(() => {
    const root = editor.current
    if (!root) return
    const controller = new AbortController()
    const { signal } = controller

    // React can immediately run cleanup before the first import settles in development.
    void import('./main')
      .then(({ initStudio }) => {
        if (!signal.aborted) return initStudio(root, signal, router)
      })
      .catch((cause: unknown) => {
        if (signal.aborted) return
        controller.abort()
        const project = new URLSearchParams(window.location.search).get('project')
        setError({
          message: cause instanceof Error ? cause.message : 'Hãy tải lại trang và thử lại.',
          back: project ? '/admin?project=' + encodeURIComponent(project) : '/admin',
        })
      })

    return () => controller.abort()
  }, [router])

  if (error) {
    return (
      <div className="studio-editor">
        <main className="project-unavailable">
          <div role="alert">
            <h1>Không thể mở trình biên tập</h1>
            <p>{error.message}</p>
            <Link className="btn purple" href={error.back}>
              {error.back === '/admin' ? 'Về tổng quan' : 'Về thông tin kịch bản'}
            </Link>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div ref={editor} className="studio-editor">
      <header id="bar">
        <AdminBrand studio />
        <div id="studio-actions" />
      </header>
      <div id="layout">
        <aside id="left" />
        <main>
          <nav id="tools" />
          <div id="desk">
            <p role="status">Đang mở kịch bản…</p>
          </div>
        </main>
        <aside id="right" />
      </div>
      <div id="shade" data-do="close-pane" />
      <dialog aria-labelledby="dialog-title" id="popup" />
      <input type="file" id="load" accept=".json,application/json" hidden />
      <div id="toast" role="status" />
    </div>
  )
}
