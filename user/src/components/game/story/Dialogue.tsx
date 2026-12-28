import { useState, type CSSProperties } from 'react'
import { Icon } from '../ui/Icon'
import type { Speech } from './useSpeech'

export function Echo({ speech }: { speech: Speech }) {
  if (!speech.line?.text) return null
  return (
    <button className="echo" data-a="game-echo" onClick={speech.echo} aria-label="Nghe lại">
      <Icon name="sound" />
      <span>Nghe lại</span>
    </button>
  )
}
export function Dialogue({
  words,
  bindCaption,
  label,
  animate,
}: {
  words: string
  bindCaption: Speech['bindCaption']
  label: string
  animate: boolean
}) {
  const [shown, show] = useState(false)
  const ms = words.length > 80 ? 86 : words.length > 45 ? 110 : 138
  return (
    <div ref={bindCaption} style={{ '--word-time': ms + 'ms' } as CSSProperties}>
      <div className="speaker">{label}</div>
      {!animate ? (
        <p className="spoken">{words}</p>
      ) : (
        <button
          className={'spoken word-reveal' + (shown ? ' shown' : '')}
          data-a="game-show"
          aria-label={words + ' Hiện cả câu'}
          onClick={() => show(true)}
          title="Hiện cả câu"
        >
          <span aria-hidden="true">
            {words.split(' ').map((word, i) => (
              <span key={i} data-word="" style={{ '--word-index': i } as CSSProperties}>
                {word}{' '}
              </span>
            ))}
          </span>
        </button>
      )}
    </div>
  )
}
