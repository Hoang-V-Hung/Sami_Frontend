'use client'

import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Icon } from '@/components/game/ui/Icon'
import styles from './intro.module.css'
import demo from './sample.module.css'

const choices = [
  {
    key: 'a', answer: '“Tớ chưa muốn cho mọi người xem.”',
    heading: 'Minh nói rõ điều mình muốn',
    text: 'Minh vẫn giữ cuốn sổ. An lùi lại một chút rồi quay sang hỏi cả nhóm xem còn ý tưởng nào khác cho tấm bản đồ trường.',
    reply: '“Ừ, vậy mình cùng nghĩ cách khác nhé!”',
    alt: 'Minh ôm cuốn sổ trước ngực, An gật đầu với bạn.',
  },
  {
    key: 'b', answer: 'Khép sổ và ngồi im.',
    heading: 'An chờ Minh lên tiếng',
    text: 'Minh khép sổ. An chưa biết Minh muốn giữ riêng bức vẽ hay chỉ cần thêm thời gian. An ngừng giục và hỏi lại.',
    reply: '“Cậu cần thêm thời gian không?”',
    alt: 'Minh cúi nhìn cuốn sổ đã khép, An đứng bên cạnh lắng nghe.',
  },
  {
    key: 'c', answer: '“Cho tớ chọn một bức trước nhé?”',
    heading: 'Minh tự chọn phần muốn chia sẻ',
    text: 'An gật đầu. Minh lật đến bức vẽ chiếc ghế xanh rồi xoay cuốn sổ về phía bạn. Những trang khác vẫn là của riêng Minh.',
    reply: '“Chiếc ghế này ở ngay dưới gốc phượng, đúng không?”',
    alt: 'Minh cho An xem bức tranh đã chọn trong sổ vẽ.',
  },
]

export function StorySample() {
  const [selected, select] = useState<string>()
  const sample = useRef<HTMLElement>(null)

  useEffect(() => {
    const reset = () => select(undefined)
    const topLinks = document.querySelectorAll('footer a[href="#dau-trang"]')
    window.addEventListener('pagehide', reset)
    topLinks.forEach(link => link.addEventListener('click', reset))
    return () => {
      window.removeEventListener('pagehide', reset)
      topLinks.forEach(link => link.removeEventListener('click', reset))
    }
  }, [])

  function choose(key: string, retry = false) {
    // The retry button changes the branch height before we center it.
    flushSync(() => select(retry ? undefined : key))
    const root = sample.current
    const target = root?.querySelector<HTMLElement>(retry ? `[data-choice="${key}"]` : `#ket-qua-${key}`)
    target?.focus({ preventScroll: true })
    const block = retry ? root?.querySelector('#decide') : target
    block?.scrollIntoView({ block: 'center' })
  }

  return <section id="cach-choi" ref={sample} className={`${styles.wrap} ${demo.play}`}>
    <header className={demo.center}>
      <i className={`${styles.sticker} ${demo.game}`} aria-hidden="true"/>
      <p className={styles.eyeline}>Thử nhập vai Minh</p>
      <h2>Chiếc ghế xanh</h2>
      <p>Cả nhóm đang vẽ bản đồ trường. Minh muốn góp một bức tranh nhưng vẫn muốn giữ riêng vài trang trong sổ.</p>
    </header>
    <div className={demo.stage}>
      <div className={demo.sceneArt} role="img" aria-label="An đến bên ghế đá khi Minh đang cầm cuốn sổ."/>
      <div className={demo.speech}><b>An</b><p>“Minh ơi, cho bọn mình xem tranh trong sổ của cậu nhé?”</p></div>
    </div>
    <div id="decide" className={demo.decide}>
      <h3>Nếu là Minh, con sẽ làm gì?</h3>
      <div className={demo.choices}>
        {choices.map(({ key, answer }) => <button type="button" key={key} data-choice={key}
          aria-controls={`ket-qua-${key}`} aria-pressed={selected === key} onClick={() => choose(key)}>
          <b>{key.toUpperCase()}</b><span>{answer}</span>
        </button>)}
      </div>
    </div>
    <h3 className={demo.divider}>Ba cách câu chuyện tiếp diễn</h3>
    <div className={demo.branches}>
      {choices.map(({ key, alt, heading, text, reply }) => (
        <article key={key} id={`ket-qua-${key}`} data-frame={key} tabIndex={-1}
          aria-labelledby={`nhanh-${key}`} className={demo.branch} data-selected={key === selected}>
          <div className={demo.frame} role="img" aria-label={alt}/>
          <div className={demo.outcome}>
            <h4 id={`nhanh-${key}`}><b>{key.toUpperCase()}</b>{heading}</h4>
            <p>{text}</p>
            <p className={demo.reply}><strong>An</strong> {reply}</p>
            {key === selected && <button type="button" className={demo.retry} onClick={() => choose(key, true)}>
              <Icon name="retry"/>Thử cách khác
            </button>}
          </div>
        </article>
      ))}
    </div>
    <p className={demo.reflect}><Icon name="heart"/>Nếu muốn, con thử nghĩ xem Minh cảm thấy thế nào trong từng trường hợp.</p>
  </section>
}
