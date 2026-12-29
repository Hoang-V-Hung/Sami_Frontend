'use client'

import { useState, type ReactNode } from 'react'
import { OfficeContext } from './StaffContext'
import type { Office } from '@/components/workspace/model'


// Keep the dashboard snapshot only for this tab's login. Sign-in and sign-out
// start a new document, so no staff data is persisted in browser storage.
export function OfficeProvider({ children }: { children: ReactNode }) {
  const state = useState<Office>()
  return <OfficeContext.Provider value={state}>{children}</OfficeContext.Provider>
}
