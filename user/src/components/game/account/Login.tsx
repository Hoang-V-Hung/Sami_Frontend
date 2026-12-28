import { useState, type FormEvent } from 'react'
import { loadFamily, loginDemo, type Account, type Family } from '../../../lib/api/game'
import { Brand, Button } from '../ui/Controls'

export interface Household {
  user: Account
  family: Family
}
export function Login({
  back,
  enter,
  play,
}: {
  back: () => void
  enter: (profile: Household) => void
  play: () => void
}) {
  const [identity, setIdentity] = useState('')
  const [password, setPassword] = useState('')
  const [error, show] = useState('')
  const [busy, pending] = useState(false)
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    pending(true)
    try {
      const user = await loginDemo(identity.trim(), password)
      const family = await loadFamily()
      if (form.isConnected) enter({ user, family })
    } catch (err) {
      show(err instanceof Error ? err.message : 'Chưa kết nối được máy chủ.')
    } finally {
      pending(false)
    }
  }
  return (
    <main id="main" className="login-view">
      <div className="login-visual">
        <img className="hero-img" src="/game/friends.webp" alt="Minh và An" />
        <div className="login-caption">Một bước nhỏ để hiểu nhau hơn.</div>
      </div>
      <section className="login-form">
        <Brand />
        <Button kind="text" onClick={back} icon="home">
          Về màn hình chính
        </Button>
        <h1>Đăng nhập</h1>
        <form id="login-form" onSubmit={submit}>
          <label htmlFor="identity">Tên đăng nhập</label>
          <input
            id="identity"
            autoComplete="username"
            required
            value={identity}
            onChange={(e) => setIdentity(e.target.value)}
          />
          <label htmlFor="pass">Mật khẩu</label>
          <input
            id="pass"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && (
            <div id="login-error" className="error" role="alert">
              {error}
            </div>
          )}
          <button type="submit" className="btn primary full" disabled={busy}>
            Đăng nhập
          </button>
        </form>
        <details className="demo-accounts">
          <summary>Tài khoản để kiểm thử</summary>
          <p>
            Mật khẩu chung <b>12giay-demo</b>.
          </p>
          {['be.minh', 'phuhuynh'].map((id) => (
            <button
              key={id}
              className="credential"
              data-a={'fill:' + id}
              onClick={() => {
                setIdentity(id)
                setPassword('12giay-demo')
              }}
            >
              <span>{id === 'be.minh' ? 'Minh' : 'Phụ huynh Minh'}</span>
              <code>{id}</code>
            </button>
          ))}
        </details>
        <Button kind="outline" icon="play" onClick={play}>
          Trải nghiệm không cần tài khoản
        </Button>
      </section>
    </main>
  )
}
