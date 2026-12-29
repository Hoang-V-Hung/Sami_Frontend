import { describe, expect, it } from 'vitest'
import { listingPath, workspaceRoute } from './loadWorkspace'
import { canAuthor, states, type Office, type Role } from './model'

function route(role: Role, href: string) {
  const office: Office = { user: { role, name: 'SAMI' }, projects: [], reports: [] }
  return workspaceRoute(office, new URL(href, 'http://localhost').searchParams)
}

describe('Điều hướng quản trị', () => {
  it.each(['', ...Object.keys(states)])('đồng bộ danh sách theo bộ lọc "%s"', status => {
    expect(route('editor', listingPath(status))).toMatchObject({ page: 'cms', selected: status })
  })

  it.each([
    ['admin', true],
    ['editor', true],
    ['reviewer', false],
  ] as const)('quyền mở Studio để tạo kịch bản của %s', (role, allowed) => {
    expect(canAuthor(role)).toBe(allowed)
  })

  it('chỉ áp dụng trạng thái hợp lệ cho trang kịch bản', () => {
    expect(route('editor', '?page=cms&status=invalid').selected).toBe('')
    expect(route('editor', '?page=backlog&status=review').selected).toBe('')
    expect(route('reviewer', listingPath('draft')).selected).toBe('')
  })

  it('giữ giới hạn theo vai trò khi dán đường dẫn hoặc dùng nút quay lại', () => {
    expect(route('admin', '?page=operations').page).toBe('operations')
    expect(route('editor', '?page=operations').page).toBe('home')
    expect(route('reviewer', '?page=support').page).toBe('support')
    expect(route('editor', '?page=support').page).toBe('home')
    expect(route('reviewer', '?project=hidden').projectId).toBeUndefined()
    expect(route('editor', '?project=story').projectId).toBe('story')
  })
})
