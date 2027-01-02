import { Icon } from '@/components/game/ui/Icon'
import { PlayLink } from './PlayLink'
import styles from './intro.module.css'
import family from './family.module.css'

export function About() {
  return <section id="gioi-thieu" className={family.notebook}>
    <div className={`${styles.wrap} ${family.spread}`}>
      <div className={family.snapshot}>
        <div className={family.map} role="img" aria-label="Minh và An ngồi cạnh nhau, cùng vẽ bản đồ trường."/>
        <i className={styles.sticker} aria-hidden="true"/>
      </div>
      <div className={family.leaf}>
        <p className={styles.eyeline}><Icon name="book"/>Về trò chơi</p>
        <h2>Dấu Chân là gì?</h2>
        <p>Trong Dấu Chân, con bước vào những câu chuyện ở trường qua góc nhìn của một người bạn cùng lớp.</p>
        <p>Con chọn cách đáp lời, xem điều gì xảy ra rồi thử một cách khác. Cùng một chuyện, hai người bạn có thể nghĩ và cảm thấy rất khác nhau.</p>
        <p>Bố mẹ có thể cùng con nói về nhân vật trước, để con tự chọn điều muốn kể.</p>
      </div>
    </div>
  </section>
}

export function FamilyGuide() {
  return <section id="phu-huynh" className={`${family.notebook} ${family.parents}`}>
    <div className={`${styles.wrap} ${family.spread}`}>
      <div className={family.parent}>
        <p className={styles.eyeline}><Icon name="heart"/>Góc bố mẹ</p>
        <h2>Ba bước trò&nbsp;chuyện cùng&nbsp;con</h2>
        <p>Hãy bắt đầu từ cuốn sổ của Minh. Nếu con chưa muốn trò chuyện, mình có thể hẹn con lúc khác.</p>
        <div className={family.snapshot}>
          <div className={family.family} role="img" aria-label="Mẹ và Minh trò chuyện bên cửa sổ."/>
          <i className={`${styles.sticker} ${family.mail}`} aria-hidden="true"/>
        </div>
      </div>
      <ol className={family.steps}>
        <li>
          <h3>Mở lời</h3>
          <p className={family.ask}>“Theo con, Minh cảm thấy thế nào khi An hỏi xem tranh?”</p>
          <p>Chờ con nghĩ một chút. Bố mẹ có thể lật lại đoạn truyện nếu con muốn xem nét mặt của Minh.</p>
        </li>
        <li>
          <h3>Lắng nghe</h3>
          <p className={family.ask}>“Điều gì khiến con nghĩ Minh cảm thấy như vậy?”</p>
          <p>Để con kể hết rồi nhắc lại điều bố mẹ vừa nghe. Con có thể hiểu nhân vật theo cách riêng.</p>
        </li>
        <li>
          <h3>Kết nối</h3>
          <p className={family.ask}>“Nếu là An, con sẽ hỏi thế nào để Minh thấy thoải mái?”</p>
          <p>Nếu con thích, hãy cùng đổi vai. Một người thử nói lời xin phép, người còn lại thử từ chối.</p>
        </li>
      </ol>
    </div>
  </section>
}

export function Plans() {
  return <section id="goi-gia-dinh" className={`${styles.wrap} ${family.plans}`}>
    <i className={`${styles.sticker} ${family.gift}`} aria-hidden="true"/>
    <h2>Gói gia đình</h2>
    <p>Cả nhà có thể chơi thử miễn phí mà không cần đăng ký.</p>
    <article className={family.ticket}>
      <div>
        <h3>Chơi thử</h3>
        <p>Nhập vai, chọn cách ứng xử và xem diễn biến tiếp theo. Chế độ khách không cần tài khoản.</p>
      </div>
      <div className={family.fare}><strong>Miễn phí</strong><PlayLink/></div>
    </article>
    <article className={`${family.ticket} ${family.next}`}>
      <div>
        <h3>Gia đình Classic</h3>
        <p>Dự kiến có thêm truyện theo chủ đề, gợi ý trò chuyện cho từng tình huống và một tài khoản dùng chung cho nhiều con.</p>
      </div>
      <div className={family.fare}>
        <small>Giá dự kiến</small>
        <strong>600.000 đ</strong>
        <small>mỗi gia đình / năm</small>
      </div>
    </article>
    <p className={family.aside}>Gói Classic đang được xây dựng và chưa mở bán.</p>
  </section>
}

const questions = [
  ['Dấu Chân dành cho độ tuổi nào?', 'Trò chơi được thiết kế cho trẻ 10–15 tuổi. Tình huống xoay quanh chuyện bạn bè, cảm xúc và những việc quen thuộc ở trường. Bố mẹ có thể xem trước rồi cùng con chọn lúc chơi.'],
  ['Gia đình có cần đăng ký tài khoản không?', 'Gia đình có thể dùng chế độ khách. Nhấn “Chơi ngay”, rồi “Chơi không cần tài khoản”. Chọn truyện và đọc thông tin tham gia trước khi đưa máy cho con.'],
  ['Mỗi lựa chọn có được chấm điểm đúng sai không?', 'Trong tình huống mẫu, mỗi cách ứng xử dẫn đến một diễn biến khác. Con có thể thử lại để so sánh. Phần chơi thử không chấm điểm hay đánh giá tính cách của con.'],
  ['Nếu con muốn dừng hoặc bỏ qua câu hỏi thì sao?', 'Con có thể từ chối bắt đầu, tạm dừng hoặc thoát khi muốn. Phần suy ngẫm là tùy chọn. Bố mẹ có thể để con tự nghĩ mà không cần kể lại.'],
  ['Trang chơi thử này có lưu câu trả lời của con không?', 'Trên trang giới thiệu này, lựa chọn của con chỉ tạm thời tô sáng một nhánh truyện. Chọn “Thử cách khác” hoặc tải lại trang để xóa dấu chọn. Con không cần nhập suy nghĩ riêng tư.'],
  ['Bố mẹ nên nói gì sau khi con chơi xong?', <>Hãy thử hỏi một điều về nhân vật, chẳng hạn “Theo con, Minh muốn An làm gì lúc ấy?” Bố mẹ có thể xem thêm <a href="#phu-huynh">ba bước trò chuyện</a> và để con chọn có muốn tham gia hay không.</>],
] as const

export function Questions() {
  return <section id="faq" className={family.answers}>
    <div className={styles.wrap}>
      <p className={styles.eyeline}><Icon name="help"/>Hỏi đáp</p>
      <h2>Bố mẹ thường hỏi</h2>
      <dl className={family.questions}>
        {questions.map(([question, answer]) => (
          <div key={question}><dt>{question}</dt><dd>{answer}</dd></div>
        ))}
      </dl>
    </div>
  </section>
}
