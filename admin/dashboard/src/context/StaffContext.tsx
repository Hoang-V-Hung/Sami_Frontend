'use client'

import { createContext, useContext } from 'react'
import type { Office, Page } from '@/components/workspace/model'

interface StaffControls {
  office: Office
  page: Page
  busy: boolean
}

export const StaffContext = createContext<StaffControls | undefined>(undefined)

export function useStaff() {
  const value = useContext(StaffContext)
  if (!value) throw new Error('StaffContext is missing')
  return value
}
