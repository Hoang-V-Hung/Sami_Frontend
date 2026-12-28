'use client'

import { useEffect, useState } from 'react'
import { advance, chapter, current, initial, switchRole, type Script } from './story/progress'
import { useSpeech } from './story/useSpeech'
import { Roles } from './story/Choices'
import { Stage } from './story/Stage'
import { Intermission, type Screen } from './story/Intermission'
import { Avatar, Button, Modal } from './ui/Controls'
import { SettingsDialog, Tools } from './ui/Settings'
import type { Preferences } from './ui/useSettings'
import { Icon } from './ui/Icon'

interface Props {
  source: Script
  prefs: Preferences
  quit: () => void
  consent?: boolean
  complete?: () => void
}
const dialogs = {
  switch: 'Bạn muốn nhìn từ phía ai?',
  pause: 'Tạm dừng',
  exit: 'Rời câu chuyện?',
  help: 'Cần trợ giúp?',
  broken: 'Cảnh chưa được nối',
}

export function Player({ source, prefs, quit, consent, complete }: Props) {
  const [script, setScript] = useState(source)
  const [screen, go] = useState<Screen>(consent ? 'start' : 'consent')
  const [p, update] = useState(() => initial(script))
  const [modal, open] = useState<keyof typeof dialogs>()
  const { book, doc } = script
  const speech = useSpeech(script, p, screen === 'story', prefs.values.voice, !!modal || prefs.open)
  const ch = chapter(p)
  function next() {
    const to = advance(script, p)
    if (!to) return open('broken')
    if (to.stage === 'end') complete?.()
    update(to)
  }
  const close = () => open(undefined)
  useEffect(() => {
    document.getElementById('page-title')?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [screen, p.stage, p.id])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (screen !== 'story' || modal || prefs.open || e.defaultPrevented) return
      if (e.key === 'Escape') {
        e.preventDefault()
        open('pause')
      } else if (e.key === 'ArrowRight' && advance(script, p)) {
        e.preventDefault()
        next()
      } else if (e.key === 'ArrowLeft' && p.index > 0) update({ ...p, index: p.index - 1, selected: -1 })
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  })
  const header = (
    <>
      <header className="play-hud">
        <div className="scene-status">
          <h1 id="page-title" tabIndex={-1}>
            {book ? (p.stage === 'end' ? book.bookTitle : book.chapters[ch]) : current(script, p).title}
            <span>{book ? ch + 1 + '/3' : script.published ? 'Đã phát hành' : 'Xem trước'}</span>
          </h1>
          {book && (
            <div className="chapter-track">
              {book.chapters.map((title, i) => (
                <i key={title} className={i <= ch ? 'on' : ''} />
              ))}
            </div>
          )}
        </div>
        <Tools prefs={prefs}>
          <button
            className="hud-icon"
            data-a="help-story"
            aria-label="Cần trợ giúp"
            onClick={() => open('help')}
          >
            <Icon name="help" />
          </button>
          <Button icon="pause" action="pause" kind="outline" onClick={() => open('pause')}>
            Tạm dừng
          </Button>
          <Button icon="close" action="exit" kind="outline" onClick={() => open('exit')}>
            Thoát
          </Button>
        </Tools>
      </header>
      {book && p.role && p.stage !== 'end' && (
        <div className="role-band">
          <button data-a="book-switch" onClick={() => open('switch')}>
            <Avatar who={p.role === 'minh' ? 0 : 1} />
            <b>Bạn là {book.bookNames[p.role]}</b>
            <span>
              <Icon name="people" size={17} /> Đổi vai
            </span>
          </button>
        </div>
      )}
    </>
  )
  return (
    <>
      {screen === 'story' ? (
        <Stage
          {...{ script, p, update, next, speech, header, quit }}
          settings={prefs.values}
          handover={() => go('handover')}
          replay={() => {
            update(initial(script))
            go('start')
          }}
        />
      ) : (
        <Intermission {...{ screen, script, prefs, go, quit }} />
      )}
      {modal && (
        <Modal title={dialogs[modal]} close={close}>
          {modal === 'switch' && book && (
            <>
              <p>Chuyện đã xảy ra vẫn giữ nguyên.</p>
              <Roles
                book={book}
                p={p}
                pick={(role) => {
                  update(switchRole(p, role))
                  close()
                }}
              />
            </>
          )}
          {modal === 'help' && (
            <p>
              Bạn có thể dừng lại bất kỳ lúc nào. Nếu cần, hãy tìm một người lớn mà bạn tin tưởng để trò
              chuyện.
            </p>
          )}
          {modal === 'exit' && <p>Các lựa chọn sẽ không được lưu khi rời lượt chơi.</p>}
          {modal === 'broken' && <p>Chọn cảnh đích trong mục Liên kết của Studio để chơi tiếp.</p>}
          <div className="actions">
            <Button action="dismiss" onClick={close}>
              Quay lại
            </Button>
            {modal !== 'switch' && (
              <Button action="quit" kind="outline" onClick={quit}>
                Kết thúc
              </Button>
            )}
          </div>
        </Modal>
      )}
      {prefs.open && (
        <SettingsDialog
          prefs={prefs}
          casting={doc?.casting}
          onApply={(casting) => {
            if (script.doc) setScript({ ...script, doc: { ...script.doc, casting } })
          }}
        />
      )}
      <div id="toast" role="status" className={speech.message ? 'visible' : ''}>
        {speech.message}
      </div>
    </>
  )
}
