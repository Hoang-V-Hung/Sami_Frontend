import { addToScene, editableArt } from '../data/artwork'
import { sceneForm, addScene } from '../dialogs/scenes'
import { change, keep } from '../core/history'
import { list, seq } from '../core/selection'
import { closeModal, modal, cancel } from '../dialogs/modal'
import { btn } from '../view/controls'
import { save } from '../data/persistence'
import { go, editTab } from '../core/navigation'
import { render } from '../view/render'
import { note } from '../view/header'
import { panel } from '../view/panels'
import { redraw } from '../view/canvas'
import { type Editor } from '../core/context'
import { type Scene, type SceneKind } from '@shared/model'

export function sceneAction(ctx: Editor, k: string, i: number, s: Scene) {
  switch (k) {
    case 'rename':
    case 'metadata':
      sceneForm(ctx)
      break
    case 'apply':
      change(ctx, () => {
        s.title = ctx.$<HTMLInputElement>('#stitle').value.trim() || 'Chưa đặt tên'
        s.type = ctx.$<HTMLSelectElement>('#stype').value as SceneKind
        if (s.type !== 'talk' && s.type !== 'effect') delete s.caution
        if (s.type === 'choice' && !s.options.length) s.options = [0, 1, 2].map(() => ({ text: '', to: 0 }))
        const pos = +ctx.$<HTMLInputElement>('#position').value
        list(ctx).splice(list(ctx).indexOf(s), 1)
        list(ctx).splice(pos, 0, s)
        ctx.tab = s.type === 'choice' ? 'links' : 'voice'
        closeModal(ctx)
      })
      break
    case 'delete':
      modal(
        ctx,
        'Xóa cảnh ' + seq(ctx, ctx.id) + '?',
        '<p>Các liên kết đến cảnh này sẽ được bỏ trống. Bạn có thể dùng Kiểm tra để tìm và nối lại.</p>',
        cancel() + btn('yes-delete', 'trash', 'Xóa cảnh', 'danger'),
      )
      break
    case 'yes-delete':
      keep(ctx)
      list(ctx).splice(list(ctx).indexOf(s), 1)
      list(ctx).forEach((o) => {
        if (o.to === ctx.id) o.to = 0
        o.options.forEach((c) => {
          if (c.to === ctx.id) c.to = 0
        })
      })
      closeModal(ctx)
      save(ctx)
      go(ctx, list(ctx)[0].id)
      break
    case 'new':
      sceneForm(ctx, 'new', ['talk', 'effect'].includes(s.type) && !s.to ? -1 : -2)
      break
    case 'insert':
      sceneForm(ctx, 'new', -1)
      break
    case 'duplicate':
      addScene(ctx, true)
      break
    case 'create':
      addScene(ctx, false, i)
      break
    case 'moreline':
    case 'lessline':
    case 'turn':
      ctx.line = k === 'turn' ? i : ctx.line + (k === 'moreline' ? 1 : -1)
      render(ctx)
      break
    case 'up':
    case 'down':
      change(ctx, () => {
        const j = i + (k === 'up' ? -1 : 1)
        ;[s.lines[j], s.lines[i]] = [s.lines[i], s.lines[j]]
        ctx.line = j
      })
      break
    case 'delete-line':
      change(ctx, () => s.lines.splice(i, 1))
      break
    case 'new-line':
      if (s.lines.length >= 299) {
        note(ctx, 'Hãy chia nhỏ phân cảnh để dễ biên tập.')
        break
      }
      change(ctx, () => {
        s.lines.push({ who: s.lines.at(-1)!.who, text: '' })
        ctx.line = s.lines.length - 1
      })
      editTab(ctx, 'voice', 'word:' + ctx.line)
      break
    case 'remove-option':
      change(ctx, () => s.options.splice(i, 1))
      break
    case 'add-option':
      change(ctx, () => s.options.push({ text: '', to: 0 }))
      editTab(ctx, 'links', 'answer:' + (s.options.length - 1))
      break
    case 'bg':
      change(ctx, () => (s.bg = i))
      break
    case 'person':
      ctx.actor = i
      if (s.cast.some((a) => a.who === i)) {
        panel(ctx)
        redraw(ctx)
      } else
        change(ctx, () => {
          ctx.doc.art ??= editableArt(ctx.doc)
          addToScene(s, i)
        })
      break
    case 'hide':
      change(ctx, () => {
        ctx.doc.art ??= editableArt(ctx.doc)
        s.cast = s.cast.filter((a) => a.who !== i)
      })
      break
  }
}
