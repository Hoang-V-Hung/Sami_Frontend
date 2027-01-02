import { Learning } from './Learning'
import { Companion } from './Companion'
import { StoryArt } from '../library/StoryTile'
import type { usePublished } from '../library/usePublished'
import { SectionNav } from '../ui/SectionNav'
import dynamic from 'next/dynamic'
import { defaults, type Features } from '@shared/services'
import { request } from '../../../lib/api/game'
import { Notices } from './Notices'
import { Achievements } from './Achievements'
import { useState, useEffect } from 'react'
import type { Household } from '@shared/family'
import type { StoryCard } from '../library/stories'
import { Button } from '../ui/Controls'
import { SamiMark } from '../ui/SamiMark'
import { Icon, type IconName } from '../ui/Icon'
import { pictures, type Update } from './useFamily'
import { Support } from './Support'
import { Children } from './Children'
import { Pilot, Profile } from './Preferences'
import { FamilyGuide } from './Guide'

interface Props {
  account?: Household
  shelf: ReturnType<typeof usePublished>
  library: () => void
  cards: StoryCard[]
  send: Update
  close: () => void
  logout: () => void
  profile: () => void
  start: (card: StoryCard) => void
  prompts: (card: StoryCard) => Promise<string[]>
}

const familyIcons: Record<string, IconName> = {
  overview: 'home', children: 'user', achievements: 'star', trial: 'clock',
  plans: 'heart', classes: 'book', settings: 'lock', help: 'help',
}

const Classes = dynamic(() => import('./Classes'))
const Plans = dynamic(() => import('./Plans'))

export function FamilyPanel({ account, shelf, library, send, logout, profile, close, cards, start, prompts }: Props) {
  const [tab, set] = useState('overview')
  const [guide, show] = useState<{ card: StoryCard; prompts: string[] }>()
  const [loading, wait] = useState('')
  const [features, config] = useState<Features>(defaults)
  useEffect(() => {
    void request<Features>('settings').then(config).catch(() => {})
  }, [])
  const child = account?.role === 'child'
  const overview = tab === 'overview' && !guide
  const navigate = (name: string) => { show(undefined); set(name); wait('') }
  useEffect(() => { window.scrollTo(0,0) }, [tab, guide])
  const sections: Record<string,string> = {
    overview: child ? 'Hành trình' : 'Tổng quan',
    ...(!child && { children: 'Hồ sơ con' }),
    ...(child && features.rewards && { achievements:'Thành tích' }),
    ...(!child && !account?.demo && (features.trials || (account?.role === 'parent' && account.trial)) && { trial: 'Thử nghiệm' }),
    ...(!child && !account?.demo && { plans:'Gói gia đình' }),
    ...(!account?.demo && { classes:'Lớp học' }),
    settings: 'Hồ sơ và riêng tư', help: 'Hỗ trợ',
  }
  async function open(card: StoryCard) {
    wait('Đang mở hướng dẫn…')
    try {
      show({ card, prompts: await prompts(card) })
      if (account?.role === 'parent') void send({ action: 'guide', story: card.id })
      wait('')
    } catch { wait('Chưa mở được hướng dẫn. Hãy thử lại.') }
  }
  return <main id="main" className="world-screen story-browser family-page" data-role={account?.role}>
    <header className="story-toolbar family-nav">
      <button aria-label="SAMI · Trang chủ" onClick={close}><SamiMark/></button>
      {account ? <>
        <SectionNav icons={familyIcons} options={sections} label="Khu vực cá nhân" selected={tab} onSelect={navigate}/>
        <div className="family-tools">
          <button aria-label="Trang chủ" onClick={close}><Icon name="home"/></button>
          {account.notifications && <Notices account={account} cards={cards} send={send}/>}
          <button className="avatar-link" aria-label="Hồ sơ và riêng tư" onClick={() => navigate('settings')}>
            <Icon name={pictures[account.avatar] ?? 'user'}/><span>{account.name}</span></button>
        </div>
      </> : <div className="family-tools"><Button kind="text" icon="home" onClick={close}>Trang chủ</Button>
        <Button onClick={profile}>Hành trình</Button></div>}
    </header>
    <section className="story-content">
      {account?.demo && <div className="demo-strip" role="note"><Icon name="info" size={17}/>
        Hồ sơ mẫu dùng chung · Không nhập thông tin riêng tư.</div>}
      {!overview && <Button kind="text" icon="back" onClick={() => navigate('overview')}>{child ? 'Về hành trình' : 'Về tổng quan'}</Button>}
      {!overview && !guide && <h1>{sections[tab]}</h1>}
      {features.banner && <p className="family-note">{features.banner}</p>}
      {tab === 'achievements' && account?.role === 'child' && <Achievements journeys={account.journeys}/>}
      {!guide && tab === 'classes' && account && <Classes account={account} cards={cards} open={open} start={start} enabled={features.schools}/>}
      {tab === 'plans' && account?.role === 'parent' && <Plans/>}
      {overview && (child ? <Learning child={account} cards={cards} start={start} library={library}
        achievements={features.rewards ? () => navigate('achievements') : undefined}/> :
        <Companion parent={account} cards={cards} send={send} open={open} ready={shelf.status === 'ready'} childrenPage={() => navigate('children')}/>)}
      {!guide && !cards.length && shelf.status === 'loading' && <p role="status">Đang tải truyện và hướng dẫn…</p>}
      {!guide && ['error','unavailable'].includes(shelf.status) && <div className="story-message" role="alert">
        Chưa tải được truyện và hướng dẫn.<Button onClick={shelf.refresh}>Thử lại</Button></div>}
      {account?.role === 'parent' && tab === 'children' && <Children parent={account} cards={cards} send={send}/>}
      {account?.role === 'parent' && tab === 'trial' && <Pilot parent={account} send={send}/>}
      {account && tab === 'settings' && <div className="profile-columns">
        <aside className="family-unit"><Icon name="user" size={42}/><h2>{account.name}</h2>
          <p>{child ? 'Học sinh · ' + account.age + ' tuổi' : 'Phụ huynh'}</p>
          <Button kind="outline" icon="exit" onClick={logout}>Đăng xuất</Button></aside>
        <Profile account={account} send={send}/></div>}
      {account && tab === 'help' && <Support account={account} send={send}/>}
      {loading && <p role="status">{loading}</p>}
      {guide && <div className="guide-layout">
        <div><StoryArt card={guide.card}/><h1>{guide.card.title}</h1><p>{guide.card.description}</p>
          <div className="actions">
            {account?.role === 'parent' && <Button kind="outline" icon="bookmark" onClick={() => void send({ action:'save',story:guide.card.id })}>
              {account.saved.includes(guide.card.id) ? 'Bỏ lưu học liệu' : 'Lưu học liệu'}</Button>}
            <Button kind="gold" icon="play" onClick={() => start(guide.card)}>Cùng chơi</Button>
          </div>
        </div>
        <FamilyGuide {...guide} send={account?.role === 'parent' ? send : undefined}/>
      </div>}
    </section>
  </main>
}
