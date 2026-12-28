import { actorNames, backgrounds, type Scene, type StudioDoc } from '@shared/model'
import { createSaver, type Initial } from '../data/storage'
import { saved } from '../data/persistence'

export type Snapshot = { doc: StudioDoc; id: number; line: number; tab: string }
type Drag = {
  el: HTMLElement
  x: number
  a: Scene['cast'][number]
  start: number
  width: number
  moved: boolean
}
type Events = GlobalEventHandlersEventMap & WindowEventMap

export function createEditor(initial: Initial, root: HTMLElement, signal: AbortSignal) {
  const { project: staff, doc } = initial
  const $ = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!
  const $$ = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector))
  function listen<K extends keyof Events>(
    target: EventTarget,
    type: K,
    handler: (e: Events[K] & { target: HTMLElement }) => void,
  ) {
    target.addEventListener(type, handler as EventListener, { signal })
  }
  const first = doc.scenes.find((s) => s.type === 'choice') || doc.scenes[0]
  const defaultNames: string[] = [...actorNames]
  const saver = createSaver((next, reason, code) => saved(ctx, next, reason, code), staff)
  const ctx = {
    initial,
    root,
    signal,
    $,
    $$,
    listen,
    staff,
    doc,
    saver,
    adminUrl: staff ? '/admin?project=' + encodeURIComponent(staff.id) : '/admin',
    dlg: $<HTMLDialogElement>('#popup'),
    defaultNames,
    names: defaultNames,
    bgNames: backgrounds,
    guideNames: ['Mở lời', 'Lắng nghe', 'Kết nối'],
    statusText: {
      saved: 'Đã lưu',
      saving: 'Đang lưu…',
      local: 'Đã lưu trên máy',
      offline: 'Ngoại tuyến',
      error: 'Chưa lưu',
    },
    status: initial.status,
    id: first.id,
    line: 0,
    tab: first.type === 'choice' ? 'links' : 'voice',
    mode: 'edit',
    phone: false,
    actor: 0,
    zoom: 1,
    undo: [] as Snapshot[],
    redo: [] as Snapshot[],
    timer: undefined as ReturnType<typeof setTimeout> | undefined,
    dragTimer: undefined as ReturnType<typeof setTimeout> | undefined,
    drag: null as Drag | null,
    swallow: false,
    player: null as { id: number; line: number } | null,
    edited: null as HTMLElement | null,
    voiceOn: true,
    voiceRequest: 0,
    saveError: '',
    saveBlocked: false,
  }
  root.classList.toggle('staff', Boolean(staff))
  return ctx
}
export type Editor = ReturnType<typeof createEditor>
