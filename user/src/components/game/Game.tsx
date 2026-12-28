'use client'

import { useState, useEffect } from 'react'
import { valid } from '@shared/schema'
import type { Book } from '@shared/model'
import {
  getStory,
  listPublished,
  getPublished,
  syncFamily,
  type Family,
  type Published,
} from '../../lib/api/game'
import { Home } from './ui/Home'
import { Button, Modal } from './ui/Controls'
import { SettingsDialog } from './ui/Settings'
import { useSettings } from './ui/useSettings'
import { Login, type Household } from './account/Login'
import { FamilyPanel } from './account/Family'
import { Player } from './Player'
import { warm } from './story/useSpeech'
import type { Script } from './story/progress'

export default function Game() {
  const [book, setBook] = useState<Book>()
  const [published, setPublished] = useState<Published[]>([])
  const [script, play] = useState<Script>()
  const [account, enter] = useState<Household>()
  const [panel, show] = useState<'info' | 'login' | 'account'>()
  const [error, warn] = useState('')
  const prefs = useSettings()
  const close = () => show(undefined)
  useEffect(() => {
    let active = true
    getStory()
      .catch(async () => (await import('@shared/story')).story)
      .then((data) => {
        if (active) setBook(data)
      })
      .catch(() => warn('Chưa tải được câu chuyện.'))
    return () => {
      active = false
    }
  }, [])
  useEffect(() => {
    if (!book || script || !prefs.values.voice || prefs.open) return
    warm({ book }, book.chaptersByRole.minh[0].lines[0])
  }, [book, script, prefs.open, prefs.values.voice])
  useEffect(() => {
    if (script) return
    let active = true
    function refresh() {
      void listPublished()
        .then((data) => {
          if (active) setPublished(data)
        })
        .catch(() => {})
    }
    refresh()
    window.addEventListener('focus', refresh)
    return () => {
      active = false
      window.removeEventListener('focus', refresh)
    }
  }, [script])
  useEffect(() => {
    document.body.classList.toggle('page-login', panel === 'login')
    return () => document.body.classList.remove('page-login')
  }, [panel])
  function save(patch: Partial<Family>) {
    if (!account) return
    const family = { ...account.family, ...patch }
    enter({ ...account, family })
    void syncFamily(family, () => warn('Chưa lưu được thay đổi trên máy chủ.'))
  }
  async function start(projectId?: string) {
    if (!book) return
    if (account?.user.role === 'child' && !account.family.consent) {
      warn('Phụ huynh cần đăng nhập và đồng ý để con tham gia trong Hồ sơ.')
      return
    }
    close()
    if (!projectId) return play({ book })
    try {
      const doc = await getPublished(projectId)
      if (!valid(doc)) throw Error()
      play({ doc, projectId, published: true })
    } catch {
      warn('Kịch bản chưa sẵn sàng hoặc đã ngừng phát hành.')
    }
  }
  return (
    <>
      <a className="skip" href="#main">
        Đến nội dung chính
      </a>
      <div id="root">
        {!book ? (
          <div className="waiting" role="status">
            {error ? <a href="/">Thử lại</a> : 'Đang mở Dấu Chân…'}
          </div>
        ) : script ? (
          <Player
            source={script}
            prefs={prefs}
            quit={() => play(undefined)}
            consent={account?.user.role === 'child' && account.family.consent}
            complete={() => {
              if (script.book && account?.user.role === 'child') save({ done: true })
            }}
          />
        ) : panel === 'login' ? (
          <Login
            back={close}
            play={() => start()}
            enter={(a) => {
              enter(a)
              show(a.user.role === 'parent' ? 'account' : undefined)
            }}
          />
        ) : (
          <>
            <Home
              prefs={prefs}
              title={book.bookTitle}
              account={account?.user.name}
              published={published}
              play={start}
              profile={() => show(account ? 'account' : 'login')}
              info={() => show('info')}
            />
            {prefs.open && <SettingsDialog prefs={prefs} />}
            {panel === 'account' && account && (
              <Modal title="Hồ sơ và riêng tư" close={close}>
                <FamilyPanel
                  account={account}
                  save={save}
                  guide={book.bookGuide}
                  logout={() => {
                    enter(undefined)
                    close()
                  }}
                />
              </Modal>
            )}
            {panel === 'info' && (
              <Modal title={book.bookTitle} close={close}>
                <p>{book.bookSummary}</p>
                <p>
                  Trẻ có thể trải nghiệm cả hai góc nhìn và dừng bất cứ lúc nào. Sau truyện có ba gợi ý trò
                  chuyện cho gia đình.
                </p>
                <Button onClick={close}>Đã hiểu</Button>
              </Modal>
            )}
          </>
        )}
        {error && (
          <Modal title="Thông báo" close={() => warn('')}>
            <p>{error}</p>
            <Button onClick={() => warn('')}>Đóng</Button>
          </Modal>
        )}
      </div>
    </>
  )
}
