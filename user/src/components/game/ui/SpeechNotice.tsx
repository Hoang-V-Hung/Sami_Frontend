import { Button, Dialog } from './Controls'
import { Icon } from './Icon'

interface Props {
  message: string
  close: () => void
  retry?: () => void
}

export function SpeechNotice({ message, close, retry }: Props) {
  return (
    <Dialog className="speech-notice" labelledBy="speech-notice-title" close={close}>
      <div className="speech-notice-body">
        <span className="speech-notice-icon"><Icon name="muted" size={32}/></span>
        <h2 id="speech-notice-title">Giọng đọc chưa sẵn sàng</h2>
        <p>{message}</p>
        {retry && <p>Chọn <strong>Đọc tiếp</strong> để tạm tắt giọng đọc. Bạn có thể bật lại bằng nút loa trên màn hình.</p>}
        <div className="speech-notice-actions">
          <Button action="voice-continue" icon={retry ? 'book' : 'check'} onClick={close}>
            {retry ? 'Đọc tiếp' : 'Đã hiểu'}
          </Button>
          {retry && <Button action="voice-retry" icon="sound" kind="outline" onClick={retry}>Thử lại</Button>}
        </div>
      </div>
    </Dialog>
  )
}
