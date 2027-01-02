import { SubmitPanel } from './views/SubmitPanel'
import { readyToPublish } from '@shared/review'
import { Assessment } from './views/Assessment'
import { WorkspaceLink } from '@/components/workspace/WorkspaceLink'
import { VersionTools } from './views/VersionTools'
import { LessonFields } from './views/LessonFields'
import { defaultTopic, topicName } from '@shared/topics'
import { useEffect, useMemo, useRef } from 'react'
import { ScriptPanel } from './views/ScriptPanel'
import { Timeline } from './views/Timeline'
import { validate } from '@shared/branches'
import { Icon } from '@game/ui/Icon'
import { Badge, Heading, Button, Fields } from './Controls'
import {
  canAuthor,
  menu,
  readMetadata,
  type Confirmation,
  type Project,
  type Role,
  type Review,
  type EditAction,
  type Metadata,
} from './model'

const description = {
  draft: 'Bản thảo đang được biên tập.',
  changes: 'Hãy cập nhật bản thảo theo nhận xét trước khi gửi lại.',
  review: 'Đang chờ kiểm duyệt viên đọc và phản hồi.',
  approved: 'Kiểm tra hồ sơ tâm lý và pháp lý của bản gửi trước khi xuất bản.',
  published: 'Người chơi đã có thể mở kịch bản này.',
}
type Props = {
  role: Role
  project: Project
  busy: boolean
  onEdit: (action: EditAction, metadata?: Metadata, note?: string) => void
  onReview: (action: 'approve' | 'changes' | 'reject', review: Review) => void
  onConfirm: (action: Confirmation) => void
  onDirty: (value: boolean) => void
  toast: (message: string) => void
}

