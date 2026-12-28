import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getPublished, listPublished, report } from './game'

import { changeFamily, signIn } from './family'

const request = vi.fn()

beforeEach(() => {
  vi.stubGlobal('fetch', request)
})

afterEach(() => {
  vi.unstubAllGlobals()
  request.mockReset()
})

describe('Cổng người chơi', () => {
  it('chỉ lấy truyện từ danh mục công khai', async () => {
    const item = { id: 'truyen 1', title: 'Chuyện lớp mình' }
    request.mockResolvedValueOnce(Response.json([item])).mockResolvedValueOnce(Response.json(item))
    expect(await listPublished()).toEqual([item])
    expect(await getPublished(item.id)).toEqual(item)
    expect(request.mock.calls.map(([url]) => url)).toEqual(['/api/published', '/api/published/truyen%201'])
  })

  it('đăng nhập theo tài khoản gia đình và trả thông báo từ API', async () => {
    request.mockResolvedValueOnce(Response.json({ error: 'Sai mật khẩu' }, { status: 401 }))
    await expect(signIn('login', { identity: 'be.minh', password: 'sai' })).rejects.toThrow('Sai mật khẩu')
    const [url, options] = request.mock.calls[0]
    expect(url).toBe('/api/login')
    expect(JSON.parse(options.body)).toEqual({ identity: 'be.minh', password: 'sai' })
  })

  it('đăng ký phụ huynh và tạo học sinh bằng phiên phụ huynh', async () => {
    const parent = { name: 'Mẹ Na', identity: 'me-na', password: 'test-password', guardian: true }
    const child = { name: 'Na', identity: 'hoc-sinh-na', password: 'sample-child', age: 12, guardian: true }
    request.mockResolvedValueOnce(Response.json({ token: 'parent' })).mockResolvedValueOnce(Response.json({ children: [] }))
    const { token } = await signIn('register', parent)
    await changeFamily(token, { action: 'child', ...child })
    const [[register, signup], [children, add]] = request.mock.calls
    expect([register, signup.method, JSON.parse(signup.body)]).toEqual(['/api/family/register', 'POST', parent])
    expect([children, add.method, JSON.parse(add.body)]).toEqual(['/api/family/children', 'POST', child])
    expect(add.headers.Authorization).toBe('Bearer parent')
  })

  it('sends the session only in the header and shares only the chosen flag', async () => {
    request.mockResolvedValueOnce(Response.json({}))
    await changeFamily('test-token', { action: 'share', enabled: true })
    const [url, options] = request.mock.calls[0]
    expect(url).toBe('/api/family')
    expect(options.headers.Authorization).toBe('Bearer test-token')
    expect(JSON.parse(options.body)).toEqual({ action: 'share', enabled: true })
  })

  it('chỉ gửi lý do báo cáo đã chọn', async () => {
    request.mockResolvedValueOnce(Response.json({ ok: true }))
    await report('Lỗi khi chơi')
    const [url, options] = request.mock.calls[0]
    expect(url).toBe('/api/reports')
    expect(options.method).toBe('POST')
    expect(JSON.parse(options.body)).toEqual({ reason: 'Lỗi khi chơi' })
  })
})
