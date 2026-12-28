import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { Icon, type IconName } from './Icon'

export function Button({
  children,
  action,
  onClick,
  kind = 'primary',
  icon,
  disabled = false,
}: {
  children: ReactNode
  action?: string
  onClick: () => void
  kind?: string
  icon?: IconName
  disabled?: boolean
}) {
  return (
    <button type="button" className={'btn ' + kind} data-a={action} onClick={onClick} disabled={disabled}>
      {icon && <Icon name={icon} />}
      <span>{children}</span>
    </button>
  )
}

export function Figure({ who, size = 100 }: { who: number; size?: number }) {
  return (
    <span
      className={'figure f' + who}
      style={{ '--x': '50%', '--size': size + '%' } as CSSProperties}
      aria-hidden="true"
    />
  )
}

export function Avatar({ who }: { who: number }) {
  return (
    <span aria-hidden="true" className={'cast-avatar cast-' + (who ? 'an' : 'minh')}>
      <Figure who={who} size={167} />
    </span>
  )
}
export function Brand() {
  return <span className="game-stamp"></span>
}

export function Modal({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog id="modal" ref={ref} aria-labelledby="modal-title" onCancel={close}>
      <header>
        <h2 id="modal-title">{title}</h2>
        <button aria-label="Đóng" className="icon-btn" onClick={close}>
          <Icon name="close" />
        </button>
      </header>
      <div className="modal-body">{children}</div>
    </dialog>
  )
}
