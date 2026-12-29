import { useResource } from '@game/ui/useResource'
import { ResourceState } from '@game/ui/ResourceState'
import { staffRequest } from '@/lib/staff'

type Report = {
  since: string
  errors: { area: string; status: number; count: number; last: string }[]
}

const localTime = (iso: string) => new Date(iso).toLocaleString('vi-VN')

export default function ServerStatus() {
  const {data,busy,error,load} = useResource<Report>(staffRequest,'/incidents')
  return <section className="panel stack">
    <h2>Tình trạng máy chủ</h2>
    <ResourceState busy={busy} error={error} retry={() => void load()}/>
    {data && <>
      <p className="meta">Tổng hợp lỗi máy chủ từ khi khởi động lúc {localTime(data.since)}.</p>
      {data.errors.length === 0 ? <p role="status">Chưa ghi nhận lỗi máy chủ.</p> :
        <div role="alert" className="stack">
          {data.errors.map(item => <div key={item.area+item.status}>
            <strong>{item.area} · HTTP {item.status} · {item.count} lần</strong>
            <p className="meta">Gần nhất lúc {localTime(item.last)}</p>
          </div>)}
          <p>Quản trị viên kiểm tra dịch vụ tương ứng và thử lại luồng bị ảnh hưởng.</p>
        </div>}
      <div><button type="button" className="btn" disabled={busy} onClick={() => void load()}>Kiểm tra lại</button></div>
    </>}
  </section>
}
