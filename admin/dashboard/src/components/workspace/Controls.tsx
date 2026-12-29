import { useResource } from '@game/ui/useResource'
import { staffRequest } from '@/lib/staff'
import type { TopicRow } from '@shared/topics'
import { LessonFields } from './views/LessonFields'
import { defaultTopic, isTopic, topics } from '@shared/topics'
import { useEffect, useState, type ReactNode } from 'react'
import { Icon, type IconName } from '@game/ui/Icon'
import { states, type Status, type Project } from './model'

type ButtonProps = {
  children: ReactNode
  action: string
  icon?: IconName
  kind?: 'primary' | 'secondary' | 'danger' | 'ghost'
  onClick?: () => void
  form?: string
  disabled?: boolean
}

export function Button({ children, action, icon, kind = 'primary', onClick, form, disabled }: ButtonProps) {
  return (
    <button
      type={form ? 'submit' : 'button'}
      form={form}
      disabled={disabled}
      data-action={action}
      onClick={onClick}
      className={'btn ' + kind}
    >
      {icon && <Icon name={icon} />}
      {children}
    </button>
  )
}

export function Heading({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children?: ReactNode
}) {
  useEffect(() => {
    document.title = title + ' · 12 Giây'
  }, [title])
  return (
    <div className="heading-row flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 id="page-heading" tabIndex={-1} className="text-2xl font-bold text-gray-900 dark:text-white">
          {title}
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
      </div>
      {children}
    </div>
  )
}

export function Badge({ status }: { status: Status }) {
  return <span className={'chip state-' + status}>{states[status]}</span>
}

export function Fields({ value, disabled }: { value?: Project; disabled: boolean }) {
  const { data } = useResource<TopicRow[]>(staffRequest,'/topics')
  const [topic, choose] = useState(value?.topic ?? defaultTopic)
  return (
    <>
      <div className="form-row">
        <label htmlFor="draftTitle">Tên tình huống</label>
        <input
          id="draftTitle"
          name="title"
          required
          maxLength={88}
          disabled={disabled}
          defaultValue={value?.title}
          placeholder="Tên kịch bản"
          onChange={(event) => event.target.setCustomValidity('')}
        />
      </div>
      <div className="form-row">
        <label htmlFor="draftTopic">Chủ đề trong thư viện</label>
        <select id="draftTopic" name="topic" value={topic} onChange={e => { if (isTopic(e.target.value)) choose(e.target.value) }} disabled={disabled}>
          {(data?.map(t => [t.code,t.title + (t.visible ? '' : ' · đang ẩn')]) ?? Object.entries(topics)).map(([key, label]) => (
            <option value={key} key={key}>{label}</option>
          ))}
        </select>
      </div>
      <div className="form-row">
        <label htmlFor="draftBody">Mô tả bối cảnh</label>
        <textarea
          id="draftBody"
          name="summary"
          required
          maxLength={1000}
          disabled={disabled}
          defaultValue={value?.summary}
          placeholder="Tình huống, nhân vật và mục tiêu của câu chuyện"
          onChange={(event) => event.target.setCustomValidity('')}
        />
      </div>
      {value && <LessonFields value={value} topic={topic} locked={disabled}/>}
    </>
  )
}
