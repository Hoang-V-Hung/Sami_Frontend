import { useState } from 'react'
import { report, standalone } from '../../../lib/api/game'
import type { Household } from '@shared/family'
import { reportReasons, supportReasons } from '@shared/family'
import type { Update } from './useFamily'
import { Button } from '../ui/Controls'

export function Report({ story, compact }: { story?: string; compact?: boolean }) {
  const [status, set] = useState<'ready' | 'pending' | 'sent' | 'error'>('ready')
  if (standalone) return null
  const messages = {
    ready: '', pending: 'Đang gửi…', sent: 'Đã gửi báo cáo đến nhóm phụ trách.', error: 'Chưa gửi được. Hãy thử lại.',
  }
  async function submit(reason: string) {
    set('pending')
    try {
      await report(reason, story)
      set('sent')
    } catch { set('error') }
  }
  const actions = <>
    {reportReasons.map(reason => <Button key={reason} kind={compact ? 'text' : 'outline'}
      disabled={status === 'pending' || status === 'sent'} onClick={() => void submit(reason)}>{reason}</Button>)}
    <p role="status">{messages[status]}</p>
  </>
  return compact ? <details><summary>Gửi báo cáo</summary>{actions}</details> : <><h3>Báo cáo cho SAMI</h3>{actions}</>
}

export function Help({ story }: { story?: string }) {
  return <div className="family-form">
    <p>Bạn có thể dừng lại ngay. Hãy tìm người lớn bạn tin tưởng, như bố mẹ, thầy cô hoặc nhân viên tư vấn học đường.</p>
    <p>Nếu lo cho sự an toàn của trẻ ở Việt Nam, hãy gọi <a href="tel:111">111</a> hoặc xem <a href="https://tongdai111.vn/tin/gioi-thieu-ve-tong-dai-quoc-gia-bao-ve-tre-em" target="_blank" rel="noreferrer">Tổng đài bảo vệ trẻ em</a>. SAMI không thay thế chuyên gia hay dịch vụ khẩn cấp.</p>
    <Report story={story}/>
  </div>
}

export function FAQ() {
  return <details><summary>Câu hỏi thường gặp</summary>
    <h3>Chơi thử có cần tài khoản?</h3><p>Không. Hãy cùng phụ huynh xem lưu ý trước khi chơi. Lượt khách không lưu tiến độ.</p>
    <h3>Làm sao để chơi tiếp?</h3><p>Đăng nhập hồ sơ học sinh và chọn truyện đang chơi trong Hành trình.</p>
    <h3>Ai xem được câu trả lời?</h3><p>Các suy nghĩ riêng không được gửi đi. Phụ huynh chỉ thấy tiến độ khi con chọn chia sẻ.</p>
  </details>
}

export function Support({ account, send }: { account: Household; send: Update }) {
  if (account.demo) return <div className="family-unit"><FAQ /></div>
  return <div className="family-unit"><Help /><FAQ />
    <h3>Phản hồi và hỗ trợ</h3>
    <form className="family-inline" onSubmit={e => {
      e.preventDefault()
      void send({ action: 'support', reason: supportReasons[Number(new FormData(e.currentTarget).get('reason'))] })
    }}><label>Chọn nội dung<select name="reason">
      {supportReasons.map((text, i) => (i >= 2 || account.role === 'parent') && <option key={text} value={i}>{text}</option>)}
    </select></label><button className="btn primary">Gửi yêu cầu</button></form>
    {account.tickets.map(t => <p key={t.id}>{t.reason} · {t.resolved ? 'Đã xử lý' : 'Đã tiếp nhận'}</p>)}
  </div>
}
