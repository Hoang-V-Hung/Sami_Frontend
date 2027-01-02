import ServerStatus from './ServerStatus'
import { useState } from 'react'
import { switches, type Features } from '@shared/services'
import { useResource } from '@game/ui/useResource'
import { ResourceState } from '@game/ui/ResourceState'
import { staffRequest } from '@/lib/staff'

export default function Configuration() {
  const {data,busy,error,load} = useResource<Features>(staffRequest,'/settings')
  const [message, notify] = useState('')
  return <><section className="panel stack">
    <h2>Cấu hình trải nghiệm</h2>
      <p className="meta">Phát hành luôn yêu cầu đủ phiếu tâm lý và pháp lý của cùng phiên bản. Không thể tắt quy tắc này.</p>
    <ResourceState busy={busy} error={error} retry={() => void load()}/>
    {data && <form className="stack" onChange={() => notify('')} onSubmit={async e => {
      e.preventDefault()
      const form = new FormData(e.currentTarget)
      const flags = Object.fromEntries(Object.keys(switches).map(k => [k,form.has(k)]))
      if (await load('','PUT',{...flags,banner:form.get('banner')})) notify('Đã cập nhật cài đặt. Mở lại trang gia đình để xem.')
    }}>
      <label className="form-row">Thông báo cho gia đình<input name="banner" maxLength={120} defaultValue={data.banner}/></label>
      {Object.entries(switches).map(([k,name]) => <label key={k} className="flex items-center gap-2">
        <input type="checkbox" name={k} defaultChecked={data[k as keyof typeof switches]}/>{name}
      </label>)}
      <p className="meta">Tắt đăng ký mới vẫn cho phép hủy lịch, dừng gia hạn và rời lớp.</p>
      <div><button disabled={busy} className="btn primary">Lưu cấu hình</button></div>
      {message && <p role="status">{message}</p>}
    </form>}
  </section><ServerStatus/></>
}
