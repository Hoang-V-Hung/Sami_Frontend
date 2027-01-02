import { useState } from 'react'
import { amountDue, money, type Membership, type Plan } from '@shared/services'
import { familyRequest } from '../../../lib/api/family'
import { useResource } from '../ui/useResource'
import { ResourceState } from '../ui/ResourceState'
import { Button } from '../ui/Controls'

const date = (iso: string) => new Date(iso).toLocaleDateString('vi-VN')
export default function Plans() {
  const { data, busy, error, load } = useResource<Membership>(familyRequest, 'membership')
  const [order, select] = useState<{ plan: Plan; id: string }>()
  const [coupon, type] = useState('')
  const [message, notify] = useState('')
  const current = data?.current
  const plan = order?.plan
  const valid = !coupon || coupon === plan?.coupon
  return <div className="family-form">
    <ResourceState busy={busy} error={error} retry={() => {select(undefined); void load()}}/>
    <article className="family-note"><strong>Thử gói gia đình · Không thu tiền</strong>
      <p>Giao dịch và gia hạn được mô phỏng. Không cần thẻ hay tài khoản ngân hàng.</p>
      {current && <>
        <p>{data?.plans.find(p => p.id === current.plan_id)?.name ?? current.plan_id} · Đến {date(current.expires_at)}</p>
        {current.renew ? <Button kind="outline" disabled={busy} onClick={async () => {
          if (await load('/cancel','PUT',{})) notify('Đã dừng gia hạn. Bạn vẫn có thể sử dụng đến hết kỳ.')
        }}>Hủy gia hạn</Button> : <p>Đã hủy gia hạn.</p>}
      </>}
    </article>
    {message && <p role="status">{message}</p>}
    {data && !order && <div className="plan-options">{data.plans.map(p => <article key={p.id} className="family-unit">
      <h3>{p.name}</h3><strong>{money(p.price)} · {p.days} ngày</strong>
      <p>{p.benefits}</p>{p.coupon && <p>Nhập {p.coupon} để giảm {p.discount}%.</p>}
      <Button kind={current?.plan_id === p.id ? 'gold' : 'outline'} onClick={() => { notify(''); type(''); select({plan:p,id:crypto.randomUUID()}) }}>
        {current?.plan_id === p.id ? 'Gia hạn thử' : current ? 'Đổi gói' : 'Chọn gói'}</Button>
    </article>)}</div>}
    {order && plan && <section className="family-unit">
      <h3>{plan.name} · Thêm {plan.days} ngày</h3>
      <label>Mã ưu đãi (nếu có)<input value={coupon} maxLength={20} onChange={e => type(e.target.value.trim().toUpperCase())}/></label>
      {!valid && <p role="alert">Mã chưa phù hợp với gói này.</p>}
      <p>Giá mô phỏng <strong>{money(amountDue(plan,coupon))}</strong>. Thời gian mới cộng dồn vào phần còn lại. Có thể hủy gia hạn bất kỳ lúc nào.</p>
      <div className="family-inline"><Button disabled={busy || !valid} onClick={async () => {
        const saved = await load('/simulations','POST',{id:order.id, plan:plan.id, coupon, amount:amountDue(plan,coupon), confirm:true})
        if (saved) { select(undefined); notify('Đã kích hoạt gói thử. Cả gia đình có thể mở thêm truyện.') }
      }}>Xác nhận mô phỏng</Button>
      <Button kind="text" disabled={busy} onClick={() => select(undefined)}>Quay lại</Button></div>
    </section>}
    {data && <section className="family-unit"><h3>Lịch sử giao dịch</h3>
      {!data.history.length && <p>Chưa có giao dịch.</p>}
      {data.history.map(h => <div key={h.id}>{date(h.created_at)} · {h.plan_id} · {money(h.amount)} · {h.simulated ? 'Mô phỏng' : 'Đã thanh toán'}</div>)}
    </section>}
  </div>
}
