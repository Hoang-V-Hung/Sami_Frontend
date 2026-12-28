import { Report } from '../account/Support'
import { Button, Dialog } from './Controls'
import { Icon } from './Icon'

const steps = [
  'Phụ huynh đọc thông tin và xác nhận, sau đó đưa máy cho trẻ.',
  'Với truyện có nhiều chương, chọn một vai sau đoạn mở đầu. Bấm “Đổi vai” hoặc xem suy nghĩ của bạn kia sau mỗi lựa chọn.',
  'Chọn cách ứng xử và xem điều gì xảy ra tiếp theo. Trẻ có thể nghe lại, tạm dừng hoặc thoát bất cứ lúc nào.',
  'Sau câu chuyện, đưa máy lại cho phụ huynh nếu muốn trò chuyện.',
]

export function HowToPlay({ close, play }: { close: () => void; play: () => void }) {
  return (
    <Dialog className="how-to" labelledBy="guide-title" close={close}>
      <button className="icon-btn guide-close" onClick={close} aria-label="Đóng"><Icon name="close" /></button>
      <div className="guide-inner">
        <p className="kicker">Dấu Chân</p>
        <h2 id="guide-title">Cách chơi</h2>
        <ol>
          {steps.map((step, i) => <li key={step}><span aria-hidden="true">{i + 1}</span>{step}</li>)}
        </ol>
        <Button icon="play" action="guide-play" onClick={play}>Chơi ngay</Button>
        <Report compact/>
      </div>
    </Dialog>
  )
}
