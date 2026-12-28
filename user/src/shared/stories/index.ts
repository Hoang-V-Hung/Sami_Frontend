// Generated from be/shared by npm run shared:sync.
import type { StudioDoc } from '../model.ts'
export const original = {"id":"blue-chair","title":"Chiếc ghế xanh","topic":"friendship","summary":"Một bức vẽ, hai điều chưa nói. Thử nhìn câu chuyện từ cả hai phía.","revision":1,"minutes":8,"chapterCount":3,"roleNames":["Minh","An"],"cover":1} as const
const unavailable = () => Promise.reject(new Error('Chỉ xem thử mẫu trong chế độ phát triển.'))
export const samples = [
  { ...({"id":"demo-feelings","title":"Gọi tên cảm xúc","summary":"An gấp bài thơ ngay trước giờ đọc. Minh muốn giúp, nhưng liệu An đang cần điều gì?","topic":"emotion","cover":2,"chapterCount":3,"roleNames":["Minh","An"],"revision":2} as const), load: process.env.NODE_ENV === "production" ? unavailable : () => import('./demo-feelings.json').then(m => m.default as StudioDoc) },
  { ...({"id":"demo-listen","title":"Lắng nghe để hiểu","summary":"Hai bạn cùng làm báo tường. Minh vừa đặt bút thì An cất hộp màu. Còn điều gì An chưa kịp nói?","topic":"communication","cover":0,"chapterCount":3,"roleNames":["Minh","An"],"revision":2} as const), load: process.env.NODE_ENV === "production" ? unavailable : () => import('./demo-listen.json').then(m => m.default as StudioDoc) },
] as const
