import { useEffect, useState } from 'react'
import { speechStatus, type SpeechInfo } from './transport'

export function useSpeechInfo() {
  const [info, setInfo] = useState<SpeechInfo>({ message: 'Đang kiểm tra giọng đọc…' })
  useEffect(() => {
    let active = true
    void speechStatus().then(status => {
      if (active) setInfo(status)
    })
    return () => { active = false }
  }, [])
  return info
}
