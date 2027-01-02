// Judul section: huruf bangkit satu per satu dari posisi rebah (3D) saat masuk layar.
import { motion } from 'motion/react'
import { EASE } from './ui.jsx'

export default function Title({ text, className = '', ...props }) {
  const words = text.split(' ')
  let n = 0
  return (
    <motion.h2 {...props} className={`title ${className}`} initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.5 }} style={{ perspective: 600 }}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, w) => (
          <span key={`${word}-${w}`}>
            <span className="inline-block whitespace-nowrap">
              {[...word].map((letter, i) => (
                <motion.span
                  key={i}
                  custom={n++}
                  className="inline-block origin-bottom"
                  variants={{ hidden: { opacity: 0, y: '0.5em', rotateX: -90 }, shown: (d) => ({ opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.8, ease: EASE, delay: d * 0.025 } }) }}
                >
                  {letter}
                </motion.span>
              ))}
            </span>
            {w < words.length - 1 && ' '}
          </span>
        ))}
      </span>
    </motion.h2>
  )
}