export default function ProjectDetail({
  role,
  project: p,
  busy,
  onEdit,
  onReview,
  onConfirm,
  onDirty,
  toast,
}: Props) {
  const form = useRef<HTMLFormElement>(null)
  const issues = useMemo(() => validate(p.doc), [p.doc])
  const edit = canAuthor(role) && ['draft', 'changes'].includes(p.status)
  const review = role === 'reviewer' && p.status === 'review'
  const publish = role === 'admin' && p.status === 'approved'
  const recall = role === 'admin' && p.status === 'published'

  function jumpTo(id: string) {
    const section = document.getElementById(id)
    if (!section) return
    if (section instanceof HTMLDetailsElement) {
      section.open = true
      section.querySelector('summary')?.focus({ preventScroll: true })
    } else section.focus({ preventScroll: true })
    section.scrollIntoView({ block: 'start' })
  }

  useEffect(() => {
    if (window.location.hash !== '#lessons') return
    const frame = requestAnimationFrame(() => jumpTo('lessons'))
    return () => cancelAnimationFrame(frame)
  }, [])

  function trackChanges() {
    if (form.current) {
      const data = new FormData(form.current)
      onDirty(
        String(data.get('title')).trim() !== p.title || String(data.get('summary')).trim() !== p.summary ||
          data.get('topic') !== (p.topic ?? defaultTopic) ||
          Array.from(form.current.querySelectorAll('details input, details select')).some(field =>
            field instanceof HTMLInputElement ? field.type === 'checkbox' ? field.checked !== field.defaultChecked : field.value !== field.defaultValue :
              field instanceof HTMLSelectElement && !field.selectedOptions[0]?.defaultSelected),
      )
    }
  }
  function handleEdit(action: EditAction, note?: string) {
    if (review && action === 'preview') {
      // Keep the checklist and unsaved feedback in this tab.
      const opened = window.open('/preview?preview=' + encodeURIComponent(p.id), '_blank')
      if (!opened) toast('Cho phép mở thẻ mới để xem trước kịch bản.')
      return
    }
    const input = form.current ? readMetadata(form.current) : undefined
    if (input !== null) onEdit(action, input, note)
  }
  return (
    <>
      <WorkspaceLink className="back" href="?page=cms">
        <Icon name="back" /> {menu[role]}
      </WorkspaceLink>
      <Heading title={review ? 'Bàn thẩm định' : p.title}
        subtitle={review ? p.title + ' · ' + description[p.status] : description[p.status]}>
        <Badge status={p.status} />
      </Heading>
      <nav className="project-sections" aria-label="Các mục của kịch bản">
        {Object.entries({ script: 'Phân cảnh', resources: 'Nhân vật và tài nguyên', lessons: 'Học liệu',
          guide: 'Phụ huynh', checklist: 'Kiểm tra', versions: 'Phiên bản' }).map(([id, label]) =>
          <button key={id} type="button" onClick={() => jumpTo(id)}>{label}</button>)}
      </nav>
      <div className="two-col detail">
        <div className="stack">
          <section className="panel">
            <div className="chips">
              <span className="chip">{p.education?.minimumAge ?? 10}–15 tuổi</span>
              {!edit && <span className="chip neutral">{p.topicTitle ?? topicName(p.topic ?? defaultTopic)}</span>}
              <span className="chip neutral">{p.doc.scenes.length} cảnh</span>
              <span className="chip neutral">Bản lưu {p.revision}</span>
            </div>
            <h2>Thông tin kịch bản</h2>
            {edit ? (
              <form
                id="metadata"
                onInvalidCapture={event => {
                  if (!(event.target instanceof HTMLElement)) return
                  let panel = event.target.closest('details')
                  while (panel) {
                    panel.open = true
                    panel = panel.parentElement?.closest('details') ?? null
                  }
                }}
                ref={form}
                onChange={trackChanges}
                onSubmit={(e) => {
                  e.preventDefault()
                  handleEdit('save')
                }}
              >
                <Fields value={p} disabled={busy} />
              </form>
            ) : (
              <><p className="summary">{p.summary}</p><LessonFields value={p} topic={p.topic ?? defaultTopic} locked/></>
            )}
            {p.note && (
              <div className="notice blue">
                <Icon name="chat" />
                <div>
                  <b>Nhận xét kiểm duyệt</b>
                  <p>{p.note}</p>
                </div>
              </div>
            )}
            <div className="actions">
              {edit && (
                <Button action="studio" kind="secondary" icon="edit" onClick={() => handleEdit('studio')}>
                  Soạn cảnh trong Studio
                </Button>
              )}
              <Button action="preview" kind="ghost" icon="play" onClick={() => handleEdit('preview')}>
                Xem trước
              </Button>
            </div>
            {issues.length > 0 && (
              <div className="notice">
                <Icon name="alert" />
                <div>
                  <b>{issues.length} mục cần sửa trong Studio</b>
                  <p>{issues[0].msg}</p>
                </div>
              </div>
            )}
            {publish && !readyToPublish(p) && <p className="notice">Chưa có đủ hồ sơ cho phiên bản này. Mở lại để sửa rồi gửi thẩm định.</p>}
            {(edit || publish || recall) && (
              <div className="actions decisions">
                {edit && (
                  <>
                    <Button action="save" kind="secondary" form="metadata">
                      Lưu bản nháp
                    </Button>
                    <Button action="check" icon="shield" onClick={() => jumpTo('checklist')}>
                      Kiểm tra trước khi gửi
                    </Button>
                  </>
                )}
                {publish && (
                  <>
                    <Button disabled={!readyToPublish(p)} action="publish" icon="book" onClick={() => onConfirm('publish')}>
                      Xuất bản
                    </Button>
                    <Button action="revise" kind="secondary" onClick={() => onConfirm('revise')}>
                      Mở lại để sửa
                    </Button>
                  </>
                )}
                {recall && (
                  <Button action="unpublish" kind="danger" onClick={() => onConfirm('unpublish')}>
                    Thu hồi
                  </Button>
                )}
              </div>
            )}
          </section>
          <ScriptPanel doc={p.doc} />
        </div>
        <div className="stack">
          {edit
            ? <SubmitPanel project={p} issueCount={issues.length} busy={busy} submit={note => handleEdit('submit', note)}/>
            : <Assessment project={p} active={review} busy={busy} onDirty={onDirty} onReview={onReview}/>}

          {canAuthor(role) && <VersionTools project={p} busy={busy}/>}
          <Timeline history={p.history} />
        </div>
      </div>
    </>
  )
}
