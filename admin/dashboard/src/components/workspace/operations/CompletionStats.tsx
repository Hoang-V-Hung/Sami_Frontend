import { useEffect, useState } from 'react'
import { Icon } from '@game/ui/Icon'
import { signInAgain, staffRequest } from '@/lib/staff'
import { WorkspaceLink } from '../WorkspaceLink'
import { failure } from '../loadWorkspace'
import { formatCount } from './data'
import { WebCharts, type Summary } from './charts/WebCharts'

export function CompletionStats({ compact = false }: { compact?: boolean }) {
  const [data, setData] = useState<Summary>()
  const [error, warn] = useState('')
  const [retry, refresh] = useState(0)
  useEffect(() => {
    let active = true
    let loading = false
    async function load() {
      if (document.hidden || loading) return
      loading = true
      try {
        const result = await staffRequest<Summary>('/operations?view=completions' + (compact ? '' : '&charts=1'))
        if (active) { setData(result); warn('') }
      } catch (e) {
        if (!active) return
        if (failure(e).status === 401) signInAgain()
        warn('Chưa cập nhật được lượt chơi.')
      } finally { loading = false }
    }
    void load()
    const timer = window.setInterval(load, 30000)
    document.addEventListener('visibilitychange', load)
    window.addEventListener('focus', load)
    return () => {
      active = false
      clearInterval(timer)
      document.removeEventListener('visibilitychange', load)
      window.removeEventListener('focus', load)
    }
  }, [retry, compact])

  const total = data ? formatCount(data.total) : (error ? '—' : '…')
  const caption = error || (data ? formatCount(data.today) + ' lượt hôm nay' : 'Đang cập nhật…')
  if (compact) return <WorkspaceLink className="stat" href="?page=operations">
    <div className="flex items-center justify-between gap-2">
      <h3 className="font-medium text-gray-500 dark:text-gray-400">Lượt hoàn thành</h3>
      <span className="topic-icon metric-shield"><Icon name="controller"/></span>
    </div>
    <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
      <span className="number text-2xl font-bold text-gray-900 dark:text-white">{total}</span>
      <p className="caption">{caption}</p>
    </div>
  </WorkspaceLink>
  return <section className="web-plots">
    <div className="plot-head">
      <h2>Lượt hoàn thành toàn web · {total}</h2>
      <span className="chip">{caption}</span>
      <button type="button" className="text-btn ml-auto" onClick={() => refresh(n => n + 1)}>Cập nhật</button>
    </div>
    {data && <WebCharts data={data}/>}
    <p className="meta">Mỗi lần chơi đến hết truyện tính một lượt, kể cả khách và lượt chơi lại. Một người có thể hoàn thành nhiều lượt. Cần số lượt bắt đầu của cùng nhóm để tính tỷ lệ hoàn thành. Cập nhật mỗi 30 giây theo giờ Việt Nam.</p>
  </section>
}
