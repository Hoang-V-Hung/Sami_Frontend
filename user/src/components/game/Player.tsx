'use client'

import { lazy, Suspense, useEffect, useState } from 'react'
import { advance, chapter, current, skipPassage, switchRole, type Progress, type Script } from '@shared/progress'
import { PassageNotice } from './story/PassageNotice'
import { useSpeech } from './story/useSpeech'
import { Roles } from './story/Choices'
import { Stage } from './story/Stage'
import { Help } from './account/Support'
import type { StoryCard } from './library/stories'
import type { ChildView } from '@shared/family'
import type { Update } from './account/useFamily'
import { useJourney } from './story/useJourney'
import { Intermission } from './story/Intermission'
import { Avatar, Button, Modal, Tools } from './ui/Controls'
import { SpeechNotice } from './ui/SpeechNotice'
import { SettingsDialog } from './ui/Settings'
import type { Preferences } from './ui/useSettings'
import { Icon } from './ui/Icon'

const StorySurvey = lazy(() => import('./story/StorySurvey'))

interface Props {
  source: Script
  prefs: Preferences
  quit: () => void
  card: StoryCard
  child?: ChildView
  guest?: boolean
  finish?: () => void
  send: Update
}
const dialogs = {
  switch: 'Bạn muốn nhìn từ phía ai?',
  pause: 'Đang tạm dừng',
  exit: 'Bạn muốn dừng ở đây?',
  replay: 'Chơi lại từ đầu?',
  help: 'Cần trợ giúp?',
  broken: 'Cảnh chưa được nối',
}

