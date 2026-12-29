'use client'

import { createContext, useContext, type Dispatch, type SetStateAction } from 'react'
import type { Office, Page } from '@/components/workspace/model'

type OfficeState = [Office | undefined, Dispatch<SetStateAction<Office | undefined>>]
export const OfficeContext = createContext<OfficeState | null>(null)

export function useOffice() {
  const state = useContext(OfficeContext)
  if (!state) throw new Error('OfficeProvider is missing')
  return state
}

interface StaffControls {
  office: Office
  page: Page
  busy: boolean
  selected: string
  navigate: (href: string, replace?: boolean) => boolean
  refresh: () => Promise<void>
}

export const StaffContext = createContext<StaffControls | undefined>(undefined)

export function useStaff() {
  const value = useContext(StaffContext)
  if (!value) throw new Error('StaffContext is missing')
  return value
}
