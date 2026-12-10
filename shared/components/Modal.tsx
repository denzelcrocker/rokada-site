'use client'

import { type ReactNode, useEffect, useEffectEvent, useRef } from 'react'
import { createPortal } from 'react-dom'

import { cn } from '../lib/cn'

interface ModalProps {
  children: ReactNode
  className?: string
  label?: string
  onClose: () => void
  open: boolean
}

export function Modal({ children, className, label, onClose, open }: ModalProps) {
  const panel = useRef<HTMLDivElement>(null)
  const close = useEffectEvent(onClose)
  useEffect(() => {
    if (!open) return
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const overflow = document.body.style.overflow
    const focusable = () => Array.from(panel.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]'
    ) ?? []).filter(el => el.getClientRects().length > 0)
    document.body.style.overflow = 'hidden'
    const focusFirst = () => (focusable()[0] ?? panel.current)?.focus({ preventScroll: true })
    focusFirst()
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); close() }
      if (e.key === 'Tab') {
        const items = focusable()
        const first = items[0], last = items.at(-1)
        if (!first) { e.preventDefault(); panel.current?.focus() }
        else if (!panel.current?.contains(document.activeElement)) { e.preventDefault(); first.focus() }
        else if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { e.preventDefault(); last?.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus() }
      }
    }
    const handleFocus = (e: FocusEvent) => {
      if (!panel.current?.contains(e.target as Node)) focusFirst()
    }
    document.addEventListener('keydown', handleKey)
    document.addEventListener('focusin', handleFocus)
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.removeEventListener('focusin', handleFocus)
      document.body.style.overflow = overflow
      if (previous?.isConnected) previous.focus({ preventScroll: true })
    }
  }, [open])

  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <div
      aria-label={label ?? 'Диалог'}
      aria-modal='true'
      className='fixed inset-0 z-50 flex items-center justify-center p-4'
      role='dialog'>
      <div className='absolute inset-0 bg-black/40' onClick={onClose} />
      <div className={cn('relative', className)} ref={panel} tabIndex={-1}>{children}</div>
    </div>,
    document.body,
  )
}
