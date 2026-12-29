// Generated from be/shared by npm run shared:sync.
export interface Features {
  banner: string
  trials: boolean
  billing: boolean
  rewards: boolean
  schools: boolean
}

export const defaults: Features = { banner: '', trials: true, billing: true, rewards: true, schools: true }
export const switches = { trials: 'Lịch trải nghiệm', rewards: 'Thành tích cá nhân', billing: 'Gói gia đình mô phỏng', schools: 'Lớp học thử nghiệm' } as const
export const channels = ['Gia đình, bạn bè','Nhà trường','Mạng xã hội','Tìm kiếm','Khác'] as const

export interface Plan {
  id: string
  name: string
  price: number
  days: number
  benefits: string
  active: boolean
  coupon: string
  discount: number
}
export interface Payment {
  id: string
  plan_id: string
  amount: number
  created_at: string
  expires_at: string
  simulated: boolean
}
export interface Membership {
  plans: Plan[]
  current?: { plan_id: string; renew: boolean; expires_at: string }
  history: Payment[]
}
export const money = (amount: number) => amount.toLocaleString('vi-VN') + ' ₫'
export const amountDue = (plan: Plan, coupon: string) =>
  Math.round(plan.price * (100 - (plan.coupon && plan.coupon === coupon.trim().toUpperCase() ? plan.discount : 0)) / 100)

export interface School {
  id: string
  name: string
  status: 'pending' | 'active' | 'paused'
  expires_at: string
}
export interface Classroom {
  id: string
  name: string
  code: string
  organization_id: string
  members: number
  completed: number | null
  lessons: { title: string; id: string; guide: boolean }[]
}
export interface SchoolView {
  schools: School[]
  classes: Classroom[]
  stories: { id: string; title: string }[]
}
export interface ClassWork {
  id: string
  name: string
  school: string
  owner_id: string
  lessons: Classroom['lessons']
}

export const permissions = {
  editor: { create:'Tạo và nhân bản', edit:'Sửa kịch bản và Studio', archive:'Xóa bản nháp', submit:'Gửi duyệt', topics:'Quản lý chủ đề' },
  reviewer: { approve:'Phê duyệt', changes:'Yêu cầu chỉnh sửa', reject:'Từ chối', triage:'Phân loại báo cáo' },
} as const
export interface RolePolicy { code: string; title:string; blocked:string[]; portal:string }
