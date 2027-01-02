import { useState } from 'react'
import { avatars, type Household, type ParentView } from '@shared/family'
import { Button } from '../ui/Controls'
import { Icon } from '../ui/Icon'
import type { Update } from './useFamily'

import { pictures } from './useFamily'
export function Profile({ account, send }: { account: Household; send: Update }) {
  const [avatar, pick] = useState(account.avatar)
  const [status, tell] = useState('')
  const [confirm, ask] = useState<'delete' | 'withdraw'>()
  return <div className="family-unit">
    <h3>Hồ sơ · {account.identity}</h3>
    <p>Mã hồ sơ để tra cứu hỗ trợ · {account.id.slice(0,8)}</p>
    {!account.demo && <form className="family-form" onSubmit={async e => {
      e.preventDefault()
      if (await send({ action: 'profile', name: String(new FormData(e.currentTarget).get('name')), avatar })) tell('Đã lưu hồ sơ.')
    }}>
      <label>Biệt danh<input name="name" defaultValue={account.name} required maxLength={24} /></label>
      <div className="family-inline" role="group" aria-label="Ảnh đại diện">
        {avatars.map((a, i) => <button type="button" className="family-face" aria-label={a} key={a} aria-pressed={i === avatar} onClick={() => pick(i)}>
          <Icon name={pictures[i]} />
        </button>)}
      </div>
      <button className="btn primary">Lưu hồ sơ</button>
      <p role="status">{status}</p>
    </form>}
    <h3>Quyền riêng tư</h3>
    {account.role === 'child' && <>
      <label className="setting">Chia sẻ tiến độ với phụ huynh<input type="checkbox" checked={account.shared}
        onChange={e => void send({ action: 'share', enabled: e.target.checked })}/></label>
      <p>Chỉ chia sẻ truyện, chủ đề, thời điểm và mức hoàn thành. Lựa chọn, điểm luyện tập và suy nghĩ của bạn luôn riêng tư.</p>
      {!account.demo && <Button kind="outline" onClick={() => ask('withdraw')}>Ngừng tham gia</Button>}
    </>}
    {!account.demo && (account.deletion ? <p>Đang chờ xử lý yêu cầu xóa dữ liệu.</p> :
      <Button kind="text" onClick={() => ask('delete')}>Yêu cầu xóa dữ liệu</Button>)}
    {confirm && !account.deletion && <div className="family-note">
      <p>{confirm === 'withdraw' ? 'Bạn sẽ đăng xuất và ngừng chia sẻ. Phụ huynh có thể cho phép tham gia lại.'
        : 'SAMI sẽ tiếp nhận yêu cầu xóa hồ sơ' + (account.role === 'child' ? ' và dừng quyền tham gia.' : ' cùng các hồ sơ con.')}</p>
      <div className="actions"><Button onClick={() => void send({ action: confirm })}>Xác nhận</Button>
        <Button kind="text" onClick={() => ask(undefined)}>Hủy</Button></div>
    </div>}
    <label className="setting">Nhận thông báo trong SAMI<input type="checkbox" checked={account.notifications}
      onChange={e => void send({ action: 'notifications', enabled: e.target.checked })}/></label>
    {account.role === 'parent' && account.notifications && <label>Nhắc trò chuyện khi mở SAMI sau giờ này (xóa giờ để tắt)
      <input type="time" value={account.reminder ?? ''} onChange={e => void send({ action: 'reminder', time: e.target.value })}/></label>}
  </div>
}

export function Pilot({ parent, send }: { parent: ParentView; send: Update }) {
  const trial = parent.trial
  const [saved, notify] = useState(false)
  return <>
    <section className="family-unit guided-form">
      <aside>
        <Icon name="clock" size={32}/>
        <h3>Gia đình đồng hành cùng SAMI</h3>
        <p>Đăng ký một buổi thử nghiệm tự nguyện. Kiểm tra lại lịch hẹn tại đây sau khi nhóm phụ trách xác nhận.</p>
      </aside>
      <div className="family-form">
    {trial && <p className="family-note">{new Date(trial.date).toLocaleString('vi-VN')} · {{
      pending: 'Đang chờ xác nhận', confirmed: 'Đã xác nhận', done: 'Đã hoàn thành', cancelled: 'Đã hủy'
    }[trial.status]}{trial.repeat && ' · Đồng ý nhiều buổi'}</p>}
    {trial && ['confirmed', 'pending'].includes(trial.status) ?
      <Button kind="outline" onClick={() => void send({ action: 'cancel-trial' })}>Hủy đăng ký</Button> :
      <form className="family-form" onSubmit={e => {
        e.preventDefault()
        const form = new FormData(e.currentTarget)
        void send({ action: 'trial', date: new Date(String(form.get('date'))).toISOString(), repeat: form.has('repeat'), agree: form.has('agree') })
      }}>
        <label>Lịch mong muốn<input type="datetime-local" required name="date" /></label>
        <label className="check-row"><input type="checkbox" required name="agree"/>Tôi đồng ý tham gia phiên thử nghiệm này.</label>
        <label className="check-row"><input type="checkbox" name="repeat"/>Tôi muốn đồng hành nhiều buổi cùng SAMI.</label>
        <button className="btn primary">Đăng ký thử nghiệm</button>
      </form>}
      </div>
    </section>
    <section className="family-unit">
    <h3>Khảo sát tự nguyện</h3>
    <p>Nếu SAMI có gói gia đình trả phí, bạn có cân nhắc sử dụng không? Câu trả lời này không tạo giao dịch.</p>
    <div className="actions">{(['yes','no','later'] as const).map((value,i) =>
      <Button key={value} kind={parent.intention === value ? 'primary' : 'outline'}
        onClick={async () => notify(!!await send({ action: 'intention', value }))}>{['Có', 'Không', 'Chưa rõ'][i]}</Button>)}</div>
    {saved && <p role="status">Đã ghi nhận ý kiến.</p>}
    </section>
  </>
}
