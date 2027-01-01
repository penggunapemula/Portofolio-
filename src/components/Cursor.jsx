import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'
import { useLang } from '../hooks/useLang.jsx'
import { useFinePointer, useReduced } from '../hooks/useMedia.js'

// Lingkaran "Lihat" yang mengikuti kursor di atas kartu project.
export default function Cursor({ hidden }) {
  const { t } = useLang()
  const enabled = useFinePointer() && !useReduced()
  const [show, setShow] = useState(false)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 500, damping: 40 })
  const sy = useSpring(y, { stiffness: 500, damping: 40 })

  useEffect(() => {
    if (!enabled) return
    const move = (e) => {
      x.set(e.clientX + 14)
      y.set(e.clientY + 14)
      setShow(Boolean(e.target.closest?.('[data-cursor="view"]')))
    }
    const hide = () => setShow(false)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('scroll', hide, { passive: true })
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', hide)
    }
  }, [enabled, x, y])

  if (!enabled) return null
  return (
    <motion.div aria-hidden="true" style={{ x: sx, y: sy }} className="pointer-events-none fixed top-0 left-0 z-50">
      <motion.span
        animate={{ scale: show && !hidden ? 1 : 0, opacity: show && !hidden ? 1 : 0 }}
        className="grid size-16 place-items-center rounded-full bg-violet text-xs font-medium text-white"
      >
        {t.projects.view}
      </motion.span>
    </motion.div>
  )
}
