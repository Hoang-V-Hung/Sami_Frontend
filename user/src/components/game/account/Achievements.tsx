import type { Journey } from '@shared/family'
import { Icon, type IconName } from '../ui/Icon'

function milestones(journeys: Journey[]) {
  const completed = journeys.filter(j => j.completed > 0)
  const themes = new Set(completed.map(j => j.topic)).size
  const replays = completed.filter(j => j.completed > 1).length
  const points = completed.length * 20 + replays * 5
  const badges: [IconName, string, string, boolean][] = [
    ['plane','Bước đầu tiên','Hoàn thành một truyện', completed.length > 0],
    ['heart','Đổi góc nhìn','Chơi trọn một truyện lần thứ hai', replays > 0],
    ['book','Nhà khám phá','Thử hai chủ đề khác nhau', themes >= 2],
    ['controller','Bạn đồng hành','Hoàn thành ba truyện', completed.length >= 3],
  ]
  return {points, level:1+Math.floor(points / 40), badges}
}

export function Achievements({ journeys }: { journeys: Journey[] }) {
  const { points, level, badges } = milestones(journeys)
  return <div className="family-form">
    <div className="journey-pass">
      <div><div className="kicker">Cấp {level}</div><h3>{points} điểm khám phá</h3></div>
      <div><progress aria-label="Tiến độ lên cấp" value={points % 40} max={40}/>
        <small>Còn {40 - points % 40} điểm đến cấp {level + 1}</small></div>
    </div>
    <p>Mỗi truyện mới mang lại 20 điểm khi bạn chơi hết. Hoàn thành lần hai nhận thêm 5 điểm. Bạn cứ đi theo nhịp của mình.</p>
    <div className="family-columns">{badges.map(([icon,title,task,earned]) =>
      <article className={'medal' + (earned ? ' earned' : '')} key={title}>
        <span><Icon name={icon} size={29}/></span>
        <div><small>{earned ? 'Đã nhận' : 'Nhiệm vụ'}</small><h3>{title}</h3><p>{task}</p></div>
      </article>)}</div>
  </div>
}
