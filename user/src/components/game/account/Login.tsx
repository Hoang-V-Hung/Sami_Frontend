import { channels } from '@shared/services'
import { useState, type ComponentProps, type FormEvent } from 'react'
import type { Access } from '@shared/family'
import { signIn } from '../../../lib/api/family'
import { Button, Petals, SamiMark } from '../ui/Controls'
import { Icon, type IconName } from '../ui/Icon'

const labels = { login: 'Đăng nhập', register: 'Đăng ký phụ huynh', recover: 'Đặt lại mật khẩu' }
type Mode = keyof typeof labels
const instructions = {
  login: 'Học sinh dùng tài khoản do phụ huynh tạo.',
  register: 'Tạo tài khoản của bạn trước, sau đó thêm hồ sơ riêng cho từng con.',
  recover: 'Dùng mã khôi phục của phụ huynh. Nếu con quên mật khẩu, phụ huynh có thể đặt lại trong Hồ sơ con.',
}

function LoginField({ label, icon, id, type, ...input }: ComponentProps<'input'> & {
  label: string; icon: IconName; id: string
}) {
  const [visible, reveal] = useState(false)
  return <div className="login-field">
    <label htmlFor={id}>{label}</label>
    <div className="login-input">
      <Icon name={icon}/>
      <input {...input} id={id} type={visible ? 'text' : type} required/>
      {type === 'password' && (
        <button type="button" aria-controls={id} aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          onClick={() => reveal(!visible)}>
          <Icon name={visible ? 'eyeOff' : 'eye'}/>
        </button>
      )}
    </div>
  </div>
}

export function Login({ back, enter, play }: { back: () => void; enter: (access: Access) => void; play: () => void }) {
  const [mode, change] = useState<Mode>('login')
  const [error, show] = useState('')
  const [busy, pending] = useState(false)
  const login = mode === 'login'

  function switchMode(next: Mode) {
    show('')
    change(next)
    document.getElementById('login-title')?.focus()
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const form = e.currentTarget
    const data = new FormData(form)
    const value = (k: string) => String(data.get(k) ?? '')
    show('')
    pending(true)
    try {
      const access = await signIn(mode, {
        identity: value('identity'), password: value('password'),
        ...(mode === 'register' && { name: value('name'), channel: value('channel'), guardian: data.has('guardian') }),
        ...(mode === 'recover' && { recovery: value('recovery') }),
      })
      if (form.isConnected) enter(access)
    } catch (err) {
      show(err instanceof Error ? err.message : 'Chưa kết nối được máy chủ.')
    } finally { pending(false) }
  }

  return (
    <main id="main" className="login-view">
      <div className="login-scene">
        <Petals/>
        <img className="login-title-art" src="/game/title.webp" alt="Dấu Chân" width={2172} height={724}/>
      </div>
      <button className="login-brand" type="button" aria-label="SAMI · Về màn hình chính" onClick={back}>
        <SamiMark/>
      </button>
      <section className="login-form" aria-labelledby="login-title" data-mode={mode}>
        <Button kind="text" onClick={back} icon="home">Về màn hình chính</Button>
        <h1 id="login-title" tabIndex={-1}>{labels[mode]}</h1>
        <p>{instructions[mode]}</p>
        <form key={mode} id="login-form" onSubmit={submit} aria-busy={busy}>
          <div className="login-fields">
            {mode === 'register' && <LoginField label="Biệt danh" icon="user" name="name" id="nickname"
              autoComplete="nickname" maxLength={24} placeholder="Nhập biệt danh"/>}
            <LoginField label="Tên đăng nhập" icon="user" id="identity" name="identity" autoComplete="username"
              autoCapitalize="none" spellCheck={false} minLength={4} maxLength={32} placeholder="Nhập tên đăng nhập"/>
            {mode === 'recover' && <LoginField label="Mã khôi phục" icon="shield" id="recovery"
              name="recovery" autoComplete="off" placeholder="Nhập mã khôi phục"/>}
            <LoginField label={mode === 'recover' ? 'Mật khẩu mới' : 'Mật khẩu'} icon="lock"
              id="pass" name="password" type="password" minLength={8} maxLength={128}
              autoComplete={login ? 'current-password' : 'new-password'} placeholder={login ? 'Nhập mật khẩu' : 'Ít nhất 8 ký tự'}/>
            {mode === 'register' && <>
              <label>Bạn biết Dấu Chân từ đâu?
                <select name="channel"><option value="">Có thể bỏ qua</option>{channels.map(c => <option key={c}>{c}</option>)}</select>
              </label>
              <label className="check-row"><input type="checkbox" required name="guardian"/>
                Tôi là phụ huynh hoặc người giám hộ và đồng ý lưu hồ sơ để sử dụng SAMI.</label>
            </>}
          </div>
          {login && <button className="login-link forgot" type="button" disabled={busy}
            onClick={() => switchMode('recover')}>Quên mật khẩu?</button>}
          {error && <div className="error" role="alert">{error}</div>}
          <button type="submit" className="btn primary full" disabled={busy}>
            <span>{busy ? 'Đang xử lý…' : labels[mode]}</span>
          </button>
        </form>
        <div className="login-links">
          {login && <span>Chưa có tài khoản?</span>}
          <button className="login-link" type="button" disabled={busy} onClick={() => switchMode(login ? 'register' : 'login')}>
            {login ? labels.register : 'Quay lại đăng nhập'}
          </button>
        </div>
        <Button kind="outline" icon="play" onClick={play}>Chơi không cần tài khoản</Button>
      </section>
    </main>
  )
}
