import { useEffect, useRef, useState } from 'react'
import { ToolButton } from './Controls'

const setting = 'sami.homeMusic'

export function HomeMusic({ src, paused }: { src: string; paused: boolean }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [enabled, setEnabled] = useState(() => {
    try {
      return typeof window !== 'undefined' && localStorage.getItem(setting) === 'on'
    } catch {
      return false
    }
  })
  const [error, setError] = useState(false)

  useEffect(() => {
    const track = audio.current!
    let active = true
    track.volume = 0.2
    function sync() {
      if (!enabled || paused || document.hidden) {
        track.pause()
        return
      }
      void track.play().catch((reason: unknown) => {
        if (!active || (reason instanceof DOMException && reason.name === 'AbortError')) return
        setEnabled(false)
        setError(!(reason instanceof DOMException && reason.name === 'NotAllowedError'))
      })
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      active = false
      document.removeEventListener('visibilitychange', sync)
      track.pause()
    }
  }, [enabled, paused, src])

  function toggle() {
    setError(false)
    setEnabled(!enabled)
    try {
      localStorage.setItem(setting, enabled ? 'off' : 'on')
    } catch {
      // Private browsing may disable local storage.
    }
  }

  return <>
    <audio ref={audio} src={src} loop preload="none" />
    <ToolButton action="home-music" icon={enabled ? 'music' : 'musicOff'} pressed={enabled}
      label={enabled ? 'Tắt nhạc nền' : 'Bật nhạc nền'} onClick={toggle} />
    {error && <span className="music-error" role="status">Chưa phát được nhạc nền. Hãy bật lại để thử.</span>}
  </>
}
