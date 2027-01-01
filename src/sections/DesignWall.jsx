// Dinding desain: empat kolom screenshot miring 3D yang bergerak berlawanan arah tanpa putus.
import { useRef } from 'react'
import projects from '../data/projects.js'
import { useLang } from '../hooks/useLang.jsx'
import { useMedia, useReduced } from '../hooks/useMedia.js'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap.js'
import { Img } from '../components/ui.jsx'

const shots = (id) => projects.find((p) => p.id === id).images.map((image) => ({ ...image, id, title: projects.find((p) => p.id === id).title }))
const pool = [...shots('sivenpus'), ...shots('work-flow'), ...shots('camrent').slice(0, 4), ...shots('sistem-informasi-mahasiswa').slice(0, 2)]
const split = (n) => Array.from({ length: n }, (_, c) => pool.filter((_, i) => i % n === c).slice(0, 6))
const durations = [40, 55, 45, 60]

export default function DesignWall({ onOpen }) {
  const { t, lang } = useLang()
  const w = t.wall
  const reduced = useReduced()
  const mobile = useMedia('(max-width: 767px)')
  const root = useRef(null)
  const tweens = useRef([])
  const columns = split(mobile ? 2 : 4)

  useGSAP(() => {
    if (reduced) return
    const els = gsap.utils.toArray('[data-column]', root.current)
    tweens.current = els.map((el, i) => {
      const [from, to] = i % 2 ? [-50, 0] : [0, -50]
      return gsap.fromTo(el, { yPercent: from }, { yPercent: to, duration: durations[i], ease: 'none', repeat: -1, paused: true })
    })
    let boost = 1
    const apply = () => tweens.current.forEach((tw) => tw.timeScale(boost))
    const decay = () => { if (boost > 1.01) { boost += (1 - boost) * 0.05; apply() } }
    ScrollTrigger.create({
      trigger: root.current,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: ({ isActive }) => tweens.current.forEach((tw) => (isActive ? tw.play() : tw.pause())),
      onUpdate: (self) => { boost = Math.min(3, Math.max(boost, 1 + Math.abs(self.getVelocity()) / 900)); apply() },
    })
    gsap.ticker.add(decay)
    return () => gsap.ticker.remove(decay)
  }, { scope: root, dependencies: [reduced, mobile], revertOnUpdate: true })

  const hold = (i, on) => { const tw = tweens.current[i]; if (tw) gsap.to(tw, { timeScale: on ? 0 : 1, duration: 0.4 }) }

  return (
    <section ref={root} aria-labelledby="wall-title" className="section overflow-clip">
      <div className="wrap grid items-center gap-8 lg:grid-cols-[2fr_3fr]">
        <div className="relative z-10">
          <p aria-hidden="true" className="text-sunset w-fit font-display text-[clamp(3.5rem,8vw,8rem)] leading-[0.9] font-extrabold tracking-[-0.055em]">{w.label}</p>
          <h2 id="wall-title" className="mt-4 font-display text-2xl font-bold tracking-tight">{w.title}</h2>
          <p className="mt-2 max-w-[36ch] text-sm text-muted">{w.text}</p>
        </div>
        <div className="relative h-[70svh] min-h-[420px]" style={{ perspective: 1200 }}>
          <div className="absolute -inset-x-6 -inset-y-10 grid gap-3" style={{ gridTemplateColumns: `repeat(${columns.length}, 1fr)`, transform: 'rotateX(20deg) rotateZ(-14deg)', maskImage: 'linear-gradient(transparent, #000 18%, #000 82%, transparent)' }}>
            {columns.map((column, c) => (
              <div key={c} onPointerEnter={(e) => e.pointerType === 'mouse' && hold(c, true)} onPointerLeave={() => hold(c, false)} onFocus={() => hold(c, true)} onBlur={() => hold(c, false)}>
                <ul data-column>
                  {[...column, ...column].map((shot, i) => {
                    const copy = i >= column.length
                    return (
                      <li key={`${shot.src}-${i}`} className="pb-3" aria-hidden={copy || undefined}>
                        <button type="button" data-cursor="open" tabIndex={copy ? -1 : 0} onClick={() => onOpen(shot.id)} aria-label={`${w.open(shot.title)}: ${shot.alt[lang]}`} className="block w-full overflow-hidden rounded-xl border border-line transition duration-200 hover:scale-[1.08] hover:border-violet focus-visible:scale-[1.08]">
                          <Img src={shot.src} alt="" name={shot.title} sizes="220px" className="aspect-[16/10]" />
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
