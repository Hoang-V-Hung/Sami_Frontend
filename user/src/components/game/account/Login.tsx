import { channels } from '@shared/services'
import { useState, type FormEvent } from 'react'
import type { Access } from '@shared/family'
import { signIn } from '../../../lib/api/family'
import { Button } from '../ui/Controls'

const labels = { login: 'Đăng nhập', register: 'Đăng ký phụ huynh', recover: 'Đặt lại mật khẩu' }
export function Login({ back, enter, play }: { back: () => void; enter: (access: Access) => void; play: () => void }) {
  const [mode, change] = useState<keyof typeof labels>('login')
  const [error, show] = useState('')
  const [busy, pending] = useState(false)
  const login = mode === 'login'
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const value = (k: string) => String(data.get(k) ?? '')
    pending(true)
    try {
      const access = await signIn(mode, {
        identity: value('identity'), password: value('password'),
        ...(mode === 'register' && { name: value('name'), channel:value('channel'), guardian: data.has('guardian') }),
        ...(mode === 'recover' && { recovery: value('recovery') }),
      })
      if (form.isConnected) enter(access)
    } catch (err) {
      show(err instanceof Error ? err.message : 'Chưa kết nối được máy chủ.')
    } finally { pending(false) }
  }
  return (
    <main id="main" className="login-view">
      <div className="login-visual">
        <img className="hero-img" src="/game/friends.webp" alt="Minh và An" />
        <div className="login-caption">Một bước nhỏ để hiểu nhau hơn.</div>
      </div>
      <section className="login-form">
        <Button kind="text" onClick={back} icon="home">Về màn hình chính</Button>
        <h1>{labels[mode]}</h1>
        <p>{login ? 'Học sinh dùng tài khoản riêng do phụ huynh tạo.' : mode === 'register'
          ? 'Tạo tài khoản của bạn trước, sau đó thêm hồ sơ riêng cho từng con.'
          : 'Dùng mã khôi phục của phụ huynh. Nếu con quên mật khẩu, phụ huynh có thể đặt lại trong Hồ sơ con.'}</p>
        <form key={mode} id="login-form" onSubmit={submit}>
          {mode === 'register' && <label>Biệt danh<input name="name" required maxLength={24} /></label>}
          <label>Tên đăng nhập<input id="identity" name="identity" autoComplete="username" required minLength={4} maxLength={32} /></label>
          {mode === 'recover' && <label>Mã khôi phục<input name="recovery" required autoComplete="off" /></label>}
          <label>{mode === 'recover' ? 'Mật khẩu mới' : 'Mật khẩu'}
            <input id="pass" name="password" type="password" required minLength={8} maxLength={128}
              autoComplete={login ? 'current-password' : 'new-password'} placeholder={login ? '' : 'Ít nhất 8 ký tự'} />
          </label>
          {mode === 'register' && <label>Bạn biết Dấu Chân từ đâu?
            <select name="channel"><option value="">Có thể bỏ qua</option>{channels.map(c => <option key={c}>{c}</option>)}</select>
          </label>}
          {mode === 'register' && <label className="check-row"><input type="checkbox" required name="guardian" />
            Tôi là phụ huynh hoặc người giám hộ và đồng ý lưu hồ sơ để sử dụng SAMI.</label>}
          {error && <div className="error" role="alert">{error}</div>}
          <button type="submit" className="btn primary full" disabled={busy}>{busy ? 'Đang xử lý…' : labels[mode]}</button>
        </form>
        <div className="login-links">
          <Button kind="text" onClick={() => { change(login ? 'register' : 'login'); show('') }}>
            {login ? labels.register : 'Quay lại đăng nhập'}
          </Button>
          {login && <Button kind="text" onClick={() => { change('recover'); show('') }}>Quên mật khẩu?</Button>}
        </div>
        <Button kind="outline" icon="play" onClick={play}>Trải nghiệm không cần tài khoản</Button>
      </section>
    </main>
  )
}
