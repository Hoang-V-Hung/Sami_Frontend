import { Suspense } from 'react'
import StudioEditor from './_editor/StudioEditor'
import './_editor/studio.css'
import '@/voice/library.css'

export const metadata = { title: 'Studio · Biên tập kịch bản' }
export const viewport = { themeColor: '#6246de' }

export default function StudioPage() {
  return <Suspense fallback={null}><StudioEditor /></Suspense>
}
