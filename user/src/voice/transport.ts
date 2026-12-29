import { sessionToken } from '../lib/api/session'
export function isSpeech(response: Response) {
  const mime = response.headers.get('content-type')?.split(';')[0].trim()
  return mime === 'audio/wav' || mime === 'audio/mpeg'
}

export interface SpeechRequest {
  body: string
  headers: Record<string, string>
  document: boolean
}

export async function fetchSpeech(request: SpeechRequest, signal: AbortSignal, validate = false) {
  if (process.env.NEXT_PUBLIC_STANDALONE === '1' && !request.document) {
    return Response.json({ device: true })
  }
  const { body } = request
  const token = sessionToken()
  const headers = token ? { Authorization: 'Bearer ' + token, ...request.headers } : request.headers
  return fetch('/api/speech', {
    method: 'POST',
    body,
    signal,
    headers: validate ? { ...headers, Prefer: 'validate-only' } : headers,
  })
}

const deviceInfo = {
  device: true,
  message: 'Dùng giọng tiếng Việt đã cài trên thiết bị. Số giọng và âm sắc phụ thuộc vào thiết bị.',
}

export interface SpeechInfo {
  message: string
  voices?: Record<string, string>
  device?: boolean
}

export async function speechStatus(): Promise<SpeechInfo> {
  if (process.env.NEXT_PUBLIC_STANDALONE === '1') return deviceInfo
  try {
    const response = await fetch('/api/speech', { signal: AbortSignal.timeout(4000) })
    if (!response.ok) throw Error()
    const { enabled, mode, voices } = await response.json()
    if (!enabled) return { message: 'Máy chủ chưa bật giọng đọc VieNeu.' }
    if (mode === 'device') return deviceInfo
    if (mode === 'cloud' || mode === 'trial') {
      const message = 'Từng câu thoại được gửi tới VieNeu Cloud để đọc theo vai.'
      return { voices, message: mode === 'trial'
        ? message + ' Khi hết lượt thử, máy sẽ dùng giọng tiếng Việt cài sẵn nếu có.'
        : message }
    }
    return { message: 'VieNeu đọc từng câu theo giọng đã chọn.' }
  } catch {
    return { message: 'Chưa kết nối được máy chủ giọng nói.' }
  }
}
