const icons: Record<string, string> = {
  speaker: 'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',
  muted: 'M3 9h4l5-4v14l-5-4H3zM16 9l6 6M22 9l-6 6',
  add: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  right: 'M9 6l6 6-6 6',
  left: 'M15 6l-6 6 6 6',
  down: 'M6 9l6 6 6-6',
  up: 'M6 15l6-6 6 6',
  next: 'M4 12h16m-7-7 7 7-7 7',
  go: 'M6 18 18 6M7 6h11v11',
  undo: 'M9 5 3 11l6 6M3 11h11a7 7 0 0 1 7 7',
  redo: 'm15 5 6 6-6 6m6-6H10a7 7 0 0 0-7 7',
  check: 'm5 12 4 4L19 6',
  saved: 'M20 11v1a9 9 0 1 1-5-8m-7 7 4 4 9-10',
  play: 'M6 4q0-2 2-1l12 8q1.5 1 0 2L8 21q-2 1-2-1z',
  pen: 'm4 16-1 5 5-1L21 7q1-1-1-3t-3-1ZM14 6l4 4',
  copy: 'M9 9h12v12H9zM5 15H3V3h12v2',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 5v6m4-6v6',
  flow: 'M3 9h6v6H3zM15 3h6v6h-6zM15 15h6v6h-6zM9 12h3m3-6h-3v12h3',
  fork: 'M4 19v-4q0-4 4-4h12m-4-4 4 4-4 4M4 5v1q0 5 5 5',
  image:
    'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 17l5-5 4 4 5-6 4 5M10 8a1.4 1.4 0 1 1-2.8 0 1.4 1.4 0 0 1 2.8 0',
  chat: 'M6 4h12q3 0 3 3v8q0 3-3 3H9l-6 3V7q0-3 3-3ZM8 9h8m-8 4h4',
  scene: 'M4 4h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V5q0-1 1-1M9 4v16M3 9h6m-6 5h6',
  screen: 'M4 4h16q1 0 1 1v10q0 1-1 1H4q-1 0-1-1V5q0-1 1-1M12 16v4M8 20h8',
  phone: 'M7 2h10q1 0 1 1v18q0 1-1 1H7q-1 0-1-1V3q0-1 1-1M11 19h2',
  heart: 'M12 21 4 13C-2 6 7-1 12 6c5-7 14 0 8 7z',
  book: 'M2 5Q7 3 12 6q5-3 10-1v14q-5-2-10 1-5-3-10-1ZM12 6v14',
  people: 'M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 20q0-5 7-5t7 5M16 4q6 3 0 8m2 3q4 1 4 5',
  checkList: 'm2 6 2 2 4-5M12 6h9M2 14l2 2 4-5M12 14h9M12 20h9',
  more: 'M5 12h.2m6.8 0h.2m6.8 0h.2',
  save: 'M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6',
  open: 'M12 16V4M7 9l5-5 5 5M3 15v6h18v-6',
  move: 'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3',
  fit: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  warn: 'M12 3 2 21h20zM12 10v4m0 3v.2',
  flag: 'M5 21V4q4-2 8 0t7 0v10q-3 2-7 0t-8 0',
  pin: 'M4 4h16v16H4zM4 9h16m-5 0v11',
}
export function ic(k: string, n = 18) {
  return `<svg width="${n}" height="${n}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="${k === 'more' ? 3.8 : 1.8}" stroke-linecap="round" stroke-linejoin="round" fill="${k === 'play' ? 'currentColor' : 'none'}" aria-hidden="true"><path d="${icons[k]}"/></svg>`
}
export const esc = (v: unknown) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x]!,
  )
export const btn = (a: string, k: string | null, label = '', cls = '', hint = '', extra = '') =>
  `<button type="button" class="btn ${cls} ${label ? '' : 'square'}" data-do="${a}" ${hint ? 'title="' + esc(hint) + '" aria-label="' + esc(hint) + '"' : ''} ${extra}>${k ? ic(k) : ''}${label}</button>`
export const pill = (i: number) => `<b class="tag c${i % 3}">${letter(i)}</b>`
export const letter = (i: number) => String.fromCharCode(i + 65),
  pad = (n: number) => String(n).padStart(2, '0'),
  clone = <T>(x: T): T => structuredClone(x)
