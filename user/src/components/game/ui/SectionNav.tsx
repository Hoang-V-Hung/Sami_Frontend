import { Icon, type IconName } from './Icon'

type Props<K extends string> = {
  options: Partial<Record<K,string>>
  selected: K
  label: string
  onSelect: (section: K) => void
  admin?: boolean
  icons?: Partial<Record<K, IconName>>
}

export function SectionNav<K extends string>({ options,selected,label,onSelect,admin,icons }:Props<K>) {
  const entries = Object.entries(options) as [K,string][]
  const compact = !icons && entries.length >= 4
  return <nav aria-label={label} className={compact ? 'section-nav compact-nav' : 'section-nav'}>
    {compact && <label className="section-dropdown">{label}
      <select value={selected} onChange={e => onSelect(e.target.value as K)}>
        {entries.map(([key,text]) => <option key={key} value={key}>{text}</option>)}
      </select>
    </label>}
    <div className={admin ? 'section-links flex flex-wrap gap-2' : 'section-links story-filters'}>
      {entries.map(([key,text]) => <button type="button" key={key} data-action={key}
        className={admin ? 'btn ' + (selected===key?'primary':'secondary') : undefined}
        aria-pressed={selected===key} onClick={() => onSelect(key)}>
          {icons?.[key] && <Icon name={icons[key]} size={21}/>}
          {text}
        </button>)}
    </div>
  </nav>
}
