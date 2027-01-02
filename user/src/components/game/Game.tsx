'use client'

import { ApiError, standalone } from '../../lib/api/game'

import { useEffect, useMemo, useState, type ReactNode } from 'react'
import dynamic from 'next/dynamic'
import { useSearchParams } from 'next/navigation'
import type { Script } from '@shared/progress'
import { usePublished } from './library/usePublished'
import { openStory, storyGuide, storyCards, type Browse, type ShelfSelection, type StoryCard } from './library/stories'
import { Home } from './ui/Home'
import { Button, Modal } from './ui/Controls'
import { useSettings } from './ui/useSettings'
import { useFamily } from './account/useFamily'

const loading = () => <div className="waiting" role="status">Đang mở…</div>
const StoryBrowser = dynamic(() => import('./library/StoryBrowser').then(m => m.StoryBrowser), { loading })
const SettingsDialog = dynamic(() => import('./ui/Settings').then(m => m.SettingsDialog))
const Login = dynamic(() => import('./account/Login').then(m => m.Login), { loading })
const FamilyPanel = dynamic(() => import('./account/Family').then(m => m.FamilyPanel), { loading })
const Player = dynamic(() => import('./Player').then(m => m.Player), { loading })

function clearEntryView() {
  const url = new URL(window.location.href)
  url.searchParams.delete('view')
  window.history.replaceState(null, '', url)
}

export default function Game({ homeMusic, children }: { homeMusic?: string; children: ReactNode }) {
  const request = useSearchParams().get('view')
  const wantsLogin = request === 'login' || request === 'choose'
  const [destination, browse] = useState<Browse | 'guest'>()
  const guest = destination === 'guest'
  const view = guest ? 'choose' : destination
  const [selection, select] = useState<ShelfSelection>({ topic: 'all', query: '' })
  const [opening, setOpening] = useState<string>()
  const [game, play] = useState<{ source: Script; card: StoryCard; owner?: string }>()
  const [panel, show] = useState<'info' | 'login' | 'account'>()
  const { account, send, enter, ready, warn, error, expired, clearExpiry, signOut, recovery, hideCode } = useFamily()
  const playing = game && game.owner === account?.id
  const login = !standalone && !account && !guest && (wantsLogin || panel === 'login')
  const intro = !account && !guest && !login
  const shelf = usePublished(ready && (!!account || guest) && !playing && (!!view || panel === 'info' || panel === 'account'))
  const prefs = useSettings()
  useEffect(() => {
    if (wantsLogin && account) clearEntryView()
  }, [wantsLogin, account])
  const close = () => show(undefined)
  const home = () => {
    if (wantsLogin) clearEntryView()
    close()
    play(undefined)
    browse(undefined)
    select({ topic: 'all', query: '' })
    window.scrollTo(0, 0)
  }

  async function start(card: StoryCard) {
    if (opening) return
    setOpening(card.id)
    try {
      const [source] = await Promise.all([openStory(card), import('./Player')])
      play({ source, card, owner: account?.id })
    } catch (e) {
      warn(e instanceof ApiError ? e.message : 'Kịch bản chưa sẵn sàng hoặc đã ngừng phát hành.')
    } finally { setOpening(undefined) }
  }
  const age = account?.role === 'child' ? account.age : 15
  const cards = useMemo(() => storyCards(shelf.stories, age), [shelf.stories, age])
  return <>
    {!intro && <a className="skip" href="#main">Đến nội dung chính</a>}
    <div id="root">
      {!ready ? (
        <div className="waiting" role="status">{error ? <a href="/">Thử lại</a> : 'Đang mở Dấu Chân…'}</div>
      ) : intro ? children : login ? (
        <Login back={home} play={() => { home(); browse('guest') }}
          enter={access => { enter(access); home() }}/>
      ) : playing ? (
        <Player {...game} prefs={prefs} guest={guest} quit={() => play(undefined)} finish={home}
          child={account?.role === 'child' ? account : undefined} send={send} />
      ) : account && (panel === 'info' || panel === 'account') ? (
        <FamilyPanel shelf={shelf} library={() => { close(); browse('library') }} account={panel === 'account' ? account : undefined} cards={cards} send={send} close={home}
          logout={() => { void signOut(); home() }} profile={() => show('account')} start={start}
          prompts={storyGuide}/>
      ) : <>
        {view ? <StoryBrowser items={cards} shelf={shelf} account={account} view={view} prefs={prefs}
          selection={selection} select={select} home={home} start={start} pending={opening}
          info={account ? () => show(account.role === 'parent' ? 'account' : 'info') : undefined}
          save={story => void send({ action: 'save', story })} /> :
          account && <Home prefs={prefs} music={homeMusic} account={account.role === 'child' ? 'Hành trình' : 'Gia đình'}
            choose={() => browse('choose')} profile={() => show('account')}/>}
        {prefs.open && <SettingsDialog prefs={prefs} />}
      </>}
      {recovery && <Modal title="Lưu mã khôi phục" close={hideCode}>
        <p>Ghi mã này ở nơi riêng tư. Bạn sẽ cần mã để đặt lại mật khẩu phụ huynh. Mã chỉ hiển thị một lần.</p>
        <code className="family-note">{recovery}</code>
        <Button onClick={hideCode}>Tôi đã lưu mã</Button>
      </Modal>}
      {expired && <Modal title={expired === 'permission' ? 'Quyền truy cập đã thay đổi' : 'Cần đăng nhập lại'} close={() => { clearExpiry(); home() }}>
        <p>{expired === 'permission' ? 'Hồ sơ này chưa được phép tiếp tục. Hãy nhờ phụ huynh kiểm tra quyền tham gia.' : 'Phiên của bạn đã kết thúc. Hãy đăng nhập lại để tiếp tục.'}</p>
        <div className="actions">
          <Button kind="outline" icon="home" onClick={() => { clearExpiry(); home() }}>Về trang chủ</Button>
          <Button kind="gold" icon="user" onClick={() => {
            clearExpiry()
            home()
            show('login')
          }}>Đăng nhập lại</Button>
        </div>
      </Modal>}
      {error && <Modal title="Thông báo" close={() => warn('')}>
        <p>{error}</p><Button onClick={() => warn('')}>Đóng</Button>
      </Modal>}
    </div>
  </>
}
