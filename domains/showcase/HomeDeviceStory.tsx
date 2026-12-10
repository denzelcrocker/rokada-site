'use client'

import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'

import type { ViewerHandle } from './DeviceViewer'

import { DeviceViewer } from './DeviceViewer'
import styles from './home-story.module.css'

const clamp = (v: number) => Math.max(0, Math.min(1, v))
const ease = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }

export function HomeDeviceStory() {
  const root = useRef<HTMLElement>(null)
  const viewer = useRef<ViewerHandle>(null)
  const lastStep = useRef(-1)
  const [step, setStep] = useState(-1)
  const update = useCallback(() => {
    const el = root.current
    if (!el) return
    const p = Math.max(0, -el.getBoundingClientRect().top / innerHeight)
    const dissolve = ease(.18, .94, p)
    el.style.setProperty('--photo-opacity', String(1 - dissolve))
    el.style.setProperty('--model-opacity', String(ease(.72, 1.06, p)))
    el.style.setProperty('--photo-blur', `${ease(.42, .94, p) * 12}px`)
    el.style.setProperty('--copy-opacity', String(1 - ease(.12, .62, p)))
    el.style.setProperty('--ui-opacity', String(ease(.78, 1.12, p)))
    el.style.setProperty('--entrance', String(1 - ease(.48, 1.12, p)))
    el.style.setProperty('--photo-scale', String(1 + dissolve * .025))
    el.style.setProperty('--progress', String(clamp(p / 5.2)))
    viewer.current?.setProgress(Math.max(0, Math.min(4, p - 1.1)))
    const next = p < .85 ? -1 : p < 2.28 ? 0 : p < 4.38 ? 1 : 2
    el.dataset.phase = next < 0 ? 'photo' : ['overview', 'inside', 'drawing'][next]
    if (next !== lastStep.current) { lastStep.current = next; setStep(next) }
  }, [])
  useEffect(() => {
    let frame = 0
    const schedule = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; update() }) }
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule)
    update()
    return () => { removeEventListener('scroll', schedule); removeEventListener('resize', schedule); cancelAnimationFrame(frame) }
  }, [update])
  return (
    <section className={styles.story} data-phase='photo' ref={root}>
      <div aria-hidden='true' className={styles.anchor} id='rokada-650wm' />
      <div className={styles.sticky}>
        <div aria-hidden='true' className={styles.photo}>
          <Image alt='' className={styles.heroImage} fill loading='eager' sizes='100vw' src='/images/rokada/hero-bg.jpg' />
          <div className={styles.photoShade} />
        </div>
        <div aria-hidden={step >= 0} className={`container ${styles.intro}`} inert={step >= 0}>
          <p className={styles.eyebrow}>ROKADA · СИСТЕМЫ ОПОВЕЩЕНИЯ</p>
          <h1>Надёжные системы связи и оповещения</h1>
          <p className={styles.introText}>Речевое оповещение, громкая связь и музыкальная трансляция.</p>
          <Link className={styles.primary} href='/catalog'>Каталог продукции <ArrowRight size={18} /></Link>
        </div>
        <div aria-hidden={step < 0} className={styles.scene} inert={step < 0}>
          <div className={styles.stageGrid}>
            <div className={styles.description}>
              {step <= 0 && <>
                <p className={styles.eyebrow}>01 / Обзор</p><h2>ROKADA 650WM</h2>
                <p>Настенный контроллер системы речевого оповещения на четыре зоны.</p>
              </>}
              {step === 1 && <>
                <p className={styles.eyebrow}>02 / Устройство</p><h2>Панель<br className={styles.desktopBreak} /> управления</h2>
                <p>Аварийный микрофон и органы управления расположены за верхней дверью. Нижний отсек предназначен для аккумуляторов.</p>
                <ul className={styles.accessibleNodes}><li>Аварийный микрофон — слева на панели управления.</li><li>Панель управления — за верхней дверью корпуса.</li><li>Отсек аккумуляторов — в нижней части корпуса.</li></ul>
              </>}
              {step === 2 && <>
                <p className={styles.eyebrow}>03 / Характеристики</p><h2>Основные<br className={styles.desktopBreak} /> характеристики</h2>
                <dl className={styles.specs}>
                  <div><dt>Общая выходная мощность</dt><dd>650 Вт</dd></div>
                  <div><dt>Зоны оповещения</dt><dd>4 зоны</dd><span>Две линии A/B на зону</span></div>
                  <div><dt>Линии громкоговорителей</dt><dd>100 В</dd></div>
                  <div><dt>Ширина × высота × глубина</dt><dd className={styles.dimensions}>400 × 750 × 180 <small>мм</small></dd></div>
                </dl>
                <Link className={styles.textLink} href='/catalog/product/38'>Характеристики и документация <ArrowRight size={17} /></Link>
              </>}
            </div>
            <div className={styles.modelArea}>
              <div className={styles.modelEntrance}>
                <DeviceViewer mode='home' onReady={update} ref={viewer} />
              </div>
            </div>
          </div>
        </div>
        <div aria-hidden='true' className={styles.progress} />
      </div>
    </section>
  )
}
