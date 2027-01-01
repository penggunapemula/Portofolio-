import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'motion/react'
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react'
import certificates from '../data/certificates.js'
import { useLang } from '../hooks/useLang.jsx'
import { useMedia, useReduced } from '../hooks/useMedia.js'
import { SPRING, Img, Reveal } from '../components/ui.jsx'

const total = certificates.length

export default function Certificates({ onView, paused }) {
  const { t } = useLang()
  const c = t.certs
  const reduced = useReduced()
  const mobile = useMedia('(max-width: 767px)')
  const [active, setActive] = useState(0)
  const [hold, setHold] = useState(false)
  const stage = useRef(null)
  const visible = useInView(stage, { amount: 0.4 })
  const dragged = useRef(false)
  const running = visible && !hold && !paused && !reduced
  const go = (d) => setActive((i) => (i + d + total) % total)

  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => go(1), 3000)
    return () => clearTimeout(timer)
  }, [running, active])

  // Posisi relatif terhadap kartu aktif (-2..2).
  const offset = (i) => ((i - active + total + Math.floor(total / 2)) % total) - Math.floor(total / 2)
  const spread = mobile ? 210 : 330

  return (
    <section id="certificates" aria-labelledby="certificates-title" className="section overflow-hidden">
      <div
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHold(true)}
        onPointerLeave={() => setHold(false)}
        onFocus={(e) => e.target.matches(':focus-visible') && setHold(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHold(false)}
      >
        <Reveal className="wrap mb-8 flex items-center justify-between gap-4">
          <h2 id="certificates-title" className="text-title font-normal tracking-tight">{c.title}</h2>
          <div className="flex gap-2">
            <button type="button" className="round" onClick={() => go(-1)} aria-label={c.prev}><ChevronLeft size={18} aria-hidden="true" /></button>
            <button type="button" className="round" onClick={() => go(1)} aria-label={c.next}><ChevronRight size={18} aria-hidden="true" /></button>
          </div>
        </Reveal>

        <motion.div
          ref={stage}
          className="relative h-[360px] cursor-grab touch-pan-y active:cursor-grabbing md:h-[420px]"
          style={{ perspective: 1400 }}
          onPanStart={() => (dragged.current = true)}
          onPanEnd={(_, info) => {
            if (Math.abs(info.offset.x) > 40) go(info.offset.x < 0 ? 1 : -1)
            setTimeout(() => (dragged.current = false), 0)
          }}
        >
          {certificates.map((cert, i) => {
            const o = offset(i)
            const isActive = o === 0
            const far = Math.abs(o) > 1
            return (
              <motion.figure
                key={cert.id}
                className="card absolute top-1/2 left-1/2 m-0 flex h-[330px] w-[min(300px,80vw)] flex-col p-3 md:h-[390px] md:w-[440px]"
                initial={false}
                animate={{ x: `calc(-50% + ${o * spread}px)`, y: '-50%', scale: isActive ? 1 : far ? 0.56 : 0.72, rotateY: o === 0 ? 0 : o > 0 ? -12 : 12, opacity: far ? (mobile ? 0 : 0.45) : 1 }}
                transition={reduced ? { duration: 0 } : SPRING}
                style={{ zIndex: 10 - Math.abs(o) }}
                onClick={() => !dragged.current && !isActive && setActive(i)}
                aria-hidden={!isActive}
              >
                <Img src={cert.src} alt={cert.name} name={cert.name} sizes="440px" className="min-h-0 flex-1 rounded-[14px]" imgClass="object-contain p-1" />
                <figcaption className="flex items-end justify-between gap-3 px-1 pt-3">
                  <span className="min-w-0">
                    <span className="clamp-2 text-sm leading-snug font-medium md:text-base">{cert.name}</span>
                    <span className="block text-xs text-muted">{cert.issuer}, {cert.year}</span>
                  </span>
                  <button type="button" className="btn shrink-0 px-4!" tabIndex={isActive ? 0 : -1} onClick={() => !dragged.current && onView(i)} aria-label={`${c.view} ${cert.name}`}>
                    <Maximize2 size={13} aria-hidden="true" /> {c.view}
                  </button>
                </figcaption>
              </motion.figure>
            )
          })}
        </motion.div>

        <div className="mx-auto mt-6 flex w-[min(320px,80vw)] gap-2">
          {certificates.map((cert, i) => (
            <button key={cert.id} type="button" className="flex h-11 flex-1 items-center" onClick={() => setActive(i)} aria-label={cert.name} aria-current={i === active || undefined}>
              <span className="block h-[3px] w-full overflow-hidden rounded-full bg-line">
                {i === active && (
                  <motion.span
                    key={`${active}-${running}`}
                    className="block h-full origin-left bg-ink"
                    initial={{ scaleX: running ? 0 : 1 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: running ? 3 : 0, ease: 'linear' }}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
        <p className="sr-only" aria-live={running ? 'off' : 'polite'}>{certificates[active].name}</p>
      </div>
    </section>
  )
}
