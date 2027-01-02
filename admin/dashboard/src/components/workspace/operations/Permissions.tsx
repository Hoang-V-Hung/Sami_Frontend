import { useState } from 'react'
import { permissions, type RolePolicy } from '@shared/services'
import { useResource } from '@game/ui/useResource'
import { ResourceState } from '@game/ui/ResourceState'
import { Icon } from '@game/ui/Icon'
import { staffRequest } from '@/lib/staff'

type Policy = RolePolicy & { code: keyof typeof permissions }

function RoleForm({ policy, busy, save }: {
  policy: Policy; busy: boolean; save: (blocked: string[]) => Promise<void>
}) {
  const { code, title, blocked } = policy
  const [draft, update] = useState(blocked)
  const [preview, show] = useState(false)
  const items = Object.entries(permissions[code])
  const changes = items.filter(([id]) => draft.includes(id) !== blocked.includes(id))
  return <section className="panel stack">
    <h3>{title}</h3>
    {items.map(([id,label]) => <label className="flex gap-2" key={id}>
      <input type="checkbox" name={id} disabled={busy || preview} checked={!draft.includes(id)}
        onChange={e => update(e.target.checked ? draft.filter(n => n !== id) : [...draft, id])}/>{label}
    </label>)}
    <div className="flex items-center gap-2 text-sm"><Icon name="lock" size={18}/>Đọc suy ngẫm riêng · Luôn khóa</div>
    {preview && <div className="notice" role="status">
      <Icon name="shield"/>
      <div><b>Áp dụng cho mọi tài khoản {title.toLowerCase()}</b>
        {changes.map(([id,label]) => <p key={id}>{draft.includes(id) ? 'Thu hồi' : 'Cấp'} · {label}</p>)}
      </div>
    </div>}
    <div className="actions">
      <button className="btn secondary" disabled={busy || !changes.length}
        onClick={() => { update(blocked); show(false) }}>Hủy thay đổi</button>
      {preview
        ? <button className="btn primary" disabled={busy} onClick={() => void save(draft)}>Xác nhận lưu quyền</button>
        : <button className="btn primary" disabled={busy || !changes.length} onClick={() => show(true)}>Xem trước ảnh hưởng</button>}
    </div>
  </section>
}

export default function Permissions() {
  const {data,busy,error,load} = useResource<RolePolicy[]>(staffRequest,'/roles')
  const [message, show] = useState('')
  return <section className="stack" onChange={() => show('')}>
    <h2>Quyền theo vai trò</h2>
    <p className="meta">Suy ngẫm riêng của trẻ luôn được giữ kín, kể cả với quản trị viên. Chỉ quản trị viên được phát hành bản đã thông qua cả hai phạm vi.</p>
    <ResourceState busy={busy} error={error} retry={() => void load()}/>
    {message && <p role="status">{message}</p>}
    <div className="grid gap-4 md:grid-cols-2">
      {data?.filter((p): p is Policy => p.code === 'reviewer' || p.code === 'editor').map(policy =>
        <RoleForm key={policy.code + policy.blocked.join()} policy={policy} busy={busy} save={async blocked => {
          show('')
          if (await load('/'+policy.code+'/permissions','PUT',{blocked})) show('Đã cập nhật quyền của '+policy.title+'.')
        }}/>)}
    </div>
  </section>
}
