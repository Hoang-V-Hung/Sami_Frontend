import type { Office, Project } from '@/components/workspace/model'
import type { StudioDoc } from '@shared/model'
import type { staffRequest } from '@/lib/staff'
import { valid } from '@shared/schema'

const locked: Record<string, string> = {
  review: 'Kịch bản đang chờ duyệt.',
  approved: 'Kịch bản đã được duyệt.',
  published: 'Kịch bản đã phát hành.',
}

export function projectError(error: unknown) {
  if (!(error instanceof Error)) return 'Không thể mở hoặc lưu kịch bản.'
  if (error.name === 'TimeoutError') return 'Máy chủ phản hồi chậm. Hãy kiểm tra kết nối và thử lại.'
  switch ('status' in error && error.status) {
    case 401:
      return 'Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại trong trang quản trị.'
    case 403:
      return 'Tài khoản của bạn không có quyền chỉnh sửa kịch bản này.'
    case 404:
      return 'Không tìm thấy kịch bản này trong trang quản trị.'
    case 409:
      return 'Kịch bản đã thay đổi trên máy chủ. Tải bản nháp hiện tại về máy trước khi mở lại từ trang quản trị.'
    default:
      return error instanceof TypeError ? 'Hãy kiểm tra kết nối và thử lại.' : error.message
  }
}

// Keep the revision in this editor session. A stale tab must never overwrite
// a more recent save or an approval from the administration screen.
export async function loadProject(id: string, request: typeof staffRequest, office?: Office) {
  if (!/^[\w-]+$/.test(id)) throw Error('Đường dẫn kịch bản không hợp lệ.')
  const path = '/projects/' + encodeURIComponent(id)
  const { user } = office ?? await request<Office>('')
  if (!['editor', 'admin'].includes(user?.role)) {
    throw Error('Chỉ biên tập viên và quản trị viên được chỉnh sửa kịch bản.')
  }
  const record = await request<Project>(path)
  if (!['draft', 'changes'].includes(record.status)) {
    throw Error(locked[record.status] || 'Kịch bản hiện không thể chỉnh sửa.')
  }
  if (
    record.id !== id ||
    !Number.isSafeInteger(record.revision) ||
    record.revision < 1 ||
    !valid(record.doc)
  ) {
    throw Error('Dữ liệu kịch bản không hợp lệ. Hãy kiểm tra lại từ trang quản trị.')
  }

  const project = {
    id,
    revision: record.revision,
    note: record.status === 'changes' ? record.note : '',
    async save(doc: StudioDoc) {
      const saved = await request<Project>(path, 'PUT', { doc, revision: project.revision })
      if (saved.id !== id || !Number.isSafeInteger(saved.revision) || saved.revision <= project.revision) {
        throw Error('Chưa xác nhận được phiên bản đã lưu. Hãy tải bản nháp trước khi rời trang.')
      }
      project.revision = saved.revision
    },
  }
  return { doc: record.doc, status: 'saved' as const, project }
}

export type ProjectSession = Awaited<ReturnType<typeof loadProject>>['project']
