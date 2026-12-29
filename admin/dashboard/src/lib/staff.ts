const key = '12giay.staff'

export function staffHeaders(): Record<string, string> {
  const token = sessionStorage.getItem(key)
  return token ? { Authorization: 'Bearer ' + token } : {}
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

export async function loginStaff(identity: string, password: string) {
  const { token } = await staffRequest<{ token: string }>('/login', 'POST', { identity, password })
  sessionStorage.setItem(key, token)
}

export async function logoutStaff() {
  try {
    await staffRequest('/logout', 'POST', {})
  } catch (error) {
    // An expired session is already signed out. Keep the token for retries on network errors.
    if (!(error instanceof Error && 'status' in error && error.status === 401)) throw error
  }
  sessionStorage.removeItem(key)
}

export function signInAgain() {
  sessionStorage.removeItem(key)
  const next = location.pathname + location.search
  location.replace('/signin?next=' + encodeURIComponent(next))
}
