const key = '12giay.staff'
const rememberedKey = key + '.remembered'

// Only the public ID persists here. The server also requires the matching HttpOnly cookie.
function rememberedId() {
  try {
    return localStorage.getItem(rememberedKey)
  } catch {
    return null
  }
}

function clearSession() {
  if (sessionStorage.getItem(key)) sessionStorage.removeItem(key)
  else if (rememberedId()) localStorage.removeItem(rememberedKey)
}

export function staffHeaders(): Record<string, string> {
  const token = sessionStorage.getItem(key)
  if (token) return { Authorization: 'Bearer ' + token }
  const id = rememberedId()
  return id ? { Authorization: 'Session ' + id } : {}
}

export async function staffRequest<T = unknown>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(path === '/sandbox' ? '/api/studio' : '/api/staff' + path, {
    method,
    cache: 'no-store',
    headers: { ...staffHeaders(), ...(body !== undefined && { 'Content-Type': 'application/json' }) },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  })
  if (response.status === 204 && method === 'DELETE') return undefined as T
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) {
    throw Object.assign(new Error(data?.error || 'Không kết nối được với máy chủ 12 Giây.'), {
      status: response.status,
    })
  }
  return data
}

export async function resumeStaff() {
  const id = rememberedId()
  if (!id || sessionStorage.getItem(key)) return false
  try {
    await staffRequest('/me')
    return rememberedId() === id
  } catch (error) {
    if (error instanceof Error && 'status' in error && error.status === 401 && rememberedId() === id) {
      localStorage.removeItem(rememberedKey)
    }
    return false
  }
}

export async function loginStaff(identity: string, password: string, remember = false) {
  const result = await staffRequest<{ token?: string; sessionId?: string }>('/login', 'POST', {
    identity, password, ...(remember && { remember: true }),
  })
  if (remember && result.sessionId) {
    localStorage.setItem(rememberedKey, result.sessionId)
    sessionStorage.removeItem(key)
    if (await resumeStaff()) return
    throw new Error('Không xác nhận được phiên. Hãy kiểm tra cookie hoặc bỏ chọn Duy trì đăng nhập.')
  }
  if (!result.token) throw new Error('Không nhận được phiên đăng nhập. Vui lòng thử lại.')
  if (rememberedId()) localStorage.removeItem(rememberedKey)
  sessionStorage.setItem(key, result.token)
}

export async function logoutStaff() {
  try {
    await staffRequest('/logout', 'POST', {})
  } catch (error) {
    // An expired session is already signed out. Keep the token for retries on network errors.
    if (!(error instanceof Error && 'status' in error && error.status === 401)) throw error
  }
  clearSession()
}

export function signInAgain() {
  clearSession()
  const next = location.pathname + location.search
  location.replace('/signin?next=' + encodeURIComponent(next))
}
