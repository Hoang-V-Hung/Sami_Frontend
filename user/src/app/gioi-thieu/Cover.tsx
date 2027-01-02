import type { ReactNode } from 'react'
import Link from 'next/link'
import { FullscreenButton } from '@/components/game/ui/FullscreenButton'
import { Icon } from '@/components/game/ui/Icon'
import { PlayLink } from './PlayLink'
import styles from './intro.module.css'

type Props = { tools?: ReactNode; choose?: () => void }

export function Brand({ cover = false }: { cover?: boolean }) {
  return <a className={styles.brand} href={cover ? '#gioi-thieu' : '#dau-trang'}
    aria-label={cover ? 'Giới thiệu về SAMI' : 'SAMI, về đầu trang'}>
    <img src="/intro/sami.svg" width={48} height={48} alt=""/>SAMI
  </a>
}

export function Cover({ tools, choose }: Props) {
  return <section id="dau-trang" className={`${styles.cover} ${choose ? styles.game : ''}`} aria-label="Dấu Chân">
    <picture className={styles.scene}>
      <source media="(max-aspect-ratio: 7/10)" srcSet="/intro/sky-mobile.webp"/>
      <source media="(max-aspect-ratio: 7/5)" srcSet="/intro/sky-tablet.webp"/>
      <img fetchPriority="high" src="/intro/sky-wide.webp" width={1672} height={941}
        alt="Minh và An ngước nhìn chiếc máy bay giấy bay qua sân trường đầy hoa phượng."/>
    </picture>
    <div className={styles.breeze} aria-hidden="true"><i/><i/><i/><i/><i/><i/></div>
    <header className={styles.corner}>
      {choose ? <Link className={styles.brand} href="/gioi-thieu" aria-label="Giới thiệu về SAMI">
        <img src="/intro/sami.svg" width={48} height={48} alt=""/>SAMI
      </Link> : <Brand cover/>}
      {tools ?? <div className={styles.utilities}>
        <a className={`${styles.key} ${styles.help}`} href="#faq"><Icon name="help"/>Hỏi đáp</a>
        <FullscreenButton className={`${styles.key} ${styles.circle}`}/>
      </div>}
    </header>
    <div className={styles.mast}>
      <h1><img src="/game/title.webp" fetchPriority="high" alt="Dấu Chân" width={2172} height={724}/></h1>
      <p className={styles.motto}>Hóa thân để hiểu nhau hơn</p>
      <p className={styles.intro}>{choose ? 'Cùng Minh và An khám phá chuyện ở trường.' : 'Trò chơi nhập vai cho trẻ 10–15 tuổi và gia đình'}</p>
      {choose ? <button className={`${styles.key} ${styles.gold} ${styles.start}`} data-a="choose" onClick={choose}>
        <Icon name="play"/>Chọn câu chuyện
      </button> : <PlayLink prominent/>}
    </div>
    {!choose && <a className={styles.scrollHint} href="#gioi-thieu">
      <span className={styles.desktop}>Cuộn xuống để khám phá</span>
      <span className={styles.touch}>Vuốt lên để khám phá</span>
      <svg viewBox="0 0 30 22" aria-hidden="true"><path d="M4 3l11 7 11-7M4 11l11 7 11-7"/></svg>
    </a>}
  </section>
}
