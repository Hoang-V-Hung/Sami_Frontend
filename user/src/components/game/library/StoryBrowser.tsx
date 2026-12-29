import { useEffect, useMemo, useRef } from 'react'
import { AgeOptions, SettingsButton, StoryToolbar } from '../ui/Controls'
import { Icon } from '../ui/Icon'
import type { Preferences } from '../ui/useSettings'
import { filterStories, topicOptions, type Browse, type Filter, type ShelfSelection, type StoryCard } from './stories'
import { StoryTile } from './StoryTile'
import type { usePublished } from './usePublished'
import type { Household } from '@shared/family'

interface Props {
  items: StoryCard[]
  shelf: ReturnType<typeof usePublished>
  account?: Household
  save: (id: string) => void
  view: Browse
  selection: ShelfSelection
  select: (next: ShelfSelection) => void
  prefs: Preferences
  home: () => void
  start: (card: StoryCard) => void
  pending?: string
}

export function StoryBrowser({ items, shelf, account, save, view, prefs, home, start, pending, selection, select }: Props) {
  const filters: Record<string,string> = { all:'Tất cả', ...topicOptions(items) }
  const { stories, status, refresh } = shelf
  const { topic, query } = selection
  const search = (value: string) => select({ ...selection, query: value })
  const heading = useRef<HTMLHeadingElement>(null)
  const library = view === 'library'
  const history = useMemo(() => new Map(account?.role === 'child'
    ? account.journeys.map(j => [j.story, j]) : []), [account])
  const saved = useMemo(() => new Set(account?.saved), [account?.saved])
  function canResume(card: StoryCard) {
    const record = history.get(card.id)
    return !!record?.active && record.revision === card.revision
  }
  const cards = filterStories(items, topic, query).filter(c => {
    if (selection.age && Number(selection.age) < c.minimumAge) return false
    if (selection.status === 'saved') return saved.has(c.id)
    if (selection.status === 'active') return canResume(c)
    if (selection.status === 'done') return !!history.get(c.id)?.completed
    return true
  })
  const searchable = library || items.length > 6 || !!query

  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [])
  return (
    <main
      id="main"
      className={'world-screen story-browser ' + view}
      onKeyDown={e => {
        if (e.key !== 'Escape' || prefs.open || pending) return
        if (query) search('')
        else home()
      }}
    >
      <StoryToolbar home={home} disabled={!!pending}><SettingsButton prefs={prefs}/></StoryToolbar>
      <section className="story-content" aria-labelledby="page-title">
        <h1 id="page-title" tabIndex={-1} ref={heading}>
          {library ? 'Thư viện câu chuyện' : 'Chọn câu chuyện'}
        </h1>
        {library && <p>Chọn chủ đề bạn muốn khám phá.</p>}
        {searchable && (
          <div className="story-options">
            {library && (
              <div role="group" className="story-filters" aria-label="Lọc theo chủ đề">
                {(Object.keys(filters) as Filter[]).map(key => (
                  <button key={key} aria-pressed={topic === key} onClick={() => select({ ...selection, topic: key })}>{filters[key]}</button>
                ))}
              </div>
            )}
            {library && account?.role !== 'child' && <select className="shelf-status" aria-label="Lọc theo tuổi" value={selection.age ?? ''} onChange={e => select({ ...selection, age: e.target.value })}>
              <option value="">Mọi độ tuổi</option>
              <AgeOptions unit/>
            </select>}
            {account && library && <select className="shelf-status" aria-label="Trạng thái truyện" value={selection.status ?? ''} onChange={e => select({ ...selection, status: e.target.value })}>
              <option value="">Mọi trạng thái</option><option value="saved">Yêu thích</option>
              {account.role === 'child' && <><option value="active">Đang chơi</option><option value="done">Đã hoàn thành</option></>}
            </select>}
            <label className="story-search">
              <Icon name="search" />
              <input type="search" aria-label="Tìm câu chuyện" placeholder="Tìm câu chuyện" value={query}
                onChange={e => search(e.target.value)} />
            </label>
          </div>
        )}
        {status === 'loading' && !stories.length && <p className="story-message" role="status">Đang tải danh sách truyện…</p>}
        {status === 'unavailable' && <p className="story-message" role="alert">Thư viện chưa được kết nối với máy chủ.</p>}
        {status === 'error' && (
          <div className="story-message" role="alert">
            Chưa tải được truyện từ máy chủ.
            <button onClick={refresh}>Thử lại</button>
          </div>
        )}
        {cards.length ? (
          <div className="story-grid">
            {cards.map(card => (
              <StoryTile key={card.id} card={card} view={view}
                resume={canResume(card)}
                saved={saved.has(card.id)} save={account && library ? () => save(card.id) : undefined} pending={pending} start={start} />
            ))}
          </div>
        ) : status === 'ready' && (
          <div className="story-message" role="status">
            {!stories.length ? 'Chưa có câu chuyện nào được xuất bản.' :
              !items.length ? 'Chưa có câu chuyện phù hợp với độ tuổi của bạn.' : <>
                Không tìm thấy câu chuyện phù hợp.
                <button onClick={() => select({ topic: 'all', query: '' })}>Xem tất cả</button>
              </>}
          </div>
        )}
      </section>
    </main>
  )
}
