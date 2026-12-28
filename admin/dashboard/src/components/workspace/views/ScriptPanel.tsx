import { roles, profiles } from '@shared/catalog'
import { kinds } from '@shared/schema'
import type { Script } from '../model'

export function ScriptPanel({ doc }: { doc: Script }) {
  const names = new Map(doc.scenes.map((s) => [s.id, s.title]))
  const sceneName = (id: number) => names.get(id) || 'Chưa nối cảnh'
  const cast = roles.map((role) => {
    const chosen = doc.casting?.[role.who]
    const profile = profiles.find((p) => p.id === (chosen?.profile || role.defaultId))
    return { who: role.who, label: chosen?.label || role.label, voice: profile?.name }
  })
  return (
    <section className="panel script">
      <h2>Nội dung kịch bản</h2>
      <p className="meta">{cast.map((c) => c.label + ' · ' + c.voice).join('   /   ')}</p>
      {doc.scenes.map((scene, i) => (
        <details className="scene" key={scene.id}>
          <summary>
            {i + 1}. {scene.title || 'Chưa đặt tên'} <span className="meta">{kinds[scene.type][0]}</span>
          </summary>
          {scene.lines.map((line, index) => (
            <p key={index}>
              <b>{cast.find((c) => c.who === line.who)?.label}</b> &nbsp;{line.text}
            </p>
          ))}
          {scene.type === 'choice' ? (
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
