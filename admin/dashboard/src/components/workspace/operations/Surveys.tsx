import { useEffect, useState } from 'react'
import { ratings, highlights, type Contact } from '@shared/survey'
import { signInAgain, staffRequest } from '@/lib/staff'
import { Button } from '../Controls'
import { failure } from '../loadWorkspace'
import { formatDate, normalize } from '../model'

interface ResponseItem {
  id: string
  title: string
  revision: number
  at: string
  rating: number | null
  comment: string | null
  highlight: keyof typeof highlights | null
  pending: boolean
  handledAt: string | null
}
interface Page { items: ResponseItem[]; more: boolean }
type StoredContact = Contact | { channel: 'legacy' }

function issue(e: unknown) {
  const error = failure(e)
  if (error.status === 401) signInAgain()
  return error.message
}

function SurveyRow({ item, reload }: { item: ResponseItem; reload: () => void }) {
  const [contact, reveal] = useState<StoredContact>()
  const [confirm, ask] = useState<'delete' | 'handled'>()
  const [busy, wait] = useState(false)
  const [error, warn] = useState('')
  async function change(action: 'contact' | 'delete' | 'handled') {
    if (busy) return
    wait(true)
    warn('')
    const path = '/surveys/' + item.id
    try {
      if (action === 'contact') {
        reveal(await staffRequest<StoredContact>(path + '/contact'))
      } else {
        if (action === 'delete') await staffRequest(path, 'DELETE')
        else await staffRequest(path + '/handled', 'PATCH')
        reload()
      }
    } catch (e) { warn(issue(e)) }
    finally { wait(false) }
  }
  return <article className="list-item survey-row flex-wrap">
    <div className="body">
      <h3>{item.title} · v{item.revision}</h3>
      <p>{formatDate(item.at)}{item.rating && ' · ' + ratings[item.rating - 1]}{item.highlight && ' · ' + highlights[item.highlight]}</p>
      {item.comment && <blockquote className="survey-comment">{item.comment}</blockquote>}
      {!item.pending && !item.handledAt && <span className="chip">Ẩn danh</span>}
      {item.handledAt && <p>Đã liên hệ · {formatDate(item.handledAt)}</p>}
      {contact && <p className="break-all">
        {contact.channel === 'email' ? <>Email · <strong>{contact.value}</strong></> : 'Liên hệ cũ không dùng email.'}
      </p>}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
    <fieldset disabled={busy} className="flex min-w-0 flex-wrap items-center gap-2">
      {confirm ? <>
        <span>{confirm === 'delete' ? 'Xóa vĩnh viễn phản hồi này?' : 'Đánh dấu đã liên hệ và xóa thông tin liên lạc?'}</span>
        <Button action="cancel" kind="secondary" onClick={() => ask(undefined)}>Hủy</Button>
        <Button action="confirm" kind="danger" onClick={() => void change(confirm)}>Xác nhận</Button>
      </> : <>
        {item.pending && <>
          <Button action="contact" kind="secondary" onClick={() => contact ? reveal(undefined) : void change('contact')}>
            {contact ? 'Ẩn liên hệ' : 'Xem liên hệ'}
          </Button>
          {contact && <Button action="handled" onClick={() => ask('handled')}>Đã liên hệ</Button>}
        </>}
        <Button action="delete-survey" kind="ghost" onClick={() => ask('delete')}>Xóa</Button>
      </>}
    </fieldset>
  </article>
}

export function Surveys() {
  const [page, go] = useState(1)
  const [search, setSearch] = useState('')
  const [rating, setRating] = useState('')
  const [pending, filter] = useState(false)
  const [data, set] = useState<Page>()
  const [error, warn] = useState('')
  const [retry, refresh] = useState(0)
  function reload() { set(undefined); warn(''); refresh(n => n + 1) }
  function navigate(to: number) { go(to); reload() }
  useEffect(() => {
    let active = true
    staffRequest<Page>('/surveys?page=' + page + (pending ? '&filter=pending' : ''))
      .then(result => {
        if (!active) return
        if (!result.items.length && page > 1) go(page - 1)
        else set(result)
      }).catch(e => { if (active) warn(issue(e)) })
    return () => { active = false }
  }, [page, pending, retry])
  const items = data?.items.filter(item =>
    (!rating || String(item.rating) === rating) && normalize(item.title + ' ' + (item.comment ?? '')).includes(normalize(search)))
  return <section className="panel">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2>Khảo sát sau truyện</h2>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={pending} onChange={e => { filter(e.target.checked); navigate(1) }}/>
          Chờ liên hệ
        </label>
        <Button action="refresh" kind="secondary" onClick={reload}>Tải lại</Button>
      </div>
    </div>
    <p className="meta">Chỉ liên hệ phụ huynh về trải nghiệm đã gửi. Khi xác nhận đã liên hệ, SAMI xóa email và giữ lại đánh giá.</p>
    {error && <p className="error" role="alert">{error}</p>}
    {!data && !error && <p role="status">Đang tải khảo sát…</p>}
    {data && !data.items.length && <p className="mt-4">{pending ? 'Không có yêu cầu chờ liên hệ.' : 'Chưa có phản hồi sau truyện.'}</p>}
    {!!data?.items.length && <>
      <div className="project-filters mt-4">
        <div className="form-row"><input type="search" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Tìm truyện hoặc nhận xét trên trang này" aria-label="Tìm phản hồi trên trang này" /></div>
        <div className="form-row"><select value={rating} onChange={e => setRating(e.target.value)} aria-label="Mức đánh giá trên trang này">
          <option value="">Tất cả mức đánh giá</option>
          {ratings.map((label, i) => <option value={i + 1} key={label}>{label}</option>)}
        </select></div>
      </div>
      <p className="meta" role="status">Trang {page} · {items?.length} phản hồi phù hợp · {items?.filter(i => i.pending).length} chờ liên hệ</p>
    </>}
    {items?.map(item => <SurveyRow key={item.id} item={item} reload={reload}/>)}
    {(page > 1 || data?.more) && <div className="flex items-center justify-end gap-3">
      <Button action="previous" kind="secondary" disabled={page === 1} onClick={() => navigate(page - 1)}>Trước</Button>
      Trang {page}
      <Button action="next" kind="secondary" disabled={!data?.more} onClick={() => navigate(page + 1)}>Sau</Button>
    </div>}
  </section>
}
