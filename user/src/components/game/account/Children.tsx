import { useState } from 'react'
import { StoryArt } from '../library/StoryTile'
import { Icon } from '../ui/Icon'
import { topicName } from '@shared/topics'
import type { ParentView, Student } from '@shared/family'
import type { StoryCard } from '../library/stories'
import { AgeOptions, Button, Modal } from '../ui/Controls'
import type { Update } from './useFamily'

export function AddChild({ send }: { send: Update }) {
  const [busy, wait] = useState(false)
  return <form className="family-form" onSubmit={async e => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    wait(true)
    const result = await send({ action: 'child', name: String(data.get('nickname')), age: Number(data.get('age')),
      guardian: data.has('guardian'), identity: String(data.get('identity')), password: String(data.get('password')) })
    wait(false)
    if (result) { form.reset(); form.closest('details')?.removeAttribute('open') }
  }}>
    <p>Chỉ dùng biệt danh. Không ghi tên thật, trường học hay địa chỉ.</p>
    <div className="family-columns">
      <label>Biệt danh của con<input name="nickname" required maxLength={24} autoComplete="off" /></label>
      <label>Tuổi của con<select name="age"><AgeOptions/></select></label>
      <label>Tên đăng nhập của con<input required name="identity" minLength={4} maxLength={32} autoComplete="off" /></label>
      <label>Mật khẩu riêng của con<input required name="password" type="password" minLength={8} maxLength={128}
        autoComplete="new-password" placeholder="Từ 8 ký tự, khác mật khẩu bố mẹ" /></label>
    </div>
    <label className="check-row"><input name="guardian" type="checkbox" required />
      Tôi có quyền giám hộ và đồng ý cho con tham gia, lưu tiến độ cùng kết quả luyện tập. Con được tự quyết định và dừng bất cứ lúc nào.</label>
    <button className="btn primary" disabled={busy}>Tạo hồ sơ con</button>
  </form>
}

function ChildRow({ item: c, cards, send, demo }: { item: Student; cards: StoryCard[]; send: Update; demo?: boolean }) {
  const [changed, notify] = useState('')
  const [confirm, ask] = useState(false)
  const [changing, change] = useState(false)
  const [selection, choose] = useState(c.suggestion)
  const suggestion = cards.find(card => card.id === selection) ?? cards[0]
  return <section className="profile-columns">
    <aside className="family-unit">
    <Icon name="user" size={42}/>
    <h3>{c.name} · {c.age} tuổi</h3>
    <p className="family-note">{c.consent ? c.history ? 'Đang chia sẻ tiến độ' : 'Con đang giữ riêng tiến độ' : 'Đã dừng tham gia'}</p>
    <p>Đăng nhập bằng <strong>{c.identity}</strong> trên màn hình chính sau khi phụ huynh đăng xuất.</p>
    </aside>
    <div className="family-unit">
    {!c.consent ? <p>{c.deletion ? 'Đã yêu cầu xóa hồ sơ.' : 'Đã dừng quyền tham gia.'}</p> :
      <>
        {!c.history ? null : !c.history.length ? <p>Con chưa bắt đầu câu chuyện nào.</p> :
          c.history.map(j => <p key={j.story}>{j.title} · {cards.find(item => item.id === j.story)?.topicTitle ?? topicName(j.topic)} · {j.active ? 'Đang chơi' : 'Đã hoàn thành'}</p>)}
        {suggestion && <div className="child-suggestion">
          <StoryArt card={suggestion}/>
          <div className="family-form">
          <h3>Gợi ý truyện cho {c.name}</h3>
          <p>{suggestion.description}</p>
          <label>Chọn truyện<select value={suggestion.id} onChange={e => choose(e.target.value)}>
            {cards.map(card => <option key={card.id} value={card.id}>{card.title}</option>)}</select></label>
          <small>Con có thể chọn một câu chuyện khác.</small>
          <Button icon="plane" onClick={async () => {
            if (await send({ action: 'suggest', child: c.id, story: suggestion.id })) notify('Đã gửi gợi ý.')
          }}>Gửi gợi ý cho con</Button>
          </div>
        </div>}
      </>}
    {!demo && !c.deletion && <details><summary>Quyền truy cập và mật khẩu</summary>
      <form className="family-inline" onSubmit={async e => {
        e.preventDefault()
        const form = e.currentTarget
        if (await send({ action: 'access', child: c.id, password: String(new FormData(form).get('secret')) })) {
          form.reset()
          notify('Đã đổi mật khẩu và đóng các phiên cũ của con.')
        }
      }}>
        <label>Mật khẩu mới của con<input name="secret" type="password" required autoComplete="new-password" minLength={8} maxLength={128}/></label>
        <button className="btn outline">Đặt lại mật khẩu</button>
      </form>
      <p>{c.consent ? 'Khi rút đồng ý, con sẽ được đăng xuất và dừng chia sẻ.' : 'Chỉ mở lại khi con cũng muốn tham gia.'}</p>
      <div className="actions">
        <Button kind="outline" onClick={() => change(true)}>
          {c.consent ? 'Rút lại đồng ý' : 'Đồng ý cho con tham gia lại'}
        </Button>
        {changing && <Modal title={c.consent ? 'Dừng quyền tham gia của ' + c.name + '?' : 'Cho con tham gia lại?'} close={() => change(false)}>
          <p>{c.consent ? 'Con sẽ đăng xuất và ngừng chia sẻ. Bạn có thể thay đổi lại sau.' : 'Hãy hỏi con có muốn tiếp tục trước khi cho phép.'}</p>
          <div className="actions"><Button kind="outline" onClick={() => change(false)}>Giữ nguyên</Button>
          <Button onClick={async () => {
            if (await send({ action: 'consent', child: c.id, allow: !c.consent })) change(false)
          }}>{c.consent ? 'Rút đồng ý' : 'Đồng ý'}</Button></div>
        </Modal>}
        {confirm ? <Button kind="outline" onClick={() => void send({ action: 'delete', child: c.id })}>Xác nhận dừng và yêu cầu xóa</Button>
          : <Button kind="text" onClick={() => ask(true)}>Yêu cầu xóa hồ sơ</Button>}
      </div>
    </details>}
    {changed && <p role="status">{changed}</p>}
    </div>
  </section>
}
export function Children({ parent, cards, send }: { parent: ParentView; cards: StoryCard[]; send: Update }) {
  return <>
    {!parent.demo && <details className="family-unit" open={!parent.children.length}><summary>Thêm hồ sơ con</summary><AddChild send={send} /></details>}
    {parent.children.map(c => <ChildRow key={c.id} item={c} demo={parent.demo} cards={cards.filter(card => card.minimumAge <= c.age)} send={send} />)}
  </>
}
