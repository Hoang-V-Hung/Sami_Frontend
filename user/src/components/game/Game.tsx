'use client'

import { ApiError } from '../../lib/api/game'

import { useState, useEffect, useMemo } from 'react'
import dynamic from 'next/dynamic'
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

export default function Game({ homeMusic }: { homeMusic?: string }) {
  const [view, browse] = useState<Browse>()
  const [selection, select] = useState<ShelfSelection>({ topic: 'all', query: '' })
  const [opening, setOpening] = useState<string>()
  const [game, play] = useState<{ source: Script; card: StoryCard; owner?: string }>()
  const [panel, show] = useState<'info' | 'login' | 'account'>()
  const { account, send, enter, ready, warn, error, signOut, recovery, hideCode } = useFamily()
  const playing = game && game.owner === account?.id
  const shelf = usePublished(!playing && (!!view || panel === 'info' || panel === 'account'))
  const prefs = useSettings()
  const close = () => show(undefined)
  const home = () => {
    close()
    browse(undefined)
    select({ topic: 'all', query: '' })
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    document.body.classList.toggle('page-login', panel === 'login')
    return () => document.body.classList.remove('page-login')
  }, [panel])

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
    <a className="skip" href="#main">Đến nội dung chính</a>
    <div id="root">
      {!ready ? (
        <div className="waiting" role="status">{error ? <a href="/">Thử lại</a> : 'Đang mở Dấu Chân…'}</div>
      ) : playing ? (
        <Player {...game} prefs={prefs} quit={() => play(undefined)}
          child={account?.role === 'child' ? account : undefined} send={send} />
      ) : panel === 'login' ? (
        <Login back={home} play={() => { close(); browse('choose') }}
          enter={access => { play(undefined); enter(access); show('account') }}/>
      ) : panel === 'info' || (panel === 'account' && account) ? (
        <FamilyPanel account={panel === 'account' ? account : undefined} cards={cards} send={send} close={home}
          logout={() => { void signOut(); home() }} login={() => show(account ? 'account' : 'login')} start={start}
          prompts={storyGuide}/>
      ) : <>
        {view ? <StoryBrowser items={cards} shelf={shelf} account={account} view={view} prefs={prefs}
          selection={selection} select={select} home={home} start={start} pending={opening}
          save={story => void send({ action: 'save', story })} /> :
          <Home prefs={prefs} music={homeMusic} account={account?.role === 'child' ? 'Hành trình' : account ? 'Gia đình' : undefined}
            browse={browse} profile={() => show(account ? 'account' : 'login')}
            info={() => show(account?.role === 'parent' ? 'account' : 'info')}/>}
        {prefs.open && <SettingsDialog prefs={prefs} />}
      </>}
      {recovery && <Modal title="Lưu mã khôi phục" close={hideCode}>
        <p>Ghi mã này ở nơi riêng tư. Bạn sẽ cần mã để đặt lại mật khẩu phụ huynh. Mã chỉ hiển thị một lần.</p>
        <code className="family-note">{recovery}</code>
        <Button onClick={hideCode}>Tôi đã lưu mã</Button>
      </Modal>}
      {error && <Modal title="Thông báo" close={() => warn('')}>
        <p>{error}</p><Button onClick={() => warn('')}>Đóng</Button>
      </Modal>}
    </div>
  </>
}
