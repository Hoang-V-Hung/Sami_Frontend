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
        <h2 id="speech-notice-title">Chưa phát được giọng đọc</h2>
        <p>{message}</p>
        {retry && <p>Bạn vẫn có thể đọc từ cảnh hiện tại. Khi muốn nghe lại, hãy bật nút loa.</p>}
        <div className="speech-notice-actions">
          <Button action="voice-continue" kind="gold" icon={retry ? 'book' : 'check'} onClick={close}>
            {retry ? 'Đọc bằng chữ' : 'Đã hiểu'}
          </Button>
          {retry && <Button action="voice-retry" icon="sound" kind="outline" onClick={retry}>Thử lại</Button>}
        </div>
      </div>
    </Dialog>
  )
}
