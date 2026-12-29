import { useState } from 'react'
import { money, type Membership, type Plan } from '@shared/services'
import { useResource } from '@game/ui/useResource'
import { ResourceState } from '@game/ui/ResourceState'
import { staffRequest } from '@/lib/staff'
import { formatDate } from '../model'
import { Button } from '../Controls'

interface Data extends Membership { stats: { revenue: number; paid: number; simulations: number } }
const empty: Plan = {id:'',name:'',price:0,days:30,benefits:'',active:true,coupon:'',discount:0}
const titles = { id:'Mã gói', name:'Tên gói', price:'Giá (đồng)', days:'Số ngày', benefits:'Quyền lợi', coupon:'Mã ưu đãi', discount:'Giảm (%)' } as const

export default function Billing() {
  const {data,busy,error,load} = useResource<Data>(staffRequest,'/billing')
  const [item, edit] = useState<Plan>()
  const [creating, create] = useState(false)
  return <section className="panel stack">
    <h2>Gói và giao dịch</h2>
    <ResourceState busy={busy} error={error} retry={() => void load()}/>
    {data && <>
      <div className="stat-grid">
        <div className="stat">Doanh thu thực<strong className="block text-xl">{money(data.stats.revenue)}</strong></div>
        <div className="stat">Gia đình đã trả tiền<strong className="block text-xl">{data.stats.paid}</strong></div>
        <div className="stat">Giao dịch mô phỏng<strong className="block text-xl">{data.stats.simulations}</strong></div>
      </div>
      {item ? <form className="stack" onSubmit={async e => {
        e.preventDefault()
        if (await load('/plans','PUT',item)) edit(undefined)
      }}>
        {Object.entries(titles).map(([key,label]) => {
          const field = key as keyof typeof titles
          const numeric = typeof item[field] === 'number'
          return <label key={key} className="form-row">{label}
            <input type={numeric ? 'number' : 'text'} required={key !== 'coupon'} min={numeric ? 0 : undefined}
              readOnly={key === 'id' && !creating}
              value={item[field]} onChange={e => edit({...item,[field]:numeric ? Number(e.target.value) :
                key === 'coupon' ? e.target.value.toUpperCase() : e.target.value})}/>
          </label>
        })}
        {creating && data.plans.some(p => p.id === item.id) && <p role="alert">Mã gói đã tồn tại.</p>}
        <label><input type="checkbox" checked={item.active} onChange={e => edit({...item,active:e.target.checked})}/> Hiện trong danh sách gói</label>
        <div className="actions"><button className="btn primary" disabled={busy || (creating && data.plans.some(p => p.id === item.id))}>Lưu gói</button>
          <Button action="cancel" kind="secondary" onClick={() => edit(undefined)}>Hủy</Button></div>
      </form> : <>
        {data.plans.map(p => <div className="list-item" key={p.id}>
          <div className="body"><h3>{p.name}</h3><p>{p.id} · {money(p.price)} · {p.days} ngày · {p.active ? 'Đang mở' : 'Tạm dừng'}</p></div>
          <Button action="edit" kind="secondary" onClick={() => {create(false);edit(p)}}>Chỉnh sửa</Button>
        </div>)}
        <div><Button action="new-plan" onClick={() => {create(true);edit(empty)}}>Thêm gói</Button></div>
      </>}
      <h3>100 giao dịch mới nhất</h3>
      {!data.history.length && <p>Chưa có giao dịch.</p>}
      {data.history.map(h => <div key={h.id} className="list-item"><div className="body">
        <strong>{money(h.amount)} · {h.plan_id}</strong><p>{formatDate(h.created_at)} · {h.id.slice(0,8)}</p></div>
        <span className="chip">{h.simulated ? 'Mô phỏng' : 'Đã thu'}</span></div>)}
    </>}
  </section>
}
