import { useState, useEffect, type ReactNode } from 'react'
import { openVoiceLibrary } from '@/voice/library'
import { preferences } from '@/voice/player'
import { profiles } from '@shared/catalog'
import type { Casting } from '@shared/model'
import { Button, Modal } from './Controls'
import { Icon } from './Icon'

import { labels, type Settings, type Preferences } from './useSettings'
export function Tools({ prefs, children }: { prefs: Preferences; children?: ReactNode }) {
  const voice = prefs.values.voice
  return (
    <div className="game-tools">
      <button
        className="hud-icon"
        data-a="game-voice"
        aria-label={voice ? 'Tắt giọng kể' : 'Bật giọng kể'}
        aria-pressed={voice}
        onClick={() => prefs.toggle('voice')}
      >
        <Icon name={voice ? 'sound' : 'muted'} />
      </button>
      <button
        className="hud-icon"
        data-a="game-prefs"
        aria-label="Cài đặt trải nghiệm"
        onClick={() => prefs.show(true)}
      >
        <Icon name="settings" />
      </button>
      {children}
    </div>
  )
}

export function SettingsDialog({
  prefs,
  casting,
  onApply,
}: {
  prefs: Preferences
  casting?: Casting
  onApply?: (cast: Casting) => void
}) {
  const [choice, setChoice] = useState(() => casting ?? preferences())
  const [status, update] = useState('Đang kiểm tra VieNeu…')
  const close = () => prefs.show(false)
  useEffect(() => {
    fetch('/api/speech', { signal: AbortSignal.timeout(4000) })
      .then((r) => r.json())
      .then(({ enabled }) =>
        update(enabled ? 'VieNeu đọc từng câu theo giọng đã chọn.' : 'Máy chủ chưa bật giọng đọc VieNeu.'),
      )
      .catch(() => update('Chưa kết nối được máy chủ giọng nói.'))
  }, [])
  const narrator = profiles.find((p) => p.id === choice[-1]?.profile)
  function option(key: keyof Settings) {
    return (
      <div className="setting" key={key}>
        <b>{labels[key]}</b>
        <button
          className="switch"
          data-a={'game-' + key}
          role="switch"
          aria-label={labels[key]}
          aria-checked={prefs.values[key]}
          onClick={() => prefs.toggle(key)}
        >
          <span />
        </button>
      </div>
    )
  }
  return (
    <Modal title="Cài đặt trải nghiệm" close={close}>
      {option('voice')}
      <button
        className="pick-cast"
        data-a="cast-open"
        onClick={() =>
          openVoiceLibrary({
            casting: choice,
            onApply: (selection) => {
              setChoice(selection)
              onApply?.(selection)
            },
          })
        }
      >
        <Icon name="sound" size={27} />
        <span>
          <strong>Chọn giọng theo vai</strong>
          <small>Người kể · {narrator?.name}</small>
        </span>
      </button>
      <div className="voice-note">{status}</div>
      {option('balloons')}
      {option('print')}
      {option('sound')}
      {option('type')}
      {option('calm')}
      <Button action="dismiss" icon="check" onClick={close}>
        Xong
      </Button>
    </Modal>
  )
}
