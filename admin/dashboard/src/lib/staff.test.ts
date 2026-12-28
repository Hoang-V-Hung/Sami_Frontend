import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { loginStaff, logoutStaff, staffHeaders, staffRequest } from './staff'

const request = vi.fn<typeof fetch>()

beforeEach(() => {
  const store = new Map<string, string>()
  vi.stubGlobal('sessionStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
  })
  vi.stubGlobal('fetch', request)
})

afterEach(() => {
  request.mockReset()
  vi.unstubAllGlobals()
})

async function signIn() {
  request.mockResolvedValueOnce(Response.json({ token: 'staff-token' }))
  await loginStaff('bientap', 'demo')
}

describe('Cổng nhân sự', () => {
  it('chỉ gửi thông tin đăng nhập và sử dụng phiên được máy chủ cấp cho Studio', async () => {
    expect(staffHeaders()).toEqual({})
    await signIn()
    const [url, options] = request.mock.calls[0]
    expect(url).toBe('/api/staff/login')
    expect(options?.method).toBe('POST')
    expect(JSON.parse(String(options?.body))).toEqual({ identity: 'bientap', password: 'demo' })

    request.mockResolvedValueOnce(Response.json({}))
    await staffRequest('/sandbox')
    expect(request).toHaveBeenLastCalledWith(
      '/api/studio',
      expect.objectContaining({
        headers: { Authorization: 'Bearer staff-token' },
        cache: 'no-store',
      }),
    )
  })

  it('không cấp quyền nếu sai mật khẩu', async () => {
    request.mockResolvedValueOnce(Response.json({ error: 'Sai mật khẩu' }, { status: 401 }))
    await expect(loginStaff('quantri', 'sai')).rejects.toMatchObject({ status: 401 })
    expect(staffHeaders()).toEqual({})
  })

  it.each([200, 401])('xóa phiên khi đăng xuất kể cả khi phiên hết hạn (%i)', async (status) => {
    await signIn()
    request.mockResolvedValueOnce(Response.json({}, { status }))
    await logoutStaff()
    expect(staffHeaders()).toEqual({})
  })

  it('giữ phiên khi mất kết nối để có thể thử đăng xuất lần nữa', async () => {
    await signIn()
    request.mockRejectedValueOnce(new TypeError('offline'))
    await expect(logoutStaff()).rejects.toThrow('offline')
    expect(staffHeaders()).toEqual({ Authorization: 'Bearer staff-token' })
  })
})
