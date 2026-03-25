'use client'

import { useEffect, useRef } from 'react'

type ModalProps = {
  onClose: () => void
  title?: string
  children: React.ReactNode
  className?: string
}

function getFocusableElements(container: HTMLElement) {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
    )
  ).filter(el => !el.hasAttribute('disabled') && !el.getAttribute('aria-hidden'))
}

export default function Modal({ onClose, title, children, className }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const previouslyFocusedRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const dialogEl = dialogRef.current
    if (!dialogEl) return

    previouslyFocusedRef.current = document.activeElement as HTMLElement | null

    // Scroll lock for the duration of the modal.
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusFirst = () => {
      const focusables = getFocusableElements(dialogEl)
      const target = focusables[0] ?? dialogEl
      target.focus?.()
    }
    // Defer focus to after first paint.
    const focusTimer = window.setTimeout(focusFirst, 0)

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }

      if (e.key !== 'Tab') return

      const focusables = getFocusableElements(dialogEl)
      if (!focusables.length) {
        e.preventDefault()
        dialogEl.focus()
        return
      }

      const currentIndex = focusables.findIndex(el => el === document.activeElement)
      const nextIndex = (() => {
        if (e.shiftKey) {
          return currentIndex <= 0 ? focusables.length - 1 : currentIndex - 1
        }
        return currentIndex === focusables.length - 1 ? 0 : currentIndex + 1
      })()

      e.preventDefault()
      focusables[nextIndex].focus()
    }

    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflow
      previouslyFocusedRef.current?.focus?.()
    }
  }, [onClose])

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={title ?? 'Dialog'}
      tabIndex={-1}
      className={className}
    >
      {children}
    </div>
  )
}

