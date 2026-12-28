import { samples } from '@shared/stories'
import { useEffect, useRef } from 'react'
import { Button, Fields } from './Controls'
import { confirmations, readMetadata, type Metadata, type Modal, type Confirmation } from './model'

type Props = {
  dialog: Modal | null
  busy: boolean
  error: string
  onCreate: (input: Metadata) => void
  onConfirm: (action: Confirmation) => void
  onClose: () => void
  reload: () => void
}

export default function WorkspaceDialog({
  dialog,
  busy,
  error,
  onCreate,
  onConfirm,
  onClose,
  reload,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (dialog) {
      if (!node.open) node.showModal()
      if (dialog.type === 'create') node.querySelector<HTMLInputElement>('#draftTitle')?.focus()
    } else if (node.open) node.close()
  }, [dialog])

  return (
    <dialog
      id="dialog"
      aria-labelledby="dialog-title"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) onClose()
      }}
    >
      {dialog && (
        <div className="dialog-inner">
          {dialog.type === 'error' ? (
            <>
              <h2 id="dialog-title">Chưa thể hoàn tất</h2>
              <p>{dialog.message}</p>
              <div className="actions">
                <Button action="close" kind="secondary" onClick={onClose}>
                  Đóng
                </Button>
                {dialog.reload && (
                  <Button action="reload" onClick={reload}>
                    Tải lại
                  </Button>
                )}
              </div>
            </>
          ) : (
            <>
              {dialog.type === 'create' ? (
                <>
                  <h2 id="dialog-title">Tạo kịch bản</h2>
                  <p>
                    Chọn chủ đề cho thư viện. Bạn có thể viết từ cảnh mở đầu hoặc nhập tệp JSON trong Studio.
                  </p>
                  <div className="actions">
                    {samples.map(s => <Button key={s.id} kind="secondary" disabled={busy}
                      action={s.id} onClick={() => onCreate({ title: s.title, topic: s.topic, summary: s.summary, template: s.id })}>
                      Dùng mẫu “{s.title}” · {s.chapterCount} chương, 2 vai
                    </Button>)}
                  </div>
                  <form
                    id="create"
                    onSubmit={(event) => {
                      event.preventDefault()
                      const input = readMetadata(event.currentTarget)
                      if (input) onCreate(input)
                    }}
                  >
                    <Fields disabled={busy} />
                  </form>
                </>
              ) : (
                <>
                  <h2 id="dialog-title">{confirmations[dialog.action][0]} kịch bản</h2>
                  <p>{confirmations[dialog.action][1]}</p>
                </>
              )}
              <p className="error" role="alert">
                {error}
              </p>
              <div className="actions">
                <Button action="close" kind="secondary" onClick={onClose} disabled={busy}>
                  Hủy
                </Button>
                {dialog.type === 'create' ? (
                  <Button action="create" form="create" disabled={busy}>
                    Tạo bản nháp
                  </Button>
                ) : (
                  <Button
                    action={'confirm:' + dialog.action}
                    kind={dialog.action === 'unpublish' ? 'danger' : 'primary'}
                    onClick={() => onConfirm(dialog.action)}
                    disabled={busy}
                  >
                    {confirmations[dialog.action][0]}
                  </Button>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </dialog>
  )
}
