'use client'

import { staffRequest, staffHeaders, signInAgain } from '@/lib/staff'
import { useEffect, useState } from 'react'

export default function StudioPreview() {
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    void Promise.all([import('@game/main.js'), import('@/voice/player.js'), staffRequest('')])
      .then(([{ initGame }, voice]) => {
        voice.setVoiceSession(staffHeaders)
        if (!signal.aborted) return initGame(signal, (path: string) => staffRequest(path))
      })
      .catch((error: unknown) => {
        if (!signal.aborted && error instanceof Error && 'status' in error && error.status === 401) {
          signInAgain()
          return
        }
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
