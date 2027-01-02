import { useEffect, useMemo, useRef, useState } from 'react'
import { AgeOptions, SettingsButton, StoryToolbar, ToolButton } from '../ui/Controls'
import { HowToPlay } from '../ui/HowToPlay'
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
  info?: () => void
  start: (card: StoryCard) => void
  pending?: string
}

export function StoryBrowser({ items, shelf, account, save, view, prefs, home, info, start, pending, selection, select }: Props) {
  const [guide, showGuide] = useState(false)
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
  const field = useRef<HTMLInputElement>(null)
  const [expanded, expand] = useState(false)
  const filtered = topic !== 'all' || !!selection.status || !!selection.age

  useEffect(() => {
    window.scrollTo(0, 0)
    const target = library ? field : heading
    target.current?.focus({ preventScroll: true })
  }, [library])
  return (
    <main
      id="main"
      className="world-screen story-browser shelf"
      onKeyDown={e => {
        if (e.key !== 'Escape' || prefs.open || pending || guide) return
        if (query) search('')
        else home()
      }}
    >
      <StoryToolbar home={home} disabled={!!pending}>
        <ToolButton icon="help" label="Cách chơi" action="guide" onClick={() => showGuide(true)}/>
        <SettingsButton prefs={prefs}/>
      </StoryToolbar>
      {guide && <HowToPlay close={() => showGuide(false)} info={info}/>}
      <h1 id="page-title" tabIndex={-1} ref={heading}>Chọn câu chuyện</h1>
      <section className="story-content" aria-labelledby="page-title">
        <div className="shelf-title">
          <label className="story-search">
            <Icon name="search" />
            <input type="search" ref={field} aria-label="Tìm câu chuyện" placeholder="Tìm câu chuyện" value={query}
              onChange={e => search(e.target.value)} />
          </label>
          <button className="hud-icon shelf-toggle" aria-controls="filters" aria-label="Bộ lọc" aria-expanded={expanded}
            aria-pressed={filtered} onClick={() => expand(!expanded)}><Icon name="settings"/></button>
        </div>
        <div id="filters" className="story-options" data-open={expanded}>
              <div role="group" className="story-filters" aria-label="Lọc theo chủ đề">
                {(Object.keys(filters) as Filter[]).map(key => (
                  <button key={key} aria-pressed={topic === key} onClick={() => select({ ...selection, topic: key })}>{filters[key]}</button>
                ))}
              </div>
            {account?.role !== 'child' && <select className="shelf-status" aria-label="Lọc theo tuổi" value={selection.age ?? ''} onChange={e => select({ ...selection, age: e.target.value })}>
              <option value="">Tuổi 10 – 15</option>
              <AgeOptions unit/>
            </select>}
            {account && <select className="shelf-status" aria-label="Trạng thái truyện" value={selection.status ?? ''} onChange={e => select({ ...selection, status: e.target.value })}>
              <option value="">Mọi trạng thái</option><option value="saved">Yêu thích</option>
              {account.role === 'child' && <><option value="active">Đang chơi</option><option value="done">Đã hoàn thành</option></>}
            </select>}
        </div>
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
              <StoryTile key={card.id} card={card}
                resume={canResume(card)}
                saved={saved.has(card.id)} save={account ? () => save(card.id) : undefined} pending={pending} start={start} />
            ))}
          </div>
        ) : status === 'ready' && (
          <div className="story-message" role="status">
            {!stories.length ? 'Chưa có câu chuyện nào được xuất bản.' :
              !items.length ? 'Chưa có câu chuyện phù hợp với độ tuổi của bạn.' : <>
                <Icon name="search" size={32}/><strong>{query ? 'Chưa thấy truyện về “' + query + '”' : selection.status === 'saved' ? 'Chưa có truyện yêu thích' : 'Không tìm thấy câu chuyện phù hợp'}</strong>
                <p>{selection.status === 'saved' ? 'Nhấn biểu tượng lưu trên bìa truyện để thêm vào đây.' : 'Thử tìm theo tên truyện hoặc đổi bộ lọc.'}</p>
                <button onClick={() => select({ topic: 'all', query: '' })} className="btn gold">Xóa bộ lọc và xem tất cả</button>
              </>}
          </div>
        )}
      </section>
    </main>
  )
}
