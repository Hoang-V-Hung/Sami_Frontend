import { stopLine, playLine } from '@/voice/player'
import { type Editor } from '../core/context'
import { note } from '../view/header'
import { syncDraft } from '../data/persistence'
import { type Scene } from '@shared/model'

export function stopSpeech(ctx: Editor) {
  ++ctx.voiceRequest
  stopLine()
}

export async function speak(ctx: Editor, line: Scene['lines'][number], manual = false) {
  stopSpeech(ctx)
  if (!line?.text.trim()) {
    note(ctx, 'Hãy nhập lời thoại để nghe thử.')
    return
  }
  const request = ctx.voiceRequest
  if (
    manual &&
    (ctx.status === 'saving' || (ctx.staff && ctx.status === 'error')) &&
    !(await syncDraft(ctx))
  ) {
    note(ctx, 'Hãy lưu kịch bản trước khi nghe câu mới.')
    return
  }
  if (ctx.voiceRequest !== request) return
  let msg = 'Chưa tạo được giọng đọc VieNeu.'
  const target = ctx.dlg.querySelector('[data-audio-status]')
  if (ctx.dlg.open && target) target.textContent = 'Đang chuẩn bị giọng đọc…'
  if (manual && !ctx.dlg.open) note(ctx, 'Đang chuẩn bị giọng đọc…')
  const ok = await playLine(line.who, line.text, {
    caption: manual ? null : ctx.dlg.querySelector('.narrate'),
    onError: (message) => {
      msg = message
    },
    onReady: (source) => {
      if (request === ctx.voiceRequest && target) {
        target.textContent = source === 'device' ? 'Giọng tiếng Việt trên thiết bị.' : 'Giọng đọc do VieNeu tạo.'
      }
    },
    casting: ctx.doc.casting,
    projectId: ctx.staff?.id,
  }).catch(() => false)
  if (!ok && request === ctx.voiceRequest) {
    if (ctx.dlg.open) {
      if (target) target.textContent = msg
    } else note(ctx, msg)
  }
}
