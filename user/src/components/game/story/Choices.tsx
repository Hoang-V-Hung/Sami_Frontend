import type { Book, Role } from '@shared/model'
import { Figure } from '../ui/Controls'
import { Icon } from '../ui/Icon'
import { chapter, thought, type Progress, type Frame } from './progress'

export function Roles({ book, p, pick }: { book: Book; p: Progress; pick: (role: Role) => void }) {
  return (
    <div className="portraits book-cards">
      {(['minh', 'an'] as const).map((role, i) => (
        <button
          key={role}
          className={'person-option pov-' + role}
          data-a={'book-role:' + role}
          onClick={() => pick(role)}
        >
          <span className="actor-portrait">
            <Figure who={i} size={150} />
          </span>
          <strong>{book.bookNames[role]}</strong>
          <p>{p.stage === 'thought' ? thought(book, p, role) : book.bio[role][chapter(p)]}</p>
          <span className="pick-label">
            {role === p.role ? 'Giữ vai' : p.role ? 'Đổi sang' : 'Vào vai'} {book.bookNames[role]}{' '}
            <Icon name="play" size={14} />
          </span>
        </button>
      ))}
    </div>
  )
}

export function Answers({
  scene,
  selected,
  select,
  prefix,
}: {
  scene: Frame
  selected: number
  select: (i: number) => void
  prefix: string
}) {
  return (
    <div className="answers">
      {scene.options.map((o, i) => (
        <button
          key={i}
          className={'answer ' + (i === selected ? 'selected' : '')}
          data-a={prefix + '-option:' + i}
          aria-pressed={selected === i}
          onClick={() => select(i)}
        >
          <span className="letter">{'ABCDEF'[i]}</span>
          <span>{o.text}</span>
          {selected === i && <Icon name="check" />}
        </button>
      ))}
    </div>
  )
}
