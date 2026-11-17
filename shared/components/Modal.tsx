'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { cn } from '../lib/cn'

interface ModalProps {
  open: boolean
  onClose: () => void
  children: ReactNode
  className?: string
  label?: string
}

export function Modal({ open, onClose, children, className, label }: ModalProps) {
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const overflow = document.body.style.overflow
    const focusable = () => Array.from(panel.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]'
    ) ?? []).filter(el => el.getClientRects().length > 0)
    document.body.style.overflow = 'hidden'
    if (label) focusable()[0]?.focus({ preventScroll: true })
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose() }
      if (label && e.key === 'Tab') {
        const items = focusable()
        const first = items[0], last = items.at(-1)
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus() }
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = overflow
      if (label && previous?.isConnected) previous.focus({ preventScroll: true })
      document.removeEventListener('keydown', handleKey)
    }
  }, [open, onClose, label])

  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <div
      aria-label={label}
      aria-modal='true'
      className='fixed inset-0 z-50 flex items-center justify-center p-4'
      role='dialog'>
      <div className='absolute inset-0 bg-black/40' onClick={onClose} />
      <div ref={panel} className={cn('relative', className)}>{children}</div>
    </div>,
    document.body,
  )
}
