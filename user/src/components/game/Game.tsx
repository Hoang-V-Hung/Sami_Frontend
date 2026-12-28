'use client'

import { useEffect, useState } from 'react'

export default function Game() {
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    void import('./main')
      .then(({ initGame }) => {
        if (!signal.aborted) return initGame(signal)
      })
      .catch(() => {
        if (!signal.aborted) setFailed(true)
      })
    return () => controller.abort()
  }, [])
  return (
    <>
      <a className="skip" href="#main">
        Đến nội dung chính
      </a>
      <div id="root">
        <div className="waiting" role="status">
          {failed ? <a href="/">Chưa mở được Dấu Chân. Bấm để thử lại.</a> : 'Đang mở Dấu Chân…'}
        </div>
      </div>
      <dialog id="modal" aria-labelledby="modal-title" />
      <div id="toast" role="status" aria-live="polite" />
    </>
  )
}
