'use client'

import Link from 'next/link'
import type { ComponentProps } from 'react'
import { useStaff } from '@/context/StaffContext'

type Props = Omit<ComponentProps<typeof Link>, 'href' | 'onNavigate'> & {
  href: string
  onFollow?: () => void
}

export function WorkspaceLink({ href, onFollow, ...props }: Props) {
  const { busy, navigate } = useStaff()
  const path = href.startsWith('?') ? '/admin' + href : href
  return (
    <Link {...props} href={path} prefetch={false} onNavigate={event => {
      event.preventDefault()
      if (!busy && navigate(path)) onFollow?.()
    }} />
  )
}
