// Titik 8 px + cincin 32 px yang tertinggal halus; membesar berlabel di elemen tertentu. Hanya mouse.
import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'
import { useLang } from '../hooks/useLang.jsx'
import { useFinePointer, useReduced } from '../hooks/useMedia.js'

const labels = { id: { view: 'Lihat', drag: 'Geser', open: 'Buka' }, en: { view: 'View', drag: 'Drag', open: 'Open' } }

export default function Cursor({ hidden }) {
  const { lang } = useLang()
  const enabled = useFinePointer() && !useReduced()
  const [kind, setKind] = useState(null)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 350, damping: 32 })
  const sy = useSpring(y, { stiffness: 350, damping: 32 })

  useEffect(() => {
    if (!enabled) return
    const move = (e) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setKind(e.target.closest?.('[data-cursor]')?.dataset.cursor ?? null)
    }
    const clear = () => setKind(null)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('scroll', clear, { passive: true })
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', clear)
    }
  }, [enabled, x, y])

  if (!enabled || hidden) return null
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70]">
      <motion.span style={{ x, y }} className="absolute -top-1 -left-1 size-2 rounded-full bg-violet" />
      <motion.span style={{ x: sx, y: sy }} className="absolute top-0 left-0">
        <motion.span
          animate={{ width: kind ? 64 : 32, height: kind ? 64 : 32, backgroundColor: kind ? 'rgb(91 70 224 / 1)' : 'rgb(91 70 224 / 0)' }}
          className="grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-violet/60 text-xs font-medium text-white"
        >
          {kind && labels[lang][kind]}
        </motion.span>
      </motion.span>
    </div>
  )
}
