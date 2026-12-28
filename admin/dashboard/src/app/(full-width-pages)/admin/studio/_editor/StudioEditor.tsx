'use client'

import { useEffect, useRef, useState } from 'react'

export default function StudioEditor() {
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
        if (!signal.aborted) return initStudio(root, signal)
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
  }, [])

  if (error) {
    return (
      <div className="studio-editor">
        <main className="project-unavailable">
          <div role="alert">
            <h1>Không thể mở trình biên tập</h1>
            <p>{error.message}</p>
            <a className="btn purple" href={error.back}>
              Về quản trị
            </a>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div ref={editor} className="studio-editor">
      <header id="bar" />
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
