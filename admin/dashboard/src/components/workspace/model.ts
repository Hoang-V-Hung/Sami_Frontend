import type { kinds } from '@shared/schema.js'
export const roleNames = { editor: 'Biên tập viên', reviewer: 'Kiểm duyệt viên', admin: 'Quản trị viên' }
export const menu = { editor: 'Kịch bản', reviewer: 'Thẩm định', admin: 'Nội dung' }
export const roleIcon = { editor: 'edit', reviewer: 'shield', admin: 'file' } as const
export const states = {
  draft: 'Bản nháp',
  review: 'Chờ kiểm duyệt',
  changes: 'Cần chỉnh sửa',
  approved: 'Đã duyệt',
  published: 'Đã xuất bản',
}
export const checks = [
  'Độ tuổi phù hợp',
  'Mục tiêu giáo dục cảm xúc và xã hội rõ ràng',
  'Các lựa chọn và hệ quả đều dẫn đến kết thúc hợp lệ',
  'Có cảnh báo, cách tạm dừng và bỏ qua',
  'Câu hỏi suy ngẫm không gán nhãn trẻ',
  'Hướng dẫn phụ huynh giữ kín suy nghĩ riêng của trẻ',
]
export const messages = {
  submit: 'Đã gửi kịch bản cho kiểm duyệt viên.',
  approve: 'Đã duyệt. Quản trị viên có thể xuất bản.',
  changes: 'Đã gửi nhận xét cho biên tập viên.',
  publish: 'Đã xuất bản kịch bản.',
  unpublish: 'Đã thu hồi kịch bản.',
  revise: 'Đã mở lại bản nháp để biên tập.',
}
export const confirmations = {
  publish: ['Xuất bản', 'Tất cả người chơi sẽ có thể mở kịch bản này.'],
  unpublish: ['Thu hồi', 'Người chơi sẽ không thể mở kịch bản này cho đến khi bạn xuất bản lại.'],
  revise: ['Mở lại để sửa', 'Kịch bản trở về bản nháp và cần được kiểm duyệt lại trước khi xuất bản.'],
}
export type Role = keyof typeof roleNames
export type Status = keyof typeof states
export type Page = 'home' | 'cms' | 'backlog' | 'support'
export type Metadata = { title: string; summary: string }
export type Review = { note: string; checks: boolean[] }
export type EditAction = 'studio' | 'preview' | 'submit' | 'save'
export type ProjectRow = Metadata & {
  id: string
  status: Status
  sceneCount: number
  updatedAt: string
  note: string
  revision: number
}
export type Script = {
  title: string
  guide: string[]
  casting?: Record<number, { label: string; profile: string; rate: number }>
  scenes: Array<{
    id: number
    title: string
    type: keyof typeof kinds
    question: string
    to: number
    lines: Array<{ who: number; text: string }>
    options: Array<{ text: string; to: number }>
  }>
}
export type Project = ProjectRow & {
  doc: Script
  history: Array<{ actor: string; at: string; action: string; note: string }>
}
export type Report = { id: string; reason: string; resolved: boolean; createdAt: string }
export type Office = { user: { role: Role; name: string }; projects: ProjectRow[]; reports: Report[] }
export type Confirmation = keyof typeof confirmations
export type Transition = keyof typeof messages
export type Modal =
  | { type: 'error'; message: string; reload: boolean }
  | { type: 'create' }
  | { type: 'confirmation'; action: Confirmation }
export function readMetadata(form: HTMLFormElement): Metadata | null {
  const title = form.elements.namedItem('title') as HTMLInputElement
  const summary = form.elements.namedItem('summary') as HTMLTextAreaElement
  if (!title.value.trim() || !summary.value.trim()) {
    const field = title.value.trim() ? summary : title
    field.setCustomValidity('Vui lòng nhập đầy đủ nội dung.')
    field.reportValidity()
    return null
  }
  return { title: title.value.trim(), summary: summary.value.trim() }
}
export function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd').trim()
}
export function formatDate(value: string) {
  return new Date(value).toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}
