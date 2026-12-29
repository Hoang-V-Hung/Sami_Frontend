import { useState } from 'react'
import { permissions, type RolePolicy } from '@shared/services'
import { useResource } from '@game/ui/useResource'
import { ResourceState } from '@game/ui/ResourceState'
import { staffRequest } from '@/lib/staff'

export default function Permissions() {
  const {data,busy,error,load} = useResource<RolePolicy[]>(staffRequest,'/roles')
  const [message, show] = useState('')
  return <section className="stack">
    <h2>Quyền theo vai trò</h2>
    <p className="meta">Thay đổi có hiệu lực cho mọi tài khoản cùng vai trò. Quyền riêng tư của gia đình và yêu cầu duyệt trước khi xuất bản luôn được giữ nguyên.</p>
    <ResourceState busy={busy} error={error} retry={() => void load()}/>
    {message && <p role="status">{message}</p>}
    <div className="grid gap-4 md:grid-cols-2">{data?.map(({code,title,blocked}) => {
      if (code !== 'reviewer' && code !== 'editor') return null
      const items = permissions[code]
      return <form key={code+blocked.join()} className="panel stack" onChange={() => show('')} onSubmit={async e => {
        e.preventDefault()
        const form = new FormData(e.currentTarget)
        if (await load('/'+code+'/permissions','PUT',{blocked:Object.keys(items).filter(k => !form.has(k))})) show('Đã cập nhật quyền của '+title+'.')
      }}>
        <h3>{title}</h3>
        {Object.entries(items).map(([id,label]) => <label className="flex gap-2" key={id}>
          <input type="checkbox" name={id} defaultChecked={!blocked.includes(id)}/>{label}
        </label>)}
        <button className="btn primary" disabled={busy}>Lưu quyền</button>
      </form>
    })}</div>
  </section>
}
