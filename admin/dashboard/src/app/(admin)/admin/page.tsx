import { Suspense } from 'react'
import { SidebarProvider } from '@/context/SidebarContext'
import { ThemeProvider } from '@/context/ThemeContext'
import '../../globals.css'
import AdminWorkspace from '@/components/workspace/AdminWorkspace'

export const metadata = { title: 'Quản trị' }
export const viewport = { themeColor: '#465fff', viewportFit: 'cover' }

export default function AdminPage() {
  return (
    <ThemeProvider>
      <SidebarProvider>
        <Suspense fallback={null}>
          <AdminWorkspace />
        </Suspense>
      </SidebarProvider>
    </ThemeProvider>
  )
}
