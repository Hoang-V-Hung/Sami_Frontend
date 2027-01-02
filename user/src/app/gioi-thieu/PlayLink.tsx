import Link from 'next/link'
import { standalone } from '@/lib/api/game'
import styles from './intro.module.css'

export function PlayLink({ prominent = false }: { prominent?: boolean }) {
  const className = `${styles.key} ${styles.gold}${prominent ? ' ' + styles.start : ''}`
  return <Link href={standalone ? '#cach-choi' : '/?view=login'} prefetch={false} className={className}>
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" stroke="none" d="M4 4.25c0-1.7 1.86-2.72 3.3-1.86l13.1 7.75c1.4.84 1.4 2.88 0 3.72L7.3 21.6A2.16 2.16 0 0 1 4 19.75Z"/>
    </svg>
    Chơi ngay
  </Link>
}
