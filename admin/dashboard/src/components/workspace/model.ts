import { validEducation, type Education } from '@shared/lessons'
import { defaultTopic, isTopic } from '@shared/topics'
import type { ProjectRow, Report, Stage, StoryInfo } from '@shared/project'
export type { Project, ProjectRow, Report } from '@shared/project'

export const menu = { editor: 'Kịch bản', reviewer: 'Thẩm định', admin: 'Nội dung' }
export const roleIcon = { editor: 'edit', reviewer: 'shield', admin: 'file' } as const
export const states = {
  draft: 'Bản nháp',
  review: 'Chờ kiểm duyệt',
  changes: 'Cần chỉnh sửa',
  approved: 'Đã duyệt',
  published: 'Đã xuất bản',
} satisfies Record<Stage, string>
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
  reject: 'Đã trả phiên bản về bản nháp.',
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
export type Role = keyof typeof menu
export type Status = Stage
export type Page = 'home' | 'cms' | 'backlog' | 'support' | 'operations'
export type Metadata = StoryInfo
export type Review = { note: string; checks: boolean[] }
export type EditAction = 'studio' | 'preview' | 'submit' | 'save'
export type Office = { user: { role: Role; identity?: string; name: string }; projects: ProjectRow[]; reports: Report[] }
export type Confirmation = keyof typeof confirmations
export type Transition = keyof typeof messages
export type Modal =
  | { type: 'error'; message: string; reload: boolean }
  | { type: 'confirmation'; action: Confirmation }

export function canAuthor(role: Role) {
  return role === 'editor' || role === 'admin'
}

export function readMetadata(form: HTMLFormElement): Metadata | null {
  const title = form.elements.namedItem('title') as HTMLInputElement
  const summary = form.elements.namedItem('summary') as HTMLTextAreaElement
  if (!title.value.trim() || !summary.value.trim()) {
    const field = title.value.trim() ? summary : title
    field.setCustomValidity('Vui lòng nhập đầy đủ nội dung.')
    field.reportValidity()
    return null
  }
  const data = new FormData(form)
  const topic = data.get('topic')
  let education: Education | undefined
  if (data.has('goal')) {
    const value = (name: string) => String(data.get(name) ?? '').trim()
    function question(key: string) {
      return { prompt: value(key + 'prompt'), choices: [value(key + 'a'), value(key + 'b')], correct: Number(value(key + 'correct')), why: value(key + 'why') }
    }
    education = { goal: value('goal'), notice: value('notice'), minutes: Number(value('minutes')),
      ...(data.has('premium') && { premium:true }),
      ...(Number(value('unlockAfter')) > 0 && { unlockAfter:Number(value('unlockAfter')) }),
      minimumAge: Number(value('minimumAge')), reflect: value('reflect'), exercise: value('exercise'),
      before: question('before'), after: [0,1,2].map(i => question('after' + i)) }
    if (!validEducation(education)) {
      form.querySelector('details')?.setAttribute('open', '')
      form.reportValidity()
      return null
    }
  }
  return { title: title.value.trim(), summary: summary.value.trim(), education, topic: isTopic(topic) ? topic : defaultTopic }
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
