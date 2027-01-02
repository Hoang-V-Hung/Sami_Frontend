// Generated from be/shared by npm run shared:sync.
export const scopes = ['psychology', 'legal'] as const
export type Scope = (typeof scopes)[number]
export const scopeName = { psychology: 'Tâm lý', legal: 'Pháp lý' }
export const criteria = {
  psychology: [
    'Ngôn từ và tình huống phù hợp với độ tuổi',
    'Không ép trẻ tiết lộ trải nghiệm riêng',
    'Các lựa chọn và hệ quả không phán xét trẻ',
    'Có cảnh báo, quyền tạm dừng và bỏ qua',
  ],
  legal: [
    'Có quyền sử dụng hình ảnh, giọng đọc và nội dung',
    'Phụ huynh chủ động đồng ý, trẻ tự quyết định tham gia',
    'Chỉ thu thông tin cần thiết và nêu rõ mục đích',
    'Suy ngẫm riêng không được chia sẻ với người khác',
  ],
} as const

export type Decision = { actor: string; at: string; note: string }
export type Assessment = { revision: number } & Partial<Record<Scope, Decision>>

export function readyToPublish({ assessment, revision, status }: {
  assessment?: Assessment; revision: number; status: string
}) {
  return status === 'approved' && !!assessment && revision === assessment.revision + scopes.length &&
    scopes.every(scope => !!assessment[scope]?.note.trim())
}