export function Player({ source, prefs, quit, card, child, send, guest = false, finish = quit }: Props) {
  const [script, setScript] = useState(source)
  const { screen, go, p, update, begin, resume, quiz, saving, unsaved, sync, completion } = useJourney(script, card, send, child, guest)
  const [dismissed, dismiss] = useState<string>()
  const [submitted, submit] = useState<string>()
  const surveySent = !!completion && submitted === completion.id
  const [modal, open] = useState<keyof typeof dialogs>()
  const { book, doc } = script
  const [accepted, accept] = useState<Progress>()
  const caution = screen === 'story' && p.stage === 'scene' &&
    (accepted?.id !== p.id || accepted.steps !== p.steps) && current(script, p).caution
  const speech = useSpeech(script, p, screen === 'story', prefs.values.voice, !!modal || prefs.open || !!caution)
  const ch = book ? chapter(p, book) : 0
  function next() {
    const to = advance(script, p)
    if (!to) return open('broken')
    update(to)
  }
  const close = () => open(undefined)
  useEffect(() => {
    document.getElementById('page-title')?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [screen, p.stage, p.id, caution])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (screen !== 'story' || caution || modal || prefs.open || speech.notice || e.defaultPrevented ||
        (e.target instanceof Element && e.target.closest('dialog'))) return
      if (e.key === 'Escape') {
        e.preventDefault()
        open('pause')
      } else if (e.key === 'ArrowRight' && advance(script, p)) {
        e.preventDefault()
        next()
      } else if (e.key === 'ArrowLeft' && p.stage === 'scene' && p.index > 0) update({ ...p, index: p.index - 1, selected: -1 })
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  })
  const pending = !!child && (saving || unsaved)
  const requestExit = () => pending ? open('exit') : quit()
  const saveStatus = pending && (
    <div className="save-status" role="status">
      {saving ? 'Đang lưu…' : <button onClick={() => void sync()}>Chưa lưu · Thử lại</button>}
    </div>
  )
  const header = (
    <>
      <header className="play-hud">
        <div className="scene-status">
          <h1 id="page-title" tabIndex={-1}>
            <Icon name="book"/>{book ? book.bookTitle : current(script, p).title}
            <span>{book ? 'Chương ' + (ch + 1) + '/' + book.chapters.length : script.published ? 'Đã phát hành' : 'Bản mẫu'}</span>
          </h1>
          {book && (
            <div className="chapter-track">
              {book.chapters.map((title, i) => (
                <i key={title} className={i <= ch ? 'on' : ''} />
              ))}
            </div>
          )}
        </div>
        <Tools prefs={prefs} help={() => open('help')}>
          <Button icon="pause" action="pause" kind="outline" onClick={() => open('pause')}>
            Tạm dừng
          </Button>
          <Button icon="close" action="exit" kind="outline" onClick={() => open('exit')}>
            Thoát
          </Button>
        </Tools>
        {saveStatus}
      </header>
      {!guest && book && p.role && p.stage !== 'end' && (
        <div className="role-band">
          <button data-a="book-switch" onClick={() => open('switch')}>
            <Avatar art={book?.art} who={p.role === 'minh' ? 0 : 1} />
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
      {caution ? (
        <PassageNotice caution={caution} proceed={() => accept(p)} exit={requestExit}
          skip={() => {
            const next = skipPassage(script, p)
            if (next) update(next.position, next.route)
            else open('broken')
          }}/>
      ) : screen === 'story' ? (
        <Stage
          {...{ card, script, p, update, next, speech, header, guest }} quit={guest ? finish : requestExit}
          settings={prefs.values}
          handover={() => go('guide')}
          practice={() => go('practice')}
          survey={!guest && completion && !surveySent ? () => dismiss(undefined) : undefined}
          surveySent={surveySent}
          invite={child ? () => void send({ action: 'invite', story: card.id }) : undefined}
          invited={child?.invited === card.id}
          replay={() => pending ? open('replay') : go('start')}
        />
      ) : (
        <Intermission {...{ screen, script, card, prefs, go, begin, resume, quiz, saving, saveStatus, guest, finish }} quit={requestExit}
          child={!!child} help={() => open('help')} />
      )}
      {!guest && completion && completion.id !== dismissed && !surveySent && screen === 'story' && !modal && !prefs.open && (
        <Suspense fallback={null}>
          <StorySurvey run={completion} title={card.title} child={!!child}
            close={() => dismiss(completion.id)} sent={() => submit(completion.id)} />
        </Suspense>
      )}
      {speech.notice && !completion && (
        <SpeechNotice message={speech.notice} retry={speech.echo} close={() => {
          speech.dismissNotice()
          if (prefs.values.voice) prefs.toggle('voice')
        }}/>
      )}
      {modal && !prefs.open && (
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
          {modal === 'help' && <Help story={card.id} stop={requestExit}/>}
          {modal === 'replay' && <p>{pending ? 'Phần vừa chơi chưa được lưu xong. Chơi lại sẽ bỏ phần chưa lưu.' : 'Bạn sẽ bắt đầu một lượt chơi mới.'}</p>}
          {modal === 'exit' && <p>{child ? unsaved || saving ? 'Lượt này chưa lưu xong. Nếu rời đi, bạn có thể mất phần mới nhất.' :
            'Bạn có thể trở lại từ vị trí đã lưu trong Hành trình.' : 'Lượt chơi thử sẽ không được lưu.'}</p>}
          {modal === 'pause' && <>
            <p>{card.title}{book && ' · Chương ' + (ch + 1)}</p>
            <Button kind="gold" icon="play" action="dismiss" onClick={close}>Chơi tiếp</Button>
            <Button kind="outline" icon="settings" onClick={() => prefs.show(true)}>Cài đặt</Button>
            <Button kind="outline" icon="help" onClick={() => open('help')}>Trợ giúp và báo cáo</Button>
            <Button kind="outline" icon="close" action="pause-exit" onClick={() => open('exit')}>Thoát truyện</Button>
          </>}
          {modal === 'broken' && <p>Chọn cảnh đích trong mục Liên kết của Studio để chơi tiếp.</p>}
          {modal !== 'pause' && <div className="actions">
            <Button kind="gold" action="dismiss" onClick={close}>
              Quay lại
            </Button>
            {modal === 'replay' ? (
              <Button kind="outline" onClick={() => { close(); go('start') }}>Chơi lại</Button>
            ) : modal !== 'switch' && modal !== 'help' && (
              <Button action="quit" kind="outline" onClick={modal === 'exit' ? quit : requestExit}>
                Kết thúc
              </Button>
            )}
          </div>}
        </Modal>
      )}
      {prefs.open && (
        <SettingsDialog
          prefs={prefs}
          casting={doc?.casting ?? book?.casting}
          art={doc?.art ?? book?.art}
          onApply={(casting) => {
            if (script.doc) setScript({ ...script, doc: { ...script.doc, casting } })
            else if (script.published !== undefined) setScript({ ...script, book: { ...script.book, casting } })
          }}
        />
      )}
    </>
  )
}
