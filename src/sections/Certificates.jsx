// Sertifikat sebagai tumpukan sticky: panel berikutnya menimpa, yang lama mengecil dan meredup.
import Title from '../components/Title.jsx'
import { useRef } from 'react'
import { Maximize2 } from 'lucide-react'
import certificates from '../data/certificates.js'
import { useLang } from '../hooks/useLang.jsx'
import { useFinePointer, usePinned, useReduced } from '../hooks/useMedia.js'
import { gsap, useGSAP } from '../lib/gsap.js'
import { Img } from '../components/ui.jsx'

export function RolePill({ role }) {
  const { t, lang } = useLang()
  return (
    <span className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-violet/15 px-3 py-1 text-xs font-medium">
      <span aria-hidden="true" className="size-2 rounded-full bg-gradient-to-br from-violet via-coral to-amber" />
      {t.certs.role}: {role[lang]}
    </span>
  )
}

function Holo({ cert, onView }) {
  const { t } = useLang()
  const fine = useFinePointer() && !useReduced()
  const el = useRef(null)
  const move = (e) => {
    if (!fine) return
    const r = el.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.current.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 10}deg)`
    el.current.style.setProperty('--hx', `${x * 100}%`)
    el.current.style.setProperty('--hy', `${y * 100}%`)
  }
  return (
    <button ref={el} type="button" data-cursor="view" onClick={onView} onPointerMove={move} onPointerLeave={() => { el.current.style.transform = '' }} aria-label={`${t.certs.view} ${cert.name}`} className="relative block h-full min-h-0 w-full transition-transform duration-200">
      <Img src={cert.src} alt={cert.name} name={cert.name} sizes="(min-width: 1024px) 700px, 100vw" className="h-full w-full rounded-2xl" imgClass="object-contain" />
      <span aria-hidden="true" className="holo pointer-events-none absolute inset-0 rounded-2xl" />
    </button>
  )
}

export default function Certificates({ onView }) {
  const { t, lang } = useLang()
  const c = t.certs
  const pinned = usePinned()
  const root = useRef(null)

  useGSAP(() => {
    if (!pinned) return
    const panels = gsap.utils.toArray('[data-panel]', root.current)
    panels.slice(0, -1).forEach((panel, i) => {
      const scrollTrigger = { trigger: panels[i + 1], start: 'top bottom', end: 'top 14%', scrub: 0.6 }
      gsap.to(panel.firstElementChild, { scale: 0.92, ease: 'none', scrollTrigger })
      gsap.to(panel.querySelector('[data-dim]'), { opacity: 0.6, ease: 'none', scrollTrigger: { ...scrollTrigger } })
    })
  }, { scope: root, dependencies: [pinned], revertOnUpdate: true })

  return (
    <section ref={root} id="certificates" aria-labelledby="certificates-title" className="section">
      <div className="wrap">
        <Title id="certificates-title" className="mb-10" text={c.title} />
        <ul className={pinned ? '' : 'space-y-6'}>
          {certificates.map((cert, i) => (
            <li key={cert.id} data-panel className={pinned ? 'sticky mb-[10svh] h-[76svh]' : ''} style={pinned ? { top: `calc(12svh + ${i * 8}px)` } : undefined}>
              <article className={`solid relative grid origin-top gap-6 overflow-hidden rounded-panel border border-line p-4 shadow-2xl md:p-7 ${pinned ? 'h-full grid-cols-[3fr_2fr] grid-rows-1' : ''}`}>
                <div className={pinned ? 'min-h-0' : 'aspect-[3/2]'}><Holo cert={cert} onView={() => onView(i)} /></div>
                <div className="flex flex-col justify-center gap-3">
                  <p aria-hidden="true" className="text-xs text-muted">{i + 1} / {certificates.length}</p>
                  <h3 className="font-display text-[clamp(1.25rem,2.4vw,2.25rem)] font-bold tracking-tight">{cert.name}</h3>
                  {cert.event && cert.event !== cert.name && !cert.name.includes('LOGIK') && <p className="text-sm">{cert.event}</p>}
                  <p className="text-sm text-muted">{cert.issuer}<br />{cert.date[lang]}</p>
                  <RolePill role={cert.role} />
                  <button type="button" className="btn mt-2 w-fit" onClick={() => onView(i)} aria-label={`${c.view} ${cert.name}`}><Maximize2 size={14} aria-hidden="true" /> {c.view}</button>
                </div>
                <span data-dim aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black opacity-0" />
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
