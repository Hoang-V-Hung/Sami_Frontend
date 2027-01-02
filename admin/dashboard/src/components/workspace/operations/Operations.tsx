import { useSearchParams } from 'next/navigation'
import { SectionNav } from '@game/ui/SectionNav'
import { useStaff } from '@/context/StaffContext'
import { guidance, sections, selectedSection, operationsPath } from './sections'
import Permissions from './Permissions'
import Schools from './Schools'
import Billing from './Billing'
import Configuration from './Configuration'
import { useEffect, useState } from 'react'
import { staffRequest, signInAgain } from '@/lib/staff'
import { Heading, Button } from '../Controls'
import { Activity } from './Activity'
import { failure } from '../loadWorkspace'
import { Staff } from './Staff'
import { CompletionStats } from './CompletionStats'
import { Surveys } from './Surveys'
import { FamilyCharts } from './charts/FamilyCharts'
import { exportSummary, type Change, type Data } from './data'

function issue(error: unknown) {
  const detail = failure(error)
  if (detail.status === 401) signInAgain()
  return detail.message
}
export default function Operations() {
  const [retry, setRetry] = useState(0)
  const [data, set] = useState<Data>()
  const { navigate } = useStaff()
  const view = selectedSection(useSearchParams().get('section'))
  const [busy, wait] = useState(false)
  const [error, warn] = useState('')
  useEffect(() => {
    let active = true
    staffRequest<Data>('/operations').then(result => { if (active) set(result) })
      .catch(e => { if (active) warn(issue(e)) })
    return () => { active = false }
  }, [retry])
  const change: Change = async (action, id, extra) => {
    if (busy) return false
    wait(true)
    warn('')
    try {
      set(await staffRequest<Data>('/operations', 'PUT', { action, id, ...extra }))
      return true
    } catch (e) { warn(issue(e)); return false }
    finally { wait(false) }
  }
  return <div className="operations">
    <Heading title={sections[view]} subtitle={guidance[view]}>
      {data && view === 'stats' && <Button action="export" onClick={() => void staffRequest<Data['stats']>('/operations/report').then(exportSummary).catch(e => warn(issue(e)))}>Xuất CSV tổng hợp</Button>}
    </Heading>
    <fieldset disabled={busy} className="stack">
      <SectionNav<keyof typeof sections> admin label="Chọn mục quản lý" options={sections} selected={view}
        onSelect={section => navigate(operationsPath(section))}/>
      {error && <p className="error" role="alert">{error} <button className="text-btn" onClick={() => { warn(''); setRetry(n => n + 1) }}>Tải lại</button></p>}
      {!data && !error && <p role="status">Đang tải…</p>}
      {view === 'surveys' && <Surveys/>}
      {view === 'stats' && <CompletionStats/>}
      {data && view === 'stats' && <FamilyCharts stats={data.stats}/>}
      {data && view === 'employees' && <Staff employees={data.employees} change={change}/>}
      {view === 'schools' && <Schools/>}
      {view === 'permissions' && <Permissions/>}
      {view === 'billing' && <Billing/>}
      {view === 'settings' && <Configuration/>}
      {data && (view === 'log' || view === 'trials' || view === 'tickets' || view === 'users') &&
        <Activity key={view} view={view} data={data} change={change} />}
    </fieldset>
  </div>
}
