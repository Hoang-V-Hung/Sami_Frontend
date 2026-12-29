import { useState } from 'react'
import type { TopicRow } from '@shared/topics'
import { useResource } from '@game/ui/useResource'
import { ResourceState } from '@game/ui/ResourceState'
import { useStaff } from '@/context/StaffContext'
import { staffRequest } from '@/lib/staff'
import { Button } from '../Controls'

export function Topics() {
  const { refresh } = useStaff()
  const { data,busy,error,load } = useResource<TopicRow[]>(staffRequest,'/topics')
  const [item,edit] = useState<TopicRow>()
  const [note,notify] = useState('')
  return <details className="panel mb-4">
    <summary>Quản lý chủ đề · {data?.length ?? '…'}</summary>
    <p className="meta mt-3">Ẩn chủ đề cũng ẩn các truyện liên quan trong thư viện và lớp học. Bản thảo vẫn còn trong Studio.</p>
    <ResourceState error={error} busy={busy} retry={() => void load()}/>
    <form className="actions my-4" key={item?.code} onSubmit={async e => {
      e.preventDefault()
      const form = e.currentTarget
      const title = String(new FormData(form).get('title'))
      const saved = await load(item ? '/'+item.code : '',item ? 'PUT' : 'POST',{title,visible:item?.visible ?? true})
      if (saved) { form.reset(); edit(undefined); notify('Đã lưu chủ đề.'); void refresh() }
    }}>
      <label className="form-row">{item ? 'Đổi tên' : 'Chủ đề mới'}
        <input required maxLength={48} name="title" defaultValue={item?.title}/>
      </label>
      <button className="btn primary" disabled={busy}>{item?'Lưu tên':'Thêm chủ đề'}</button>
      {item && <Button kind="secondary" action="cancel" onClick={() => edit(undefined)}>Hủy</Button>}
    </form>
    {note && <p role="status">{note}</p>}
    {data?.map(t => <div key={t.code} className="list-item">
      <strong className="body">{t.title}</strong>
      <Button kind="secondary" action="edit-topic" onClick={() => {edit(t);notify('')}}>Sửa</Button>
      <Button kind="ghost" action="topic-visible" disabled={busy || !!item}
        onClick={async () => {
          if (await load('/'+t.code,'PUT',{title:t.title,visible:!t.visible})) {
            notify(t.visible ? 'Đã ẩn chủ đề.' : 'Đã hiện chủ đề.')
            void refresh()
          }
        }}>{t.visible ? 'Ẩn' : 'Hiện lại'}</Button>
    </div>)}
  </details>
}
