// Generated from be/shared by npm run shared:sync.
import { actorNames, type Casting } from './model.ts'

// Stable profile IDs keep existing casts usable when changing synthesis engines.
export const profiles = [
  { id: 'narrator', voice: 'Ngọc Linh', tone: 'Nữ miền Bắc · Kể chuyện' },
  { id: 'bacnu', voice: 'Đoan Trang', tone: 'Nữ miền Bắc' },
  { id: 'bacnam', voice: 'Hải Đăng', tone: 'Nam miền Bắc' },
  { id: 'namnam', voice: 'Adam', tone: 'Nam miền Nam' },
  { id: 'trungnu', voice: 'Ngọc Trân', tone: 'Nữ miền Trung' },
  { id: 'namnu', voice: 'Mỹ Duyên', tone: 'Nữ miền Nam · Kể chuyện' },
  { id: 'teacher', voice: 'Ngọc Huyền', tone: 'Nữ miền Bắc' },
  { id: 'trungnam', voice: 'Quang Sơn', tone: 'Nam miền Trung' },
  { id: 'kebac', voice: 'Thiện Minh', tone: 'Nam miền Bắc · Kể chuyện' },
  { id: 'kenam', voice: 'Thái Sơn', tone: 'Nam miền Nam · Kể chuyện' },
].map((profile) => ({ ...profile, name: profile.voice }))
export const voicePreview = 'Chào bạn, chúng mình cùng bắt đầu câu chuyện hôm nay nhé!'
export const roles = [
  { who: -1, label: 'Người kể', defaultId: 'narrator' },
  { who: 0, label: actorNames[0], defaultId: 'bacnam' },
  { who: 1, label: actorNames[1], defaultId: 'namnam' },
  { who: 2, label: actorNames[2], defaultId: 'teacher' },
]
export function voiceRoles(casting?: Casting) {
  if (!casting) return roles
  const extra = Object.keys(casting).map(Number).filter(id => id >= actorNames.length)
  return [...roles, ...extra.map(who => ({
    who, label: 'Nhân vật ' + (who + 1), defaultId: casting[who].profile,
  }))]
}

export const speeds = [0.85, 0.95, 1, 1.05, 1.15]
