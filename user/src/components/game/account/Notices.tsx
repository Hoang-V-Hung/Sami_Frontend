import type { Household } from '@shared/family'
import type { StoryCard } from '../library/stories'
import { Button } from '../ui/Controls'
import type { Update } from './useFamily'

export function Notices({ account, cards, send }: { account: Household; cards: StoryCard[]; send: Update }) {
  const news = cards.slice(0,5).map(c => ({ id: 'pub:' + c.id + ':' + c.revision, text:'Đã xuất bản · ' + c.title }))
  if (account.role === 'child') {
    if (cards.some(c => c.id === account.suggestion)) news.unshift({ id:'suggest:' + account.suggestion, text:'Bố mẹ đã gửi một gợi ý truyện.' })
    for (const j of account.journeys.filter(j => j.completed)) news.unshift({id:'done:' + j.attempt, text:'Bạn đã hoàn thành · ' + j.title})
  } else {
    if (account.trial?.status === 'confirmed') news.unshift({id:'trial:' + Date.parse(account.trial.date),text:'Lịch thử nghiệm đã được xác nhận.'})
    for (const child of account.children) {
      if (child.invited) news.unshift({id:'invite:' + child.id + ':' + child.invited,text:'Có lời mời trò chuyện từ con.'})
      const last = child.history?.find(j => j.completed)
      if (last) news.unshift({id:'done:' + child.id + ':' + Date.parse(last.at),text:'Con đã hoàn thành một câu chuyện.'})
    }
  }
  for (const t of account.tickets) if (t.resolved) news.unshift({id:'ticket:' + t.id, text:'Yêu cầu ' + t.id.slice(0,6) + ' đã được xử lý.'})
  const shown = news.slice(0, 25)
  const unread = shown.filter(n => !account.seen?.includes(n.id)).map(n => n.id)
  return <details className="family-unit"><summary>Thông báo · {unread.length} chưa đọc</summary>
    {!shown.length && <p>Chưa có thông báo.</p>}
    {shown.map(n => <p key={n.id}>{unread.includes(n.id) && <strong>Mới · </strong>}{n.text}</p>)}
    {!!unread.length && <Button kind="outline" onClick={() => void send({action:'read',ids:unread})}>Đánh dấu đã đọc</Button>}
  </details>
}
