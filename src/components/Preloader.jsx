import { useEffect, useState } from 'react'
import { animate, motion } from 'motion/react'
import profile from '../data/profile.js'
import { EASE } from './ui.jsx'

// Tampil sekali per sesi, bisa dilewati: angka 0–100 lalu tirai terbuka.
export default function Preloader({ onDone }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    const controls = animate(0, 100, { duration: 0.75, ease: 'easeInOut', onUpdate: (v) => setCount(Math.round(v)) })
    const timer = setTimeout(onDone, 800)
    const events = ['wheel', 'touchstart', 'keydown']
    events.forEach((e) => window.addEventListener(e, onDone, { passive: true, once: true }))
    return () => {
      controls.stop()
      clearTimeout(timer)
      events.forEach((e) => window.removeEventListener(e, onDone))
    }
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
        <p className="text-sunset mx-auto w-fit font-display text-7xl font-extrabold tracking-tighter tabular-nums">{count}</p>
        <p className="font-display text-lg tracking-tight"><span className="font-light">{profile.logo[0]}</span><b>{profile.logo[1]}</b></p>
        <div className="mt-4 h-px overflow-hidden bg-line">
          <motion.div className="h-full origin-left bg-gradient-to-r from-violet via-coral to-amber" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.85, ease: EASE }} />
        </div>
      </div>
    </motion.div>
  )
}
