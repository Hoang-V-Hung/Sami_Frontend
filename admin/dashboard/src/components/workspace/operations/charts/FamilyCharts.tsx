import { useState } from 'react'
import { channels } from '@shared/services'
import { formatCount, type Data } from '../data'
import { BarList } from './BarList'

const groups = {
  'Hồ sơ': {
    counts: ['Gia đình', 'Hồ sơ học sinh', 'Gia đình hoạt động trong 28 ngày', 'Gia đình đăng nhập nhiều ngày'],
    rates: ['Tỷ lệ gia đình quay lại'],
    extra: 'Kênh',
  },
  'Học tập': {
    counts: ['Lượt bắt đầu', 'Lượt hoàn thành', 'Lượt chưa hoàn thành', 'Lượt có bài luyện tập', 'Cặp trước và sau'],
    rates: ['Tỷ lệ hoàn thành', 'Tỷ lệ câu đúng', 'Đúng trước truyện', 'Đúng sau truyện'],
  },
  'Đồng hành': {
    counts: ['Lượt mở hướng dẫn', 'Đã trò chuyện', 'Chưa trò chuyện'],
    opinions: ['Dễ mở lời', 'Hướng dẫn hữu ích', 'Muốn dùng lại'],
    rates: [],
  },
  'Dịch vụ': {
    counts: ['Gia đình đồng ý nhiều buổi', 'Buổi thử đã hoàn tất', 'Cân nhắc trả phí', 'Gia đình từng trả tiền thật'],
    rates: ['Chuyển đổi thực'],
    extra: 'Chuyển đổi',
  },
}

export function FamilyCharts({ stats }: Pick<Data, 'stats'>) {
  const [view, setView] = useState<keyof typeof groups>('Hồ sơ')
  const group = groups[view]
  const byKey = (label: string) => ({ label, value: stats[label] ?? '—' })
  const channel = 'extra' in group ? group.extra : ''
  const revenue = stats['Doanh thu thực (đồng)']
  return <section className="family-plots">
    <div className="plot-head">
      <h2>Hoạt động của gia đình có tài khoản</h2>
      <div className="plot-switch" role="group" aria-label="Số liệu gia đình">
        {(Object.keys(groups) as (keyof typeof groups)[]).map(key => <button key={key} type="button"
          aria-pressed={key === view} onClick={() => setView(key)}>{key}</button>)}
      </div>
    </div>
    <div className="plot-grid">
      <div className="panel">
        <h2>{view === 'Hồ sơ' ? 'Quy mô và hoạt động' : view}</h2>
        <BarList items={group.counts.map(byKey)}/>
        {view === 'Dịch vụ' && <p className="plot-revenue">Doanh thu thực <strong>
          {typeof revenue === 'number' ? formatCount(revenue) + ' ₫' : '—'}
        </strong></p>}
      </div>
      <div className="panel">
        {channel && <>
          <h2>{channel === 'Kênh' ? 'Gia đình theo kênh tiếp cận' : 'Tỷ lệ chuyển đổi theo kênh'}</h2>
          <BarList color="var(--plot-teal)" percent={channel === 'Chuyển đổi'}
            items={channels.map(label => ({ label, value: stats[channel + ' · ' + label] ?? '—' }))}/>
        </>}
        {!channel && <h2>{group.rates.length ? 'Tỷ lệ học tập' : 'Phản hồi về hướng dẫn'}</h2>}
        {'opinions' in group && <BarList items={group.opinions.map(byKey)} color="var(--plot-teal)"/>}
        {group.rates.length > 0 && <BarList percent color="var(--plot-teal)" items={group.rates.map(byKey)}/>}
      </div>
    </div>
    <p className="meta">Tính theo hồ sơ còn lưu. Lượt chưa hoàn thành gồm cả lượt đang chơi. Kết quả luyện tập và chuyển đổi theo kênh cần ít nhất 5 mẫu.</p>
  </section>
}
