import Image from 'next/image'
import { WorkspaceLink } from '@/components/workspace/WorkspaceLink'

export const adminName = 'SAMI'

export function AdminBrand({ studio = false, compact = false }: { studio?: boolean; compact?: boolean }) {
  const HomeLink = studio ? 'a' : WorkspaceLink
  return (
    <HomeLink
      href="/admin"
      aria-label="Về tổng quan"
      title="Về tổng quan"
      data-do={studio ? 'home' : undefined}
      className={studio ? 'brand' : 'flex items-center gap-3 px-1 text-gray-900 dark:text-white'}
    >
      <Image src="/favicon.svg" unoptimized alt="" width={36} height={36} />
      {!compact && (
        <span>
          <strong className="font-semibold">{adminName}</strong>
          {studio && <span className="brand-back"></span>}
        </span>
      )}
    </HomeLink>
  )
}
