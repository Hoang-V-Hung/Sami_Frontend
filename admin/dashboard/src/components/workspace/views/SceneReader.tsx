import { useState } from 'react'
import type { StudioDoc } from '@shared/model'
import { kinds } from '@shared/schema'
import { SceneArtwork } from './SceneArtwork'

type Props = {
  doc: StudioDoc
  location: number
  clearLocation: () => void
  speaker: (id: number) => string
}

export function SceneReader({ doc, location, clearLocation, speaker }: Props) {
  const [current, choose] = useState(doc.scenes[0]?.id)
  const [trail, setTrail] = useState<number[]>([])
  const visible = location === -1 ? doc.scenes : doc.scenes.filter(s => s.bg === location)
  const index = Math.max(0, visible.findIndex(s => s.id === current))
  const scene = visible[index]
  if (!scene) return <p className="empty">Chưa có cảnh nào dùng phông nền này.</p>
  const opening = doc.chapters?.find(c => c.start === scene.id)

  function visit(id: number, back = false) {
    if (!visible.some(s => s.id === id)) clearLocation()
    setTrail(history => back ? history.slice(0, -1) : [...history.slice(-49), scene.id])
    choose(id)
  }
  function destination(id: number, text?: string) {
    const target = doc.scenes.find(s => s.id === id)
    return <button type="button" disabled={!target} onClick={() => visit(id)}>
      {text && <span>{text}</span>}
      <strong>{target ? '→ ' + target.title : 'Chưa nối cảnh'}</strong>
    </button>
  }
  return <div className="scene-reader">
    <div className="form-row">
      <label htmlFor="scene-select">Cảnh {index + 1} / {visible.length}</label>
      <select id="scene-select" value={scene.id} onChange={e => visit(Number(e.target.value))}>
        {visible.map((s, i) => <option key={s.id} value={s.id}>{i + 1} · {s.title || 'Chưa đặt tên'} · {kinds[s.type][0]}</option>)}
      </select>
    </div>
    {scene.caution && <p className="notice">Lưu ý trước cảnh · {scene.caution}</p>}
    <SceneArtwork scene={scene} art={doc.art} />
    <div aria-live="polite" className="reading-lines">
      {scene.lines.map((line, i) => <p key={i}>
        <strong>{speaker(line.who)}
          {doc.chapters && (scene.type === 'choice' || (scene.type === 'effect' &&
            i >= scene.lines.length - 3 && i < scene.lines.length - 1)) && ' nghĩ thầm'}
        </strong> &nbsp;{line.text}
      </p>)}
    </div>
    <div className="scene-paths">
      {opening ? <>
        <strong>Chọn góc nhìn</strong>
        {destination(scene.to)}{destination(opening.an)}
      </> : scene.type === 'choice' ? <>
        <strong>{scene.question}</strong>
        <ol>{scene.options.map((option, i) => <li key={i}>
          {destination(option.to, String.fromCharCode(65 + i) + '. ' + option.text)}
        </li>)}</ol>
      </> : scene.type === 'end' ? <strong>Hết truyện</strong> : destination(scene.to, 'Tiếp theo')}
    </div>
    <div className="actions">
      <button className="text-btn" disabled={!trail.length} onClick={() => visit(trail[trail.length - 1], true)}>Quay lại nhánh</button>
      <button className="btn secondary" disabled={!index} onClick={() => visit(visible[index - 1].id)}>Cảnh trước</button>
      <button className="btn secondary" disabled={index === visible.length - 1} onClick={() => visit(visible[index + 1].id)}>Cảnh sau</button>
    </div>
  </div>
}
