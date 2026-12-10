'use client'

import Image from 'next/image'
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'

import styles from './viewer.module.css'

export interface ViewerHandle {
  reset: () => void
  setDoorOpen: (value: number) => void
  setProgress: (value: number) => void
  spin: () => void
}

type ViewerElement = HTMLElement & ViewerHandle

interface ViewerState {
  doorOpen: boolean
  drawing: boolean
}

let scriptPromise: Promise<void> | undefined

function loadViewer() {
  if (customElements.get('rokada-device-viewer')) return Promise.resolve()
  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script')
      script.type = 'module'
      script.src = '/interactive/650wm/viewer.js'
      script.onload = () => resolve()
      script.onerror = () => {
        scriptPromise = undefined
        script.remove()
        reject(new Error('Viewer module could not load'))
      }
      document.head.append(script)
    })
  }
  return scriptPromise
}

export const DeviceViewer = forwardRef<ViewerHandle, {
  className?: string
  mode?: 'hero' | 'home' | 'story'
  onChange?: (state: ViewerState) => void
  onReady?: () => void
}>(function DeviceViewer({ className = '', mode = 'hero', onChange, onReady }, ref) {
  const host = useRef<HTMLDivElement>(null)
  const element = useRef<null | ViewerElement>(null)
  const stateCallback = useRef(onChange)
  const readyCallback = useRef(onReady)
  const savedProgress = useRef(0)
  const [ready, setReady] = useState(false)

  useEffect(() => { stateCallback.current = onChange }, [onChange])
  useEffect(() => { readyCallback.current = onReady }, [onReady])
  useImperativeHandle(ref, () => ({
    reset: () => element.current?.reset(),
    setDoorOpen: value => element.current?.setDoorOpen(value),
    setProgress: value => { savedProgress.current = value; element.current?.setProgress(value) },
    spin: () => element.current?.spin(),
  }), [])

  useEffect(() => {
    let disposed = false
    let node: undefined | ViewerElement
    const onReady = () => { if (!disposed) { element.current?.setProgress(savedProgress.current); setReady(true); readyCallback.current?.() } }
    const onState = (event: Event) => {
      stateCallback.current?.((event as CustomEvent<ViewerState>).detail)
    }
    loadViewer().then(() => {
      if (disposed || !host.current) return
      node = document.createElement('rokada-device-viewer') as ViewerElement
      node.setAttribute('mode', mode)
      node.addEventListener('viewerready', onReady)
      node.addEventListener('viewerchange', onState)
      element.current = node
      host.current.append(node)
    }).catch(() => { /* The original photograph remains available. */ })
    return () => {
      disposed = true
      node?.removeEventListener('viewerready', onReady)
      node?.removeEventListener('viewerchange', onState)
      node?.remove()
      element.current = null
    }
  }, [mode])

  return (
    <div aria-label='ROKADA 650WM — интерактивная модель прибора' className={`${styles.viewer} ${className}`}>
      <Image
        alt='ROKADA 650WM, вид спереди'
        className={`${styles.poster} ${ready ? styles.posterHidden : ''}`}
        fill
        loading='eager'
        sizes='(max-width: 767px) 100vw, 60vw'
        src='/interactive/650wm/assets/front.png'
      />
      <div className={styles.canvasHost} ref={host} />
    </div>
  )
})
