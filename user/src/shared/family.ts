// Generated from be/shared by npm run shared:sync.
import type { Topic } from './topics.ts'

export type Role = 'child' | 'parent'
export type Answer = 'yes' | 'no' | 'later'
export const safetyReason = 'Nội dung chưa phù hợp'
export const reportReasons = [safetyReason, 'Lỗi khi chơi', 'Cần hỗ trợ khác']
export const obstacles = ['Chưa có thời gian', 'Con chưa muốn', 'Chưa biết mở lời', 'Lý do khác'] as const
export const supportReasons = ['Cần hỗ trợ tài khoản', 'Cần hướng dẫn sử dụng', 'Góp ý về nội dung', 'Trải nghiệm thuận tiện', 'Thao tác còn khó'] as const
export const avatars = ['Máy bay', 'Quyển sách', 'Trái tim', 'Tay cầm'] as const

export interface Reader {
  id: string
  identity: string
  name: string
  avatar: number
  deletion?: string
}
export interface Activity {
  story: string
  at: string
  discussed: boolean
  obstacle?: typeof obstacles[number]
  useful?: Answer
  easy?: Answer
  again?: Answer
}
export interface RecordSummary {
  story: string
  title: string
  topic: Topic
  at: string
  completed: number
  active: boolean
}
export interface Journey extends RecordSummary {
  revision: number
  path: string
  attempt: string
  before?: boolean
  score?: number
  total?: number
}
export interface Student extends Reader {
  age: number
  consent: boolean
  shared: boolean
  invited?: string
  history?: RecordSummary[]
  suggestion?: string
}
export interface Trial {
  date: string
  repeat: boolean
  status: 'pending' | 'confirmed' | 'done' | 'cancelled'
}
interface Common extends Reader {
  demo?: boolean
  saved: string[]
  notifications: boolean
  seen?: string[]
  tickets: { id: string; reason: string; at: string; resolved: boolean }[]
}
export interface ParentView extends Common {
  role: 'parent'
  children: Student[]
  interest?: Topic
  activities: Activity[]
  trial?: Trial
  intention?: Answer
  reminder?: string
}
export interface ChildView extends Common {
  role: 'child'
  age: number
  shared: boolean
  consent: boolean
  invited?: string
  suggestion?: string
  journeys: Journey[]
}
export type Household = ParentView | ChildView
export interface Access { token: string; profile: Household; recovery?: string }

export type Action =
  | { action: 'profile'; name: string; avatar: number }
  | { action: 'child'; name: string; age: number; identity: string; password: string; guardian: boolean }
  | { action: 'access'; child: string; password: string }
  | { action: 'consent'; child: string; allow: boolean }
  | { action: 'read'; ids: string[] }
  | { action: 'withdraw' }
  | { action: 'share' | 'notifications'; enabled: boolean }
  | { action: 'delete'; child?: string }
  | { action: 'invite' | 'save' | 'guide'; story: string }
  | { action: 'suggest'; child: string; story: string }
  | { action: 'interest'; topic: Topic }
  | { action: 'activity'; data: Omit<Activity, 'at'> }
  | { action: 'reminder'; time: string }
  | { action: 'support'; reason: typeof supportReasons[number] }
  | { action: 'trial'; date: string; repeat: boolean; agree: boolean }
  | { action: 'cancel-trial' }
  | { action: 'intention'; value: Answer }
  | { action: 'begin'; story: string; assent: boolean; before?: boolean; revision: number }
  | { action: 'resume'; story: string; attempt: string }
  | { action: 'progress'; story: string; attempt: string; path: string }
  | { action: 'quiz'; story: string; attempt: string; score: number; total: number }
