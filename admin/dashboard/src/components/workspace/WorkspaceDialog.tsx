import { useEffect, useRef } from 'react'
import { Button } from './Controls'
import { confirmations, type Modal, type Confirmation } from './model'

type Props = {
  dialog: Modal | null
  busy: boolean
  error: string
  onConfirm: (action: Confirmation) => void
  onClose: () => void
  reload: () => void
}

export default function WorkspaceDialog({
  dialog,
  busy,
  error,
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
              <h2 id="dialog-title">{confirmations[dialog.action][0]} kịch bản</h2>
              <p>{confirmations[dialog.action][1]}</p>
              <p className="error" role="alert">
                {error}
              </p>
              <div className="actions">
                <Button action="close" kind="secondary" onClick={onClose} disabled={busy}>
                  Hủy
                </Button>
                <Button
                  action={'confirm:' + dialog.action}
                  kind={dialog.action === 'unpublish' ? 'danger' : 'primary'}
                  onClick={() => onConfirm(dialog.action)}
                  disabled={busy}
                >
                  {confirmations[dialog.action][0]}
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </dialog>
  )
}
