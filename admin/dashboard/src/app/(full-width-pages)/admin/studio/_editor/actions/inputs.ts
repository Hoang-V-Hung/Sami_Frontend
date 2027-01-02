import { canvas, redraw } from '../view/canvas'
import { editableArt } from '../data/artwork'
import { cur } from '../core/selection'
import { keep, change } from '../core/history'
import { sidebar } from '../view/sidebar'
import { save } from '../data/persistence'
import { panel } from '../view/panels'
import { sceneForm } from '../dialogs/scenes'
import { type Editor } from '../core/context'

export function bindInputs(ctx: Editor) {
  ctx.listen(ctx.root, 'focusin', (e) => {
    if (e.target.dataset.field?.startsWith('word:')) {
      ctx.line = +e.target.dataset.field.split(':')[1]
      canvas(ctx)
      ctx.$$('.editCard').forEach((el, i) => el.classList.toggle('focus', ctx.line === i))
    }
  })
  ctx.listen(ctx.root, 'input', (e) => {
    if (e.target.closest('#voice-library')) return
    const el = e.target as HTMLInputElement,
      key = el.dataset.field
    if (!key || el.tagName === 'SELECT') return
    const [kind, index] = key.split(':'),
      s = cur(ctx)
    if (ctx.edited !== el) {
      keep(ctx)
      ctx.edited = el
    }
    if (kind === 'word') s.lines[+index].text = el.value
    if (kind === 'question') s.question = el.value
    if (kind === 'caution') {
      if (el.value.trim()) s.caution = el.value.trim()
      else delete s.caution
    }
    if (kind === 'answer') s.options[+index].text = el.value
    if (kind === 'range') {
      ctx.doc.art ??= editableArt(ctx.doc)
      const p = s.cast.find((a) => a.who === ctx.actor)
      if (p && (index === 'x' || index === 'size' || index === 'y')) p[index] = +el.value
      el.previousElementSibling!.textContent = el.value + '%'
      sidebar(ctx)
    }
    save(ctx)
    redraw(ctx)
  })
  ctx.listen(ctx.root, 'focusout', (e) => {
    if (e.target === ctx.edited) ctx.edited = null
  })
  ctx.listen(ctx.root, 'change', (e) => {
    if (e.target.closest('#voice-library')) return
    const el = e.target as HTMLInputElement,
      key = el.dataset.field
    if (!key || el.tagName !== 'SELECT') return
    const [kind, index] = key.split(':'),
      s = cur(ctx),
      i = +index,
      v = +el.value
    if (kind === 'to') {
      if (v === -1) {
        panel(ctx)
        sceneForm(ctx, 'new', i)
        return
      }
      change(ctx, () => {
        ;(i < 0 ? s : s.options[i]).to = v
      })
    }
    if (kind === 'who')
      change(ctx, () => {
        ctx.line = i
        s.lines[i].who = v
      })
  })
}
