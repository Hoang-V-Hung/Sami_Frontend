import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getPublished, listPublished, loadFamily, loginDemo, report, syncFamily } from './game'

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
    await expect(loginDemo('be.minh', 'sai')).rejects.toThrow('Sai mật khẩu')
    const [url, options] = request.mock.calls[0]
    expect(url).toBe('/api/login')
    expect(JSON.parse(options.body)).toEqual({ identity: 'be.minh', password: 'sai' })
  })

  it('không đồng bộ lựa chọn hoặc câu trả lời riêng của trẻ', async () => {
    const flags = { shared: true, done: true, consent: true }
    request.mockResolvedValueOnce(Response.json({})).mockResolvedValueOnce(Response.json(flags))
    const fail = vi.fn()
    await syncFamily({ ...flags, choice: 1, answers: ['B'], dialogue: 'Riêng tư' }, fail)
    expect(await loadFamily()).toEqual(flags)
    const [url, options] = request.mock.calls[0]
    expect(url).toBe('/api/family')
    expect(options.method).toBe('PUT')
    expect(JSON.parse(options.body)).toEqual(flags)
    expect(fail).not.toHaveBeenCalled()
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
