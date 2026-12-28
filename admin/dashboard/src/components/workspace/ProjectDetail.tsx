import { useMemo, useRef } from 'react'
import { roles, profiles } from '@shared/catalog.js'
import { kinds } from '@shared/schema.js'
import { validate } from '@shared/branches.js'
import { Icon } from './Icon'
import { Badge, Heading, Button, Fields } from './Controls'
import {
  checks,
  formatDate,
  menu,
  readMetadata,
  type Confirmation,
  type Project,
  type Role,
  type Script,
  type Review,
  type EditAction,
  type Metadata,
} from './model'

function ScriptPanel({ doc }: { doc: Script }) {
  const names = new Map(doc.scenes.map((s) => [s.id, s.title]))
  const sceneName = (id: number) => names.get(id) || 'Chưa nối cảnh'
  const cast = roles.map((role) => {
    const chosen = doc.casting?.[role.who]
    const profile = profiles.find((p) => p.id === (chosen?.profile || role.defaultId))
    return { who: role.who, label: chosen?.label || role.label, voice: profile?.name }
  })
  return (
    <section className="panel script">
      <h2>Nội dung kịch bản</h2>
      <p className="meta">{cast.map((c) => c.label + ' · ' + c.voice).join('   /   ')}</p>
      {doc.scenes.map((scene, i) => (
        <details className="scene" key={scene.id}>
          <summary>
            {i + 1}. {scene.title || 'Chưa đặt tên'} <span className="meta">{kinds[scene.type][0]}</span>
          </summary>
          {scene.lines.map((line, index) => (
            <p key={index}>
              <b>{cast.find((c) => c.who === line.who)?.label}</b> &nbsp;{line.text}
            </p>
          ))}
          {scene.type === 'choice' ? (
            <>
              <p>
                <b>{scene.question}</b>
              </p>
              <ol type="A">
                {scene.options.map((option, index) => (
                  <li key={index}>
                    {option.text} → <strong>{sceneName(option.to)}</strong>
                  </li>
                ))}
              </ol>
            </>
          ) : (
            scene.type !== 'end' && (
              <p>
                Tiếp theo → <strong>{sceneName(scene.to)}</strong>
              </p>
            )
          )}
        </details>
      ))}
      <details className="scene">
        <summary>Hướng dẫn phụ huynh</summary>
        <ol>
          {doc.guide.map((value, index) => (
            <li key={index}>{value}</li>
          ))}
        </ol>
      </details>
    </section>
  )
}

function Timeline({ history }: { history: Project['history'] }) {
  return (
    <section className="panel timeline">
      <h2>Lịch sử phiên bản</h2>
      <ol>
        {history.map((item, index) => (
          <li key={index}>
            <strong>{item.action}</strong>
            <p className="meta">
              {item.actor} · {formatDate(item.at)}
            </p>
            {item.note && <p>{item.note}</p>}
          </li>
        ))}
      </ol>
    </section>
  )
}

