import { useSpeechInfo } from '@/voice/useSpeechInfo'
import { roles, profiles } from '@shared/catalog'
import { kinds } from '@shared/schema'
import type { StudioDoc } from '@shared/model'

export function ScriptPanel({ doc }: { doc: StudioDoc }) {
  const speech = useSpeechInfo()
  const names = new Map(doc.scenes.map((s) => [s.id, s.title]))
  const openings = new Map(doc.chapters?.map((c, index) => [c.start, { ...c, index }]))
  const sceneName = (id: number) => names.get(id) || 'Chưa nối cảnh'
  const cast = roles.map((role) => {
    const chosen = doc.casting?.[role.who]
    const profile = profiles.find((p) => p.id === (chosen?.profile || role.defaultId))
    const voice = speech.device ? 'Thiết bị' : speech.voices?.[profile?.id ?? ''] ?? profile?.name
    return { who: role.who, label: chosen?.label || role.label, voice }
  })
  return (
    <section className="panel script">
      <h2>Nội dung kịch bản</h2>
      {doc.chapters && <p>{doc.chapters.length} chương · Hai góc nhìn · Ba lựa chọn cho mỗi vai trong từng chương</p>}
      <p className="meta">{cast.map((c) => c.label + ' · ' + c.voice).join('   /   ')}</p>
      {doc.scenes.map((scene, i) => (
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
