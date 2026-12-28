import { esc } from './controls'

export function field(key: string, value: string, hint = '', rows = 0, max = 220) {
  return rows
    ? `<textarea data-field="${key}" rows="${rows}" maxlength="${max}" aria-label="${esc(hint)}" placeholder="${esc(hint)}">${esc(value)}</textarea>`
    : `<input data-field="${key}" value="${esc(value)}" maxlength="${max}" aria-label="${esc(hint)}" placeholder="${esc(hint)}">`
}

export function option(v: string | number, text: string, current: string | number) {
  return `<option value="${v}" ${v === current ? 'selected' : ''}>${esc(text)}</option>`
}
