// Generated from be/shared by npm run shared:sync.
export const commentLimit = 500
export const ratings = ['Chưa thích', 'Bình thường', 'Rất thích'] as const
export const highlights = {
  story: 'Cốt truyện', characters: 'Nhân vật', art: 'Hình ảnh', voice: 'Giọng đọc', choices: 'Các lựa chọn',
}

export interface Contact {
  channel: 'email'
  value: string
}

export interface Survey {
  rating?: number
  comment?: string
  highlight?: keyof typeof highlights
  contact?: Contact & { consent: true }
}
