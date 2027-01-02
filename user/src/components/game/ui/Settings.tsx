import { useSpeechInfo } from '@/voice/useSpeechInfo'
import { useState } from 'react'
import { openVoiceLibrary } from '@/voice/library'
import { preferences } from '@/voice/player'
import { profiles } from '@shared/catalog'
import type { Artwork, Casting } from '@shared/model'
import { Button, Modal, Switch } from './Controls'
import { SpeechNotice } from './SpeechNotice'
import { Icon } from './Icon'

import { labels, type Settings, type Preferences } from './useSettings'
export function SettingsDialog({
  prefs,
  casting,
  art,
  onApply,
}: {
  prefs: Preferences
  casting?: Casting
  art?: Artwork
  onApply?: (cast: Casting) => void
}) {
  const [choice, setChoice] = useState(() => casting ?? preferences())
  const [draft, change] = useState(prefs.values)
  const status = useSpeechInfo()
  const [notice, setNotice] = useState<string>()
  const close = () => prefs.show(false)
  const narrator = profiles.find((p) => p.id === choice[-1]?.profile)
  function option(key: keyof Settings) {
    return (
      <div className="setting" key={key}>
        <b><Icon name={({voice:'sound', sound:'play', print:'chat',type:'book',calm:'eye'} as const)[key]}/>{labels[key]}</b>
        <Switch label={labels[key]} checked={draft[key]} action={'game-' + key}
          onChange={value => change(prev => ({ ...prev, [key]: value }))}/>
      </div>
    )
  }
  return (
    <Modal title="Cài đặt trải nghiệm" close={close}>
      {notice && <SpeechNotice message={notice} close={() => setNotice(undefined)}/>}
      {option('voice')}
      <button
        className="pick-cast"
        data-a="cast-open"
        onClick={() =>
          openVoiceLibrary({
            casting: choice,
            onUnavailable: setNotice,
            art,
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
          <small>Người kể · {status.device ? 'Thiết bị' : status.voices?.[narrator?.id ?? ''] ?? narrator?.name}</small>
        </span>
      </button>
      <div className="voice-note">{status.message}</div>
      {option('print')}
      {option('sound')}
      {option('type')}
      {option('calm')}
      <div className="actions"><Button kind="outline" onClick={close}>Hủy</Button>
        <Button action="dismiss" kind="gold" onClick={() => {
          for (const k of Object.keys(draft) as (keyof Settings)[]) if (draft[k] !== prefs.values[k]) prefs.toggle(k)
          close()
        }}>Áp dụng</Button></div>
    </Modal>
  )
}
