import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import type { Preferences } from './useSettings'
import { appearance } from '@shared/artwork'
import type { Artwork } from '@shared/model'
import { readerAges } from '@shared/lessons'
import { Icon, type IconName } from './Icon'

export function AgeOptions({ unit = false }: { unit?: boolean }) {
  return readerAges.map(age => <option key={age} value={age}>{age}{unit && ' tuổi'}</option>)
}

export function Petals() {
  return <div className="summer" aria-hidden="true">
    {[76, 97, 12, 64, 81, 57, 99, 46].map((x, i) =>
      <i key={x} style={{
        '--start': x + '%',
        '--delay': -i * 3.1 + 's',
        '--duration': 12 + (i % 4) * 2.7 + 's',
      } as CSSProperties}/>
    )}
  </div>
}

export function SamiMark({ avatar = 'plane' }: { avatar?: IconName }) {
  return <span className="sami-mark"><span><Icon name={avatar} size={25}/></span>SAMI</span>
}

export function StoryToolbar({ home, avatar = 'plane', disabled, children }: {
  home: () => void; avatar?: IconName; disabled?: boolean; children?: ReactNode
}) {
  return <header className="story-toolbar">
    <SamiMark avatar={avatar}/>
    <div className="game-tools">
      {children}
      <button className="menu-choice story-home" data-a="home" onClick={home} disabled={disabled}>
        <Icon name="home"/>Về trang chủ
      </button>
    </div>
  </header>
}

export function ToolButton({ icon, label, action, onClick, pressed }: {
  icon: IconName; label: string; action: string; onClick: () => void; pressed?: boolean
}) {
  return <button type="button" className="hud-icon" data-a={action} aria-label={label} title={label}
    aria-pressed={pressed} onClick={onClick}><Icon name={icon}/></button>
}

export function Switch({ label, checked, onChange, action }: {
  label: string; checked: boolean; onChange: (next: boolean) => void; action?: string
}) {
  const start = useRef<number | null>(null)
  const dragged = useRef(false)
  function select(next: boolean) {
    if (next !== checked) onChange(next)
  }

  return <button type="button" role="switch" className="switch" data-a={action}
    aria-label={label} aria-checked={checked}
    onPointerDown={e => {
      if (!e.isPrimary || e.button !== 0) return
      e.currentTarget.setPointerCapture(e.pointerId)
      start.current = e.clientX
      dragged.current = false
    }}
    onPointerUp={e => {
      if (!e.isPrimary || start.current === null) return
      const distance = e.clientX - start.current
      start.current = null
      dragged.current = Math.abs(distance) >= 7
      if (dragged.current) select(distance > 0)
    }}
    onPointerCancel={() => { start.current = null }}
    onClick={e => {
      if (!dragged.current || e.detail === 0) onChange(!checked)
      dragged.current = false
    }}
    onKeyDown={e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      e.preventDefault()
      select(e.key === 'ArrowRight')
    }}>
    <span/>
  </button>
}

export function SettingsButton({ prefs }: { prefs: Preferences }) {
  return <ToolButton icon="settings" action="game-prefs" label="Cài đặt trải nghiệm" onClick={() => prefs.show(true)}/>
}

export function Tools({ prefs, children, help }: { prefs: Preferences; children?: ReactNode; help?: () => void }) {
  const voice = prefs.values.voice
  return (
    <div className="game-tools">
      <ToolButton icon={voice ? 'sound' : 'muted'} action="game-voice" pressed={voice}
        label={voice ? 'Tắt giọng kể' : 'Bật giọng kể'} onClick={() => prefs.toggle('voice')}/>
      <SettingsButton prefs={prefs}/>
      {help && <ToolButton icon="help" action="help-story" label="Cần trợ giúp" onClick={help}/>}
      {children}
    </div>
  )
}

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

interface Portrait {
  who: number
  art?: Artwork
}

export function Figure({ who, art, size = 100, flip }: Portrait & { size?: number; flip?: boolean }) {
  const look = appearance(art, who)
  const style = {
    '--x': '50%',
    '--size': size + '%',
    ...(typeof look === 'string' && { background: 'url("' + look + '") center ' + (size > 100 ? 'top / cover' : 'bottom / contain') + ' no-repeat' }),
    ...(flip && { transform: 'translateX(-50%) scaleX(-1)' }),
  } as CSSProperties
  return <span className={typeof look === 'number' ? 'figure f' + look : 'figure'} style={style} aria-hidden="true" />
}

export function Avatar({ who, art }: Portrait) {
  return (
    <span aria-hidden="true" className={'cast-avatar cast-' + (who ? 'an' : 'minh')}>
      <Figure who={who} art={art} size={167} />
    </span>
  )
}

export function Dialog({ labelledBy, children, close, className }: {
  labelledBy: string; children: ReactNode; close: () => void; className?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog ref={ref} className={className} aria-labelledby={labelledBy} onCancel={close}>
      {children}
    </dialog>
  )
}

export function Modal({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  return (
    <Dialog labelledBy="modal-title" close={close}>
      <header>
        <h2 id="modal-title">{title}</h2>
        <button aria-label="Đóng" className="icon-btn" onClick={close}>
          <Icon name="close" />
        </button>
      </header>
      <div className="modal-body">{children}</div>
    </Dialog>
  )
}
