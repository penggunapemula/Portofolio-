import { useEffect } from 'react'
import { motion } from 'motion/react'
import profile from '../data/profile.js'
import { EASE } from './ui.jsx'

// Tampil sekali per sesi, bisa dilewati, maksimal ±1 detik.
export default function Preloader({ onDone }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 900)
    return () => clearTimeout(timer)
  }, [onDone])

  return (
    <motion.div
      className="fixed inset-0 z-[100] grid cursor-pointer place-items-center bg-paper"
      onClick={onDone}
      exit={{ y: '-100%', pointerEvents: 'none' }}
      transition={{ duration: 0.6, ease: EASE }}
      aria-hidden="true"
    >
      <div className="w-56 text-center">
        <p className="font-display text-lg tracking-tight"><span className="font-light">{profile.logo[0]}</span><b>{profile.logo[1]}</b></p>
        <div className="mt-4 h-px overflow-hidden bg-line">
          <motion.div className="h-full origin-left bg-gradient-to-r from-violet via-coral to-amber" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.85, ease: EASE }} />
        </div>
      </div>
    </motion.div>
  )
}
