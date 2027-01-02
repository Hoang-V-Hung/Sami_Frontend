'use client'

import { useEffect, useState } from 'react'
import { Modal, Button } from './Controls'
import { Icon } from './Icon'

export function FullscreenButton({ className }: { className: string }) {
  const [full, setFull] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  useEffect(() => {
    const sync = () => setFull(!!document.fullscreenElement)
    sync()
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])
  async function toggle() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      setUnavailable(true)
    }
  }
  const label = full ? 'Thoát toàn màn hình' : 'Toàn màn hình'
  return <>
    <button className={className} data-a="game-full" title={label} aria-label={label} onClick={toggle}>
      <Icon name={full ? 'shrink' : 'expand'} />
    </button>
    {unavailable && <Modal title="Toàn màn hình" close={() => setUnavailable(false)}>
      <p>Trình duyệt chưa hỗ trợ toàn màn hình.</p>
      <Button kind="gold" onClick={() => setUnavailable(false)}>Đóng</Button>
    </Modal>}
  </>
}
