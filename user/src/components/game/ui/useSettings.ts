import { useState, useEffect } from 'react'
export const labels = {
  voice: 'Tự đọc lời kể và lời thoại',
  balloons: 'Bong bóng lời thoại',
  print: 'Hiện lần lượt từng từ',
  sound: 'Âm thanh khi bấm',
  type: 'Chữ lớn trong câu chuyện',
  calm: 'Giảm chuyển động',
}
export type Settings = Record<keyof typeof labels, boolean>

export function useSettings() {
  const [values, set] = useState<Settings>({
    voice: true,
    balloons: true,
    print: true,
    sound: false,
    type: false,
    calm: false,
  })
  const [open, show] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => set((v) => ({ ...v, calm: query.matches }))
    const raf = requestAnimationFrame(sync)
    query.addEventListener('change', sync)
    return () => {
      cancelAnimationFrame(raf)
      query.removeEventListener('change', sync)
    }
  }, [])
  useEffect(() => {
    const classes = document.documentElement.classList
    classes.toggle('quiet', values.calm)
    classes.toggle('large', values.type)
    return () => classes.remove('quiet', 'large')
  }, [values.calm, values.type])
  useEffect(() => {
    if (!values.sound) return
    let audio: AudioContext | undefined
    function click(event: MouseEvent) {
      if (!(event.target instanceof Element && event.target.closest('button'))) return
      audio ??= new AudioContext()
      const a = audio
      const n = Math.floor(a.sampleRate * 0.062),
        buf = a.createBuffer(1, n, a.sampleRate),
        data = buf.getChannelData(0)
      for (let i = 0; i < n; i++) data[i] = (Math.random() - 0.5) * Math.exp((-6 * i) / n) * 0.4
      let source = a.createBufferSource(),
        f = a.createBiquadFilter()
      source.buffer = buf
      f.type = 'bandpass'
      f.Q.value = 1.9
      f.frequency.value = 1250
      source.connect(f)
      f.connect(a.destination)
      source.start()
    }
    document.addEventListener('click', click)
    return () => {
      document.removeEventListener('click', click)
      void audio?.close()
    }
  }, [values.sound])
  function toggle(key: keyof Settings) {
    set((prev) => ({ ...prev, [key]: !prev[key] }))
  }
  return { values, open, show, toggle }
}
export type Preferences = ReturnType<typeof useSettings>