const description = {
  draft: 'Bản thảo đang được biên tập.',
  changes: 'Hãy cập nhật bản thảo theo nhận xét trước khi gửi lại.',
  review: 'Đang chờ kiểm duyệt viên đọc và phản hồi.',
  approved: 'Quản trị viên có thể xuất bản kịch bản này.',
  published: 'Người chơi đã có thể mở kịch bản này.',
}
type Props = {
  role: Role
  project: Project
  busy: boolean
  onEdit: (action: EditAction, metadata?: Metadata) => void
  onReview: (action: 'approve' | 'changes', review: Review) => void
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
  const checklist = useRef<HTMLElement>(null)
  const note = useRef<HTMLTextAreaElement>(null)
  const issues = useMemo(() => validate(p.doc), [p.doc])
  const edit = role !== 'reviewer' && ['draft', 'changes'].includes(p.status)
  const review = role !== 'editor' && p.status === 'review'
  const publish = role === 'admin' && p.status === 'approved'
  const recall = role === 'admin' && p.status === 'published'

  function boxes() {
    return Array.from(checklist.current?.querySelectorAll<HTMLInputElement>('input[name=check]') ?? [])
  }
  function trackChanges() {
    if (form.current) {
      const data = new FormData(form.current)
      onDirty(
        String(data.get('title')).trim() !== p.title || String(data.get('summary')).trim() !== p.summary,
      )
    } else {
      onDirty(Boolean(note.current?.value.trim()) || boxes().some((box) => box.checked))
    }
  }
  function handleEdit(action: EditAction) {
    if (review && action === 'preview') {
      // Keep the checklist and unsaved feedback in this tab.
      const opened = window.open('/preview?preview=' + encodeURIComponent(p.id), '_blank')
      if (!opened) toast('Cho phép mở thẻ mới để xem trước kịch bản.')
      return
    }
    const input = form.current ? readMetadata(form.current) : undefined
    if (input !== null) onEdit(action, input)
  }
  function handleReview(action: 'changes' | 'approve') {
    const text = note.current?.value.trim() || ''
    const items = boxes()
    if (action === 'changes' && !text) {
      note.current?.focus()
      toast('Hãy ghi rõ nội dung cần chỉnh sửa.')
      return
    }
    const unchecked = items.find((box) => !box.checked)
    if (action === 'approve' && unchecked) {
      unchecked.focus()
      toast('Hãy kiểm tra đủ 6 tiêu chí trước khi duyệt.')
      return
    }
    onReview(action, { note: text, checks: items.map((box) => box.checked) })
  }

  return (
    <>
      <a className="back" href="?page=cms">
        <Icon name="back" /> {menu[role]}
      </a>
      <Heading title={p.title} subtitle={description[p.status]}>
        <Badge status={p.status} />
      </Heading>
      <div className="two-col detail">
        <div className="stack">
          <section className="panel">
            <div className="chips">
              <span className="chip">10–15 tuổi</span>
              <span className="chip neutral">{p.doc.scenes.length} cảnh</span>
              <span className="chip neutral">Bản lưu {p.revision}</span>
            </div>
            <h2>Thông tin kịch bản</h2>
            {edit ? (
              <form
                id="metadata"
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
              <p className="summary">{p.summary}</p>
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
            {(edit || publish || recall) && (
              <div className="actions decisions">
                {edit && (
                  <>
                    <Button action="save" kind="secondary" form="metadata">
                      Lưu bản nháp
                    </Button>
                    <Button action="submit" icon="shield" onClick={() => handleEdit('submit')}>
                      Gửi kiểm duyệt
                    </Button>
                  </>
                )}
                {publish && (
                  <>
                    <Button action="publish" icon="book" onClick={() => onConfirm('publish')}>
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
          <section className="panel checklist" ref={checklist} onChange={trackChanges}>
            <h2>Kiểm tra trước khi duyệt</h2>
            {review && <p>Đọc các cảnh và xác nhận đủ sáu mục để phê duyệt.</p>}
            <div className="list-group">
              {checks.map((label, i) =>
                review ? (
                  <label className="list-item" key={i}>
                    <input disabled={busy} type="checkbox" name="check" value={i} />
                    <span>{label}</span>
                  </label>
                ) : (
                  <div className="list-item" key={i}>
                    <Icon name="shield" />
                    <span>{label}</span>
                  </div>
                ),
              )}
            </div>
            {review && (
              <>
                <div className="form-row">
                  <label htmlFor="reviewNote">Nhận xét kiểm duyệt</label>
                  <textarea
                    id="reviewNote"
                    ref={note}
                    disabled={busy}
                    maxLength={2000}
                    placeholder="Nêu rõ cảnh và nội dung cần sửa nếu trả lại bản thảo."
                  />
                </div>
                <div className="actions">
                  <Button action="changes" kind="secondary" onClick={() => handleReview('changes')}>
                    Yêu cầu chỉnh sửa
                  </Button>
                  <Button action="approve" icon="check" onClick={() => handleReview('approve')}>
                    Phê duyệt
                  </Button>
                </div>
              </>
            )}
          </section>
          <Timeline history={p.history} />
        </div>
      </div>
    </>
  )
}
