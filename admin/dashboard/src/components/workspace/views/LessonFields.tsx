import { AgeOptions } from '@game/ui/Controls'
import { lessonFor, type Question } from '@shared/lessons'
import type { Topic } from '@shared/topics'
import type { Project } from '../model'

function Text({ name, label, value }: { name: string; label: string; value: string }) {
  return <div className="form-row"><label htmlFor={name}>{label}</label>
    <input id={name} name={name} required maxLength={400} pattern=".*\S.*" defaultValue={value}/></div>
}
function Quiz({ id, item }: { id: string; item: Question }) {
  return <>
    <Text name={id+'prompt'} label="Câu hỏi" value={item.prompt}/>
    <Text name={id+'a'} label="Phương án A" value={item.choices[0]}/>
    <Text name={id+'b'} label="Phương án B" value={item.choices[1]}/>
    <div className="form-row"><label htmlFor={id}>Đáp án gợi ý</label>
      <select id={id} name={id+'correct'} defaultValue={item.correct}>
        <option value="0">A</option><option value="1">B</option>
      </select>
    </div>
    <Text name={id+'why'} label="Giải thích" value={item.why}/>
  </>
}
export function LessonFields({ value, topic, locked = false }: { value: Project; topic: Topic; locked?: boolean }) {
  const info = value.topic === topic && value.education ? value.education :
    lessonFor(topic, value.sceneCount, value.doc.chapters?.length)
  return <details id="lessons" className="scene mt-4">
    <summary>Mục tiêu, lưu ý và bài luyện tập</summary>
    <fieldset className="lesson-details min-w-0 py-3" key={topic} disabled={locked}>
      <p className="meta mb-3">Kiểm tra từng câu theo nội dung truyện. Đổi chủ đề sẽ nạp bộ câu hỏi gợi ý mới.</p>
      <div className="form-row"><label htmlFor="minimumAge">Tuổi tối thiểu (tối đa 15 tuổi)</label>
        <select id="minimumAge" name="minimumAge" defaultValue={info.minimumAge}>
          <AgeOptions/>
        </select>
      </div>
      <div className="form-row"><label htmlFor="minutes">Thời lượng dự kiến (phút)</label>
        <input id="minutes" name="minutes" required type="number" min={1} max={120} defaultValue={info.minutes}/></div>
      <div className="form-row"><label htmlFor="unlockAfter">Điều kiện mở cho học sinh</label>
        <select name="unlockAfter" id="unlockAfter" defaultValue={info.unlockAfter ?? 0}>
          <option value="0">Mở ngay</option>
          {[1,2,3].map(n => <option value={n} key={n}>Đã hoàn thành {n} truyện khác</option>)}
        </select></div>
      <label className="flex items-center gap-2 py-3"><input type="checkbox" name="premium" defaultChecked={info.premium}/>
        Dành cho gói gia đình</label>
      <Text name="goal" label="Mục tiêu giáo dục" value={info.goal}/>
      <Text name="notice" label="Lưu ý nội dung" value={info.notice}/>
      <Text name="reflect" label="Câu hỏi suy ngẫm" value={info.reflect}/>
      <Text name="exercise" label="Hoạt động gia đình" value={info.exercise}/>
      <details className="quiz-card"><summary>Trước khi chơi</summary>
        <Quiz id="before" item={info.before}/>
      </details>
      {info.after.map((item, i) => <details key={i} className="quiz-card">
        <summary>Sau khi chơi · Câu {i+1}</summary><Quiz id={'after'+i} item={item}/>
      </details>)}
    </fieldset>
  </details>
}
