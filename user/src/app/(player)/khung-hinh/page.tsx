import Story from '@/App'
import '@/styles/reset.css'
import '@/styles/app.css'

export const metadata = { title: 'Sự thật ngoài khung hình' }
export const viewport = { themeColor: '#0e596c' }

export default function FrameStoryPage() {
  return (
    <div id="root">
      <Story />
    </div>
  )
}
