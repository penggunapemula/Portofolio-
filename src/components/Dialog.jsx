import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import { useScrollLock } from '../hooks/scroll.js'

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'

// Dialog dasar: fokus terkunci, Esc menutup, fokus kembali ke pemicu.
export default function Dialog({ label, onClose, children, className = '', overlay = 'bg-black/60', onKey, returnFocus }) {
  const ref = useRef(null)
  const handlers = useRef({})
  handlers.current = { onClose, onKey, returnFocus }
  useScrollLock(true)

  useEffect(() => {
    const opener = document.activeElement
    const root = document.getElementById('root')
    root.inert = true
    ;(ref.current.querySelector('[data-autofocus]') ?? ref.current).focus()

    const onKeyDown = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); handlers.current.onClose() }
      else if (e.key === 'Tab') {
        const items = [...ref.current.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null)
        if (!items.length) return
        const first = items[0]
        const last = items.at(-1)
        if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      } else handlers.current.onKey?.(e)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      root.inert = false
      const target = handlers.current.returnFocus?.() ?? opener
      target?.focus?.({ preventScroll: true })
    }
  }, [])

  return createPortal(
    <motion.div
      className={`fixed inset-0 z-[80] flex items-center justify-center ${overlay}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, pointerEvents: 'none' }}
      transition={{ duration: 0.25 }}
      onPointerDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} className={`outline-none ${className}`}>
        {children}
      </div>
    </motion.div>,
    document.body,
  )
}
