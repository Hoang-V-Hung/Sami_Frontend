import { Cover } from '@/app/gioi-thieu/Cover'
import styles from '@/app/gioi-thieu/intro.module.css'
import { HomeMusic } from './HomeMusic'
import { Tools } from './Controls'
import { FullscreenButton } from './FullscreenButton'
import { Icon } from './Icon'
import type { Preferences } from './useSettings'

interface Props {
  prefs: Preferences
  account: string
  music?: string
  choose: () => void
  profile: () => void
}
export function Home({ prefs, account, music, choose, profile }: Props) {
  return <main id="main" className={`${styles.page} title-screen`}>
    <Cover choose={choose} tools={<Tools prefs={prefs}>
      {music && <HomeMusic src={music} paused={prefs.open}/>}
      <FullscreenButton className="hud-icon"/>
      <button className="menu-choice user-pill" aria-label={account} data-a="profile" onClick={profile}>
        <Icon name="user"/><span>{account}</span>
      </button>
    </Tools>}/>
  </main>
}
