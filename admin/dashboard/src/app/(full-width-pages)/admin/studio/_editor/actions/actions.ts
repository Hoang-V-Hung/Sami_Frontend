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
        return sceneAction(ctx, k, x, y, i, s)
    }
  })
}
