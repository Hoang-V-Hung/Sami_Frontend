import { editableArt } from '../data/artwork'
import { artworkDialog } from '../dialogs/artwork'
import { change } from '../core/history'
import { closeModal } from '../dialogs/modal'
import { editTab } from '../core/navigation'
import { cur } from '../core/selection'
import { workspaceAction } from './workspaceAction'
import { previewAction } from './previewAction'
import { sceneAction } from './sceneAction'
import { type Editor } from '../core/context'

export function bindActions(ctx: Editor) {
  ctx.listen(ctx.root, 'click', (e) => {
    if (ctx.swallow) {
      ctx.swallow = false
      return
    }
    if (e.target === ctx.dlg) {
      const r = ctx.dlg.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        closeModal(ctx)
      return
    }
    if (e.target.matches('#frame .actor')) {
      ctx.actor = +e.target.dataset.who!
      editTab(ctx, 'visual')
      return
    }
    const control = e.target.closest<HTMLButtonElement>('[data-do]')
    if (!control || control.disabled) return
    const [k, x, y] = control.dataset.do!.split(':'),
      i = +x,
      s = cur(ctx)
    if (k === 'home' || k === 'admin') e.preventDefault()
    switch (k) {
      case 'place':
      case 'character':
        return artworkDialog(ctx, k === 'character', i)
      case 'front':
      case 'behind':
      case 'flip': {
        const actor = s.cast.find(a => a.who === ctx.actor)
        if (!actor) return
        return change(ctx, () => {
          ctx.doc.art ??= editableArt(ctx.doc)
          if (k === 'flip') actor.flip = !actor.flip
          else {
            s.cast = s.cast.filter(a => a !== actor)
            if (k === 'front') s.cast.push(actor)
            else s.cast.unshift(actor)
          }
        })
      }
      case 'dismiss':
      case 'voices':
      case 'speak':
      case 'sound':
      case 'save':
      case 'retry':
      case 'admin':
      case 'home':
      case 'launch':
      case 'list':
      case 'close-pane':
      case 'config':
      case 'scene':
      case 'return':
      case 'tab':
      case 'links':
      case 'words':
      case 'backdrop':
      case 'option':
      case 'question':
      case 'undo':
      case 'redo':
      case 'templates':
      case 'library':
      case 'draft':
      case 'new-project':
      case 'submit':
      case 'project':
      case 'title':
      case 'export':
      case 'import':
      case 'sample':
      case 'blank':
        return workspaceAction(ctx, k, x, i, s)
      case 'map':
      case 'edit':
      case 'fit':
      case 'smaller':
      case 'bigger':
      case 'phone':
      case 'desktop':
      case 'preview':
      case 'play':
      case 'advance':
      case 'choose':
      case 'handover':
      case 'parent':
      case 'check':
      case 'fix':
      case 'guide':
      case 'saveguide':
        return previewAction(ctx, k, y, i)
      case 'rename':
      case 'metadata':
      case 'apply':
      case 'delete':
      case 'yes-delete':
      case 'new':
      case 'insert':
      case 'duplicate':
      case 'create':
      case 'moreline':
      case 'lessline':
      case 'turn':
      case 'up':
      case 'down':
      case 'delete-line':
      case 'new-line':
      case 'remove-option':
      case 'add-option':
      case 'bg':
      case 'person':
      case 'hide':
        return sceneAction(ctx, k, i, s)
    }
  })
}
