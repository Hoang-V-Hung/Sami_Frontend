import { WorkspaceLink } from '@/components/workspace/WorkspaceLink'
import { useState } from 'react'
import type { SchoolView } from '@shared/services'
import { useResource } from '@game/ui/useResource'
import { ResourceState } from '@game/ui/ResourceState'
import { staffRequest } from '@/lib/staff'
import { Button } from '../Controls'
import { formatDate } from '../model'

export default function Schools() {
  const [now] = useState(() => Date.now())
  const { data, busy, error, load } = useResource<SchoolView>(staffRequest,'/schools')
  const add = (label:string,path:string) => <form className="actions" onSubmit={async e => {
    e.preventDefault()
    const form = e.currentTarget
    if (await load(path,'POST',{name:new FormData(form).get('name')})) form.reset()
  }}>
    <input required name="name" maxLength={80} placeholder={label} aria-label={label}/>
    <button className="btn secondary">{label}</button>
  </form>
  return <fieldset className="stack" disabled={busy}>
    <ResourceState error={error} busy={busy} retry={() => void load()}/>
    <article className="panel stack">
      <h2>Trường và lớp học</h2>
      <p className="meta">Quản trị viên vận hành lớp thử nghiệm. Chỉ gửi mã lớp cho phụ huynh. Kết quả tổng hợp hiển thị khi có ít nhất 5 hồ sơ.</p>
      {add('Đăng ký trường','')}
    </article>
    {data?.schools.map(s => {
      const classes = data.classes.filter(c => c.organization_id === s.id)
      const active = s.status === 'active' && new Date(s.expires_at).getTime() > now
      return <article key={s.id} className="panel stack">
        <h3>{s.name} · {classes.length} lớp</h3>
        <p>{active ? 'Hiệu lực đến ' + formatDate(s.expires_at) : s.status === 'pending' ? 'Chờ duyệt' : 'Đang đóng'}</p>
        <form className="actions" onSubmit={e => {
          e.preventDefault()
          void load('/'+s.id+'/license','PUT',{days:Number(new FormData(e.currentTarget).get('days')),status:'active'})
        }}>
          <label>Số ngày kể từ hôm nay <input name="days" type="number" required min={1} max={730} defaultValue={90}/></label>
          <button className="btn secondary">{active ? 'Đặt lại thời hạn' : 'Duyệt và cấp phép'}</button>
          {active && <Button action="pause" kind="danger" onClick={() => void load('/'+s.id+'/license','PUT',{days:1,status:'paused'})}>Tạm dừng</Button>}
        </form>
        {active && add('Thêm lớp','/'+s.id+'/classes')}
        {active && classes.map(c => {
          const path='/classes/'+c.id+'/assignments'
          return <section key={c.id} className="panel stack">
            <h3>{c.name} · {c.members} hồ sơ</h3>
            <p>Mã mời <strong>{c.code}</strong> · {c.completed === null ? 'Chưa đủ mẫu' : c.completed + ' học sinh đã hoàn thành ít nhất một truyện được giao'}</p>
            {c.lessons.map(l => <div className="list-item" key={l.id}>
              <div className="body"><strong>{l.title}</strong><p>{l.guide ? 'Kèm hướng dẫn phụ huynh' : 'Truyện nhập vai'}</p></div>
              <WorkspaceLink className="text-btn" href={'/preview?preview='+encodeURIComponent(l.id)}>Trình chiếu</WorkspaceLink>
              <Button action="remove" kind="secondary" onClick={() => void load(path,'PUT',{project:l.id,guide:false,remove:true})}>Gỡ khỏi lớp</Button>
            </div>)}
            {data.stories.length ? <form className="actions" onSubmit={e => {
              e.preventDefault()
              const form = new FormData(e.currentTarget)
              void load(path,'PUT',{project:form.get('project'),guide:form.has('guide'),remove:false})
            }}>
              <select name="project" aria-label="Truyện giao cho lớp">{data.stories.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</select>
              <label><input type="checkbox" name="guide" defaultChecked/> Gửi học liệu</label>
              <button className="btn primary">Giao truyện</button>
            </form> : <p>Chưa có truyện được xuất bản.</p>}
          </section>
        })}
      </article>
    })}
  </fieldset>
}
