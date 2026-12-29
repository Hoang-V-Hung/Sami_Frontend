// Generated from be/shared by npm run shared:sync.
import type { Topic } from './topics.ts'

export const readerAges: readonly number[] = [10, 11, 12, 13, 14, 15]

export interface Question {
  prompt: string
  choices: string[]
  correct: number
  why: string
}
export interface Lesson {
  goal: string
  notice: string
  reflect: string
  before: Question
  after: Question[]
  exercise: string
}

function question(prompt: string, choices: string[], correct: number, why: string): Question {
  return { prompt, choices, correct, why }
}
export const lessons: Record<Topic, Lesson> = {
  friendship: {
    goal: 'Tôn trọng không gian riêng và mời bạn cùng tham gia.',
    notice: 'Có cảnh bị từ chối và bạn khác muốn xem trang sổ riêng.',
    reflect: 'Nếu một bạn thu mình lại, bạn đoán bạn ấy có thể cảm thấy gì?',
    before: question('Bạn mới chưa vào nhóm. Bạn có thể mở lời thế nào?', ['Vào đây ngay đi!', 'Bạn muốn ngồi cùng không?'], 1, 'Lời mời để bạn tự quyết định.'),
    after: [
      question('Một bạn khép sổ khi có người đến gần. Điều gì có thể đang xảy ra?', ['Bạn muốn giữ riêng một trang.', 'Bạn chắc chắn ghét cả nhóm.'], 0, 'Một cử chỉ có thể có nhiều lý do. Hãy hỏi nhẹ nhàng.'),
      question('Làm sao để bạn tự quyết định chia sẻ?', ['Tự mở sổ giúp bạn.', 'Hỏi trước và chờ câu trả lời.'], 1, 'Bạn có quyền giữ riêng cả khi mọi người rất tò mò.'),
      question('Ở câu lạc bộ có bạn đứng một mình. Bạn thử cách nào?', ['Mời bạn tham gia và để bạn lựa chọn.', 'Kéo bạn vào cho nhanh.'], 0, 'Một lời mời không gây áp lực giúp bạn thấy mình được chào đón.'),
    ],
    exercise: 'Đổi vai người mời và người được mời. Mỗi người thử một cách nói “để lần sau nhé” rồi lắng nghe nhau.',
  },
  emotion: {
    goal: 'Nhận ra dấu hiệu hồi hộp và hỏi bạn cần gì.',
    notice: 'Có tình huống lo lắng khi nói trước nhiều người.',
    reflect: 'Khi phải đứng trước đông người, nhân vật có thể đang cảm thấy gì?',
    before: question('Bạn bỗng nói nhỏ trước giờ biểu diễn. Bạn ấy có thể đang…', ['Hồi hộp', 'Chắc chắn chán cả lớp'], 0, 'Đôi khi ta hồi hộp dù rất thích biểu diễn.'),
    after: [
      question('Bạn siết chặt tờ giấy trước giờ đọc. Cách hiểu nào để ngỏ cho bạn trả lời?', ['Bạn chắc chắn không thích đọc.', 'Có thể bạn đang lo.'], 1, 'Chỉ người trong cuộc mới biết rõ cảm xúc của mình.'),
      question('Câu nào giúp bạn nói điều mình cần?', ['Cậu muốn tớ ngồi cạnh không?', 'Có gì mà sợ!'], 0, 'Hỏi trước khi giúp để bạn có thể đồng ý hoặc từ chối.'),
      question('Trước một trận đấu, bạn nói mình run. Bạn có thể…', ['Cười và bảo bạn đừng run.', 'Hỏi bạn muốn nghỉ hay khởi động cùng.'], 1, 'Hãy cho bạn thời gian và một lựa chọn.'),
    ],
    exercise: 'Mỗi người chọn một cảm xúc của nhân vật. Thử nói một câu có thể giúp nhân vật thấy được lắng nghe.',
  },
  communication: {
    goal: 'Nghe hết ý và hỏi lại trước khi quyết định thay bạn.',
    notice: 'Có cảnh nhân vật bị ngắt lời khi làm việc nhóm.',
    reflect: 'Khi người khác nói thay mình, nhân vật có thể cảm thấy thế nào?',
    before: question('Bạn đang kể dở một ý. Bạn sẽ…', ['Đoán ngay phần cuối.', 'Đợi bạn nói hết.'], 1, 'Đợi một chút để bạn có cơ hội bày tỏ.'),
    after: [
      question('Bạn im lặng khi bị ngắt lời. Có thể bạn đang…', ['Hụt hẫng vì chưa nói hết.', 'Chắc chắn đồng ý.'], 0, 'Im lặng không có nghĩa là đồng ý.'),
      question('Sau khi lỡ cắt lời, câu nào mời bạn tiếp tục?', ['Để tớ tự làm.', 'Xin lỗi, cậu nói tiếp nhé.'], 1, 'Nhường lại lượt nói giúp hai bạn hiểu nhau hơn.'),
      question('Khi chọn trò chơi cho nhóm, làm sao biết mình hiểu đúng?', ['Nhắc lại ý bạn và hỏi có đúng không.', 'Cứ chọn trò mình thích.'], 0, 'Hỏi lại giúp phát hiện điều mình nghe nhầm.'),
    ],
    exercise: 'Một người nêu ý tưởng cho hoạt động cuối tuần. Người kia nhắc lại điều vừa nghe rồi hai người đổi vai.',
  },
}

export interface Education extends Lesson {
  premium?: boolean
  unlockAfter?: number
  minimumAge: number
  minutes: number
}
export function readingMinutes(sceneCount = 6, chapterCount?: number) {
  return chapterCount ? 2 * chapterCount + 1 : Math.max(2, Math.ceil(sceneCount / 2))
}
export function lessonFor(topic: Topic, sceneCount?: number, chapterCount?: number): Education {
  return { ...(lessons[topic] ?? lessons.friendship), minimumAge: readerAges[0], minutes: readingMinutes(sceneCount, chapterCount) }
}
export function validEducation(value: unknown): value is Education {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const info = value as Education
  const text = (s: unknown) => typeof s === 'string' && !!s.trim() && s.length <= 400
  function valid(q: Question) {
    return !!q && typeof q === 'object' && Object.keys(q).length === 4 && text(q.prompt) && text(q.why)
      && Array.isArray(q.choices) && q.choices.length === 2 && q.choices.every(text)
      && (q.correct === 0 || q.correct === 1)
  }
  return Object.keys(info).length === 8 + Number('premium' in info) + Number('unlockAfter' in info)
    && (!('premium' in info) || typeof info.premium === 'boolean')
    && (!('unlockAfter' in info) || [0,1,2,3].includes(info.unlockAfter!))
    && [info.goal, info.notice, info.reflect, info.exercise].every(text)
    && readerAges.includes(info.minimumAge)
    && Number.isInteger(info.minutes) && info.minutes > 0 && info.minutes <= 120
    && valid(info.before) && Array.isArray(info.after) && info.after.length === 3 && info.after.every(valid)
}
