import { closeModal } from '../dialogs/modal'
import { stopSpeech, speak } from '../preview/speech'
import { openVoiceLibrary } from '@/voice/library'
import { change, restore } from '../core/history'
import { canvas } from '../view/canvas'
import { showPlay } from '../preview/preview'
import { showSaveError, saveNow, leaveStudio, launchGame } from '../data/persistence'
import { pane, go, editTab } from '../core/navigation'
import { library } from '../dialogs/library'
import { createDraft, returnToOverview, submitDraft, templates } from '../dialogs/projects'
import { project } from '../dialogs/dialogs'
import { exportFile, confirmReplace } from '../data/files'
import { bookDocument } from '@shared/story'
import { newDocument } from '@shared/document'
import { type Editor } from '../core/context'
import { type Scene } from '@shared/model'

export function workspaceAction(ctx: Editor, k: string, x: string, i: number, s: Scene) {
  switch (k) {
    case 'dismiss':
      closeModal(ctx)
      break
    case 'voices':
      stopSpeech(ctx)
      openVoiceLibrary({
        casting: ctx.doc.casting,
        art: ctx.doc.art,
        allowRename: true,
        onApply: (casting) => {
          if (ctx.signal.aborted) return
          change(ctx, () => {
            ctx.doc.casting = casting
          })
        },
      })
      break
    case 'speak':
      ctx.line = i
      canvas(ctx)
      speak(ctx, s.lines[i], true)
      break
    case 'sound':
      ctx.voiceOn = !ctx.voiceOn
      showPlay(ctx)
      break
    case 'save':
      if (ctx.isNew) return createDraft(ctx)
      if (ctx.staff && ctx.status === 'error') showSaveError(ctx)
      else saveNow(ctx)
      break
    case 'retry':
      closeModal(ctx)
      saveNow(ctx)
      break
    case 'admin':
      return leaveStudio(ctx, ctx.adminUrl)
    case 'home':
      return returnToOverview(ctx)
    case 'launch':
      if (ctx.isNew) return createDraft(ctx)
      launchGame(ctx)
      break
    case 'list':
      pane(ctx, 'left')
      break
    case 'close-pane':
      pane(ctx)
      break
    case 'config':
      pane(ctx, 'right')
      break
    case 'scene':
    case 'return':
      closeModal(ctx)
      go(ctx, i)
      break
    case 'tab':
      editTab(ctx, x)
      break
    case 'links':
      editTab(ctx, 'links')
      break
    case 'words':
      editTab(ctx, 'voice', 'word:' + ctx.line)
      break
    case 'backdrop':
      editTab(ctx, 'visual')
      break
    case 'option':
      editTab(ctx, 'links', 'answer:' + i)
      break
    case 'question':
      editTab(ctx, 'links', 'question')
      break
    case 'undo':
      restore(ctx, ctx.undo, ctx.redo)
      break
    case 'redo':
      restore(ctx, ctx.redo, ctx.undo)
      break
    case 'templates':
      return templates(ctx)
    case 'library':
      return library(ctx)
    case 'draft':
      return createDraft(ctx)
    case 'new-project':
      return leaveStudio(ctx, '/admin/studio?new=1')
    case 'submit':
      return submitDraft(ctx)
    case 'project':
      project(ctx)
      break
    case 'title':
      change(ctx, () => {
        ctx.doc.title = ctx.$<HTMLInputElement>('#title').value.trim() || 'Kịch bản mới'
        closeModal(ctx)
      })
      break
    case 'export':
      exportFile(ctx)
      break
    case 'import':
      ctx.$('#load').click()
      break
    case 'sample':
      confirmReplace(ctx, bookDocument(x === 'an' ? 'an' : 'minh'))
      break
    case 'blank':
      confirmReplace(ctx, newDocument('Kịch bản mới'))
      break
  }
}
