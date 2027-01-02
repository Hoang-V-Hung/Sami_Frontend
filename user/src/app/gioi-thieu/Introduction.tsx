import { Icon } from '@/components/game/ui/Icon'
import { Brand, Cover } from './Cover'
import { About, FamilyGuide, Plans, Questions } from './FamilyInfo'
import { PlayLink } from './PlayLink'
import { StorySample } from './StorySample'
import styles from './intro.module.css'

export default function Introduction() {
  return <div className={styles.page}>
    <a className="skip" href="#main">Đến nội dung chính</a>
    <main id="main">
      <Cover/>
      <About/>
      <StorySample/>
      <FamilyGuide/>
      <Plans/>
      <Questions/>
    </main>
    <footer className={styles.footer}>
      <div className={styles.wrap}>
        <Brand/>
        <PlayLink/>
        <a href="#dau-trang" className={styles.toTop}><Icon name="book"/>Về đầu trang</a>
      </div>
    </footer>
  </div>
}
