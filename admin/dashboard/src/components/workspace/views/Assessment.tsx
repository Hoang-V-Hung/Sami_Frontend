import { useState } from 'react'
import { criteria, scopes, scopeName, type Scope } from '@shared/review'
import type { Project, Review } from '../model'
import { Button } from '../Controls'
import { Icon } from '@game/ui/Icon'

type Props = {
  project: Project
  active: boolean
  busy: boolean
  onDirty: (value: boolean) => void
  onReview: (action: 'approve' | 'changes' | 'reject', review: Review) => void
}

export function Assessment({ project, active, busy, onDirty, onReview }: Props) {
  const { assessment, status, doc } = project
  const [scope, select] = useState<Scope>(() => scopes.find(s => !assessment?.[s]) ?? 'psychology')
  const [checked, check] = useState<number[]>([])
  const [scene, focus] = useState('')
  const [reason, write] = useState('')
  const decision = assessment?.[scope]
  const editable = active && !decision
  const items = criteria[scope]
  const dirty = !!(checked.length || reason || scene)
  const complete = checked.length === items.length
  const hasNote = !!reason.trim()
  const legacy = !assessment && (status === 'published' || status === 'approved')

  function send(action: 'approve' | 'changes' | 'reject') {
    const note = (scene ? 'Cảnh ' + scene + ' · ' : 'Toàn truyện · ') + reason.trim()
    onReview(action, { scope, note, checks: items.map((_, index) => checked.includes(index)) })
  }

  return <section id="checklist" tabIndex={-1} className="panel checklist">
    <h2>{active ? 'Phiếu thẩm định' : 'Hồ sơ thẩm định'}</h2>
    <p className="meta">{assessment ? 'Bản gửi v' + assessment.revision + ' · ' +
      scopes.filter(s => assessment[s]).length + '/2 phạm vi đã thông qua' :
      legacy ? 'Chưa xác minh đủ hai phạm vi. Cần gửi thẩm định lại trước khi phát hành mới.' :
        'Chưa thẩm định. Khi gửi, cả hai phiếu sẽ gắn với cùng một phiên bản.'}</p>
    <div className="mt-4 grid grid-cols-2 gap-2" role="group" aria-label="Phạm vi thẩm định">
      {scopes.map(s => <button key={s} type="button" className={'btn ' + (scope === s ? 'primary' : 'secondary')}
        aria-pressed={scope === s} disabled={busy || (scope !== s && dirty)} onClick={() => select(s)}>
        {assessment?.[s] && <Icon name="check"/>}{scopeName[s]}
      </button>)}
    </div>
    {decision && <div className="notice"><Icon name="shield"/><div>
      <b>Đã thông qua · {decision.actor}</b><p>{decision.note}</p>
    </div></div>}
    <div className="list-group">
      {items.map((label, i) => editable ? <label className="list-item" key={i}>
        <input type="checkbox" name="check" disabled={busy} checked={checked.includes(i)}
          onChange={e => {
            const next = e.target.checked ? [...checked, i] : checked.filter(n => n !== i)
            check(next)
            onDirty(!!(next.length || reason || scene))
          }}/>
        <span>{label}</span>
      </label> : <div className="list-item" key={i}>
        <Icon name={decision ? 'check' : 'lock'}/><span>{label}</span>
      </div>)}
    </div>
    {editable && <>
      <div className="form-row">
        <label htmlFor="reviewScene">Vị trí nhận xét</label>
        <select id="reviewScene" value={scene} disabled={busy}
          onChange={e => { focus(e.target.value); onDirty(!!(checked.length || reason || e.target.value)) }}>
          <option value="">Toàn truyện</option>
          {doc.scenes.map((item, i) => <option key={item.id} value={i + 1}>{i + 1} · {item.title}</option>)}
        </select>
      </div>
      <div className="form-row">
        <label htmlFor="reviewNote">Lý do và lựa chọn liên quan *</label>
        <textarea id="reviewNote" required value={reason} disabled={busy} maxLength={1900} rows={3}
          placeholder="Ghi căn cứ cho kết luận hoặc nội dung cần sửa."
          onChange={e => { write(e.target.value); onDirty(!!(checked.length || scene || e.target.value)) }}/>
      </div>
      <p className="meta" role="status">{checked.length}/{items.length} tiêu chí · Kết luận chỉ áp dụng cho phạm vi {scopeName[scope].toLowerCase()}.</p>
      <div className="actions">
        <Button disabled={busy || !hasNote || !complete} action="approve" icon="check" onClick={() => send('approve')}>
          Thông qua {scopeName[scope].toLowerCase()}
        </Button>
        <Button disabled={busy || !hasNote} action="changes" kind="secondary" onClick={() => send('changes')}>Yêu cầu sửa</Button>
        <Button disabled={busy || !hasNote} action="reject" kind="danger" onClick={() => send('reject')}>Từ chối</Button>
        {dirty && <Button disabled={busy} kind="ghost" action="clear-review" onClick={() => {
          check([]); write(''); focus(''); onDirty(false)
        }}>Xóa nội dung phiếu</Button>}
      </div>
    </>}
  </section>
}
