import { useEffect, useState } from 'react'
import { backgrounds } from '@shared/model'
import { playSample, stopLine } from '@/voice/player'
import { Icon } from '@game/ui/Icon'
import { useSpeechInfo } from '@/voice/useSpeechInfo'
import { roles, profiles } from '@shared/catalog'
import { kinds } from '@shared/schema'
import type { StudioDoc } from '@shared/model'

export function ScriptPanel({ doc }: { doc: StudioDoc }) {
  const speech = useSpeechInfo()
  const [location, select] = useState(-1)
  const [playing, set] = useState<number>()
  const [message, warn] = useState('')
  useEffect(() => () => stopLine(), [])
  const names = new Map(doc.scenes.map((s) => [s.id, s.title]))
  const openings = new Map(doc.chapters?.map((c, index) => [c.start, { ...c, index }]))
  const sceneName = (id: number) => names.get(id) || 'Chưa nối cảnh'
  const cast = roles.map((role) => {
    const chosen = doc.casting?.[role.who]
    const profile = profiles.find((p) => p.id === (chosen?.profile || role.defaultId))
    const voice = speech.device ? 'Thiết bị' : speech.voices?.[profile?.id ?? ''] ?? profile?.name
    return { who: role.who, profile:profile?.id, rate:chosen?.rate ?? 1, label: chosen?.label || role.label, voice }
  })
  return (
    <section className="panel script">
      <h2>Nội dung kịch bản</h2>
      {doc.chapters && <p>{doc.chapters.length} chương · Hai góc nhìn · Ba lựa chọn cho mỗi vai trong từng chương</p>}
      <details className="scene">
        <summary>Giọng nói và bối cảnh</summary>
        {cast.map(c => <div className="list-item" key={c.who}>
          <div className="body"><strong>{c.label}</strong><p>{c.voice} · Tốc độ {c.rate}×</p></div>
          <button className="btn secondary" type="button" disabled={playing !== undefined && playing !== c.who}
            onClick={async () => {
              if (!c.profile) return
              if (playing !== undefined) { stopLine(); set(undefined); return }
              set(c.who)
              warn('')
              try { await playSample(c.profile,c.rate,text => warn(text)) } finally { set(undefined) }
            }}><Icon name={playing===c.who?'pause':'sound'}/>{playing===c.who?'Dừng':'Nghe thử'}</button>
        </div>)}
        {message && <p role="alert">{message}</p>}
        <div className="grid gap-2 sm:grid-cols-3 my-4">
          {backgrounds.map((title,i) => <button type="button" key={title} aria-pressed={location===i}
            className="rounded-xl border p-2 text-left aria-pressed:ring-2 aria-pressed:ring-blue-500"
            onClick={() => select(i===location ? -1 : i)}>
            <span className="block rounded-lg aspect-video mb-2" style={{
              background:"url('/game/locations.webp') center "+(i*50)+"% / auto 300%",
            }}/>
            <strong>{title}</strong><span className="meta block">{doc.scenes.filter(s => s.bg===i).length} cảnh</span>
          </button>)}
        </div>
      </details>
      {location>=0 && <button className="text-btn" onClick={() => select(-1)}>{backgrounds[location]} · Xem tất cả cảnh</button>}
      {doc.scenes.map((scene, i) => (location===-1 || location===scene.bg) && (
        <details className="scene" key={scene.id}>
          <summary>
            {openings.has(scene.id) ? 'Chương ' + (openings.get(scene.id)!.index + 1) + ' · ' : (i + 1) + '. '}
            {scene.title || 'Chưa đặt tên'} <span className="meta">{kinds[scene.type][0]}</span>
          </summary>
          {scene.lines.map((line, index) => (
            <p key={index}>
              <b>{cast.find((c) => c.who === line.who)?.label}
                {doc.chapters && (scene.type === 'choice' || (scene.type === 'effect' &&
                  index >= scene.lines.length - 3 && index < scene.lines.length - 1)) && ' nghĩ thầm'}
              </b> &nbsp;{line.text}
            </p>
          ))}
          {openings.has(scene.id) ? (
            <p>Chọn vai → <strong>{sceneName(scene.to)}</strong> hoặc <strong>{sceneName(openings.get(scene.id)!.an)}</strong></p>
          ) : scene.type === 'choice' ? (
            <>
              <p>
                <b>{scene.question}</b>
              </p>
              <ol type="A">
                {scene.options.map((option, index) => (
                  <li key={index}>
                    {option.text} → <strong>{sceneName(option.to)}</strong>
                  </li>
                ))}
              </ol>
            </>
          ) : (
            scene.type !== 'end' && (
              <p>
                Tiếp theo → <strong>{sceneName(scene.to)}</strong>
              </p>
            )
          )}
        </details>
      ))}
      <details className="scene">
        <summary>Hướng dẫn phụ huynh</summary>
        <ol>
          {doc.guide.map((value, index) => (
            <li key={index}>{value}</li>
          ))}
        </ol>
      </details>
    </section>
  )
}
