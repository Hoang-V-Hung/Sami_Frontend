import type { Trial } from '@shared/family'
import type { Role } from '../model'

export const formatCount = new Intl.NumberFormat('vi-VN').format
export const shortCount = new Intl.NumberFormat('vi-VN', { notation: 'compact', maximumFractionDigits: 1 }).format

export type Employee = { identity: string; disabled: boolean; role: Role }
export interface Data {
  users: { id: string; role: 'parent' | 'child'; disabled?: boolean; created: string; deletion?: string }[]
  employees: Employee[]
  trials: (Trial & { id: string })[]
  tickets: { id: string; reason: string; at: string; resolved: boolean }[]
  stats: Record<string, number | string>
  log: { action: string; target: string; actor: string; at: string }[]
}
export type Change = (action: string, id: string, extra?: Record<string,string>) => Promise<boolean>

export const labels: Record<string,string> = {
  'survey-contact': 'Xem liên hệ khảo sát', 'survey-done': 'Đã liên hệ phụ huynh', 'survey-delete': 'Xóa khảo sát',
  export: 'Xuất báo cáo', settings:'Cấu hình', 'role-permissions':'Điều chỉnh quyền', 'report-resolve':'Đóng báo cáo',
  'topic-hide':'Ẩn chủ đề','topic-save':'Lưu chủ đề','class-leave':'Rời lớp','class-consent':'Tham gia lớp',
  simulate:'Mô phỏng giao dịch', 'cancel-renewal':'Tắt gia hạn', archive:'Xóa bản nháp', plan:'Lưu gói',
  'request-delete': 'Yêu cầu xóa', access: 'Đặt lại mật khẩu', register: 'Đăng ký', recover: 'Khôi phục',
  'guardian-consent': 'Đồng ý tham gia', allow: 'Mở lại quyền', withdraw: 'Dừng tham gia', suggest: 'Gợi ý truyện',
  lock: 'Khóa nhân sự', unlock: 'Mở khóa nhân sự', employee: 'Lưu quyền nhân sự', resolve: 'Xử lý yêu cầu',
  confirm: 'Xác nhận lịch', complete: 'Hoàn thành buổi thử', disable: 'Khóa hồ sơ', enable: 'Mở hồ sơ', erase: 'Xóa dữ liệu',
}

export function exportSummary(stats: Data['stats']) {
  const csv = ['Chỉ số,Giá trị', ...Object.entries(stats).map(([label, value]) => label + ',' + value)].join('\r\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob(['\uFEFF',csv], { type: 'text/csv;charset=utf-8' }))
  link.download = 'sami-tong-hop.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
