import { find, seq } from '../core/selection'
import { modal } from '../dialogs/modal'
import { btn } from '../view/controls'
import { type Editor } from '../core/context'
import { frame } from '../view/canvas'
import { speak } from './speech'
import { prepareLine } from '@/voice/player'

export function play(ctx: Editor, n: number) {
  const s = find(ctx, n)
  if (!s) {
    modal(
      ctx,
      'Chưa nối cảnh',
      '<p>Chưa có cảnh đích cho thao tác này. Bạn có thể quay lại chỉnh sửa để nối nhánh.</p>',
      btn('dismiss', 'left', 'Về biên tập', 'border'),
    )
    return
  }
  ctx.player = { id: n, line: 0 }
  showPlay(ctx)
}

export function showPlay(ctx: Editor) {
  if (!ctx.player) return
  const s = find(ctx, ctx.player.id)
  if (!s) return
  modal(
    ctx,
    'Xem thử · ' + ctx.doc.title,
    frame(ctx, s, ctx.player!.line, true) +
      '<p class="audio-status" role="status" data-audio-status>Giọng đọc do AI tạo.</p>',
    `<span class="muted">Cảnh ${seq(ctx, s.id)}</span>${btn('sound', ctx.voiceOn ? 'speaker' : 'muted', '', 'border', ctx.voiceOn ? 'Tắt giọng đọc' : 'Bật giọng đọc')}${btn('play', 'undo', 'Từ đầu', 'border')}${btn('return:' + s.id, 'pen', 'Sửa cảnh', 'border')}`,
    'preview',
  )
  ctx.$('.popbody').scrollTop = 0
  if (ctx.voiceOn) {
    speak(ctx, s.lines[ctx.player!.line])
    const next = s.lines[ctx.player!.line + 1] ?? (s.type !== 'choice' && find(ctx, s.to)?.lines[0])
    if (next) prepareLine(next.who, next.text, { casting: ctx.doc.casting, projectId: ctx.staff?.id })
  }
}
