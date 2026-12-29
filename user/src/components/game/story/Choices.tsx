import { perspectives, type Book, type Role } from '@shared/model'
import { Figure } from '../ui/Controls'
import { Icon } from '../ui/Icon'
import { chapter, thought, type Progress } from '@shared/progress'

export function Roles({ book, p, pick }: { book: Book; p: Progress; pick: (role: Role) => void }) {
  return (
    <div className="portraits book-cards">
      {perspectives.map((role, i) => (
        <button
          key={role}
          className={'person-option pov-' + role}
          data-a={'book-role:' + role}
          onClick={() => pick(role)}
        >
          <span className="actor-portrait">
            <Figure who={i} art={book.art} size={150} />
          </span>
          <strong>{book.bookNames[role]}</strong>
          <p>{p.stage === 'thought' ? thought(book, p, role) : book.bio[role][chapter(p, book)]}</p>
          <span className="pick-label">
            {role === p.role ? 'Giữ vai' : p.role ? 'Đổi sang' : 'Vào vai'} {book.bookNames[role]}{' '}
            <Icon name="play" size={14} />
          </span>
        </button>
      ))}
    </div>
  )
}

export function Answers({ options, selected, select, prefix, disabled }: {
  options: (string | { text: string })[]
  selected?: number
  select: (i: number) => void
  prefix?: string
  disabled?: boolean
}) {
  return (
    <div className="answers">
      {options.map((option, i) => (
        <button
          key={i}
          className={'answer ' + (i === selected ? 'selected' : '')}
          data-a={prefix && prefix + '-option:' + i}
          disabled={disabled}
          aria-pressed={selected === i}
          onClick={() => select(i)}
        >
          <span className="letter">{'ABCDEF'[i]}</span>
          <span>{typeof option === 'string' ? option : option.text}</span>
          {selected === i && <Icon name="check" />}
        </button>
      ))}
    </div>
  )
}
