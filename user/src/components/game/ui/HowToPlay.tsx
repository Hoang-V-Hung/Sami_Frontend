import { Report } from '../account/Support'
import { Button, Dialog } from './Controls'
import { Icon } from './Icon'

const steps = [
  'Chọn truyện và đọc lưu ý cùng bố mẹ trước khi bắt đầu.',
  'Nhập vai, chọn cách trả lời và xem điều gì xảy ra tiếp theo.',
  'Bạn có thể nghĩ thầm hoặc mời bố mẹ cùng trò chuyện. Bạn được dừng bất cứ lúc nào.',
]

export function HowToPlay({ close, info }: { close: () => void; info?: () => void }) {
  return (
    <Dialog className="how-to" labelledBy="guide-title" close={close}>
      <button className="icon-btn guide-close" onClick={close} aria-label="Đóng"><Icon name="close" /></button>
      <div className="guide-inner">
        <p className="kicker">Dấu Chân</p>
        <h2 id="guide-title">Cách chơi</h2>
        <ol>
          {steps.map((step, i) => <li key={step}><span aria-hidden="true">{i + 1}</span>{step}</li>)}
        </ol>
        <Button icon="play" action="guide-play" onClick={close}>Chọn câu chuyện</Button>
        {info && <Button kind="text" icon="people" onClick={info}>Thông tin cho phụ huynh</Button>}
        <Report compact/>
      </div>
    </Dialog>
  )
}
