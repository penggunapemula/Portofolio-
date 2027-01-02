// Pengalaman: garis bercahaya dengan titik berjalan dan tahun raksasa seperti odometer.
import Title from '../components/Title.jsx'
import { useRef, useState } from 'react'
import experiences from '../data/experiences.js'
import { useLang } from '../hooks/useLang.jsx'
import { useReduced } from '../hooks/useMedia.js'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap.js'

function Odometer({ value }) {
  return (
    <p aria-hidden="true" className="flex justify-center font-display text-[length:var(--giant)] leading-none font-extrabold tracking-[-0.05em]">
      {[...String(value)].map((digit, i) => (
        <span key={i} className="block h-[1em] overflow-hidden">
          <span className="block transition-transform duration-1000 ease-out-soft" style={{ transform: `translateY(-${digit}em)` }}>
            {Array.from({ length: 10 }, (_, n) => <span key={n} className="text-sunset block h-[1em]">{n}</span>)}
          </span>
        </span>
      ))}
    </p>
  )
}

export default function Journey() {
  const { t, lang } = useLang()
  const reduced = useReduced()
  const root = useRef(null)
  const [year, setYear] = useState(experiences[0].start)

  useGSAP(() => {
    const q = gsap.utils.selector(root)
    q('[data-item]').forEach((item, i) => {
      ScrollTrigger.create({ trigger: item, start: 'top 60%', onEnter: () => setYear(experiences[i].start), onLeaveBack: () => setYear(experiences[Math.max(0, i - 1)].start) })
      if (!reduced) gsap.from(item.firstElementChild, { xPercent: i % 2 ? 40 : -40, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: item, start: 'top 85%' } })
    })
    if (reduced) return
    const track = { trigger: q('[data-list]')[0], start: 'top 65%', end: 'bottom 60%', scrub: 0.6 }
    gsap.fromTo(q('[data-line]'), { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: track })
    gsap.fromTo(q('[data-dot]'), { top: '0%' }, { top: '100%', ease: 'none', scrollTrigger: { ...track } })
  }, { scope: root, dependencies: [reduced] })

  return (
    <section ref={root} id="experience" aria-labelledby="experience-title" className="section overflow-clip">
      <div className="wrap">
        <Title id="experience-title" className="mb-6 text-center" text={t.experience.title} />
        <Odometer value={year} />
        <div data-list className="relative mt-10">
          <div aria-hidden="true" className="absolute inset-y-0 left-2 w-px bg-line md:left-1/2">
            <div data-line className="h-full w-full origin-top bg-gradient-to-b from-violet via-coral to-amber shadow-[0_0_14px_2px_rgb(124_108_255/0.7)]" />
            <span data-dot className="absolute left-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber shadow-[0_0_20px_6px_rgb(255_181_71/0.6)]" style={{ top: '0%' }} />
          </div>
          <ol className="space-y-10 md:space-y-24">
            {experiences.map((x, i) => (
              <li key={x.id} data-item className={`pl-10 md:w-1/2 md:pl-0 ${i % 2 ? 'md:ml-auto md:pl-12' : 'md:pr-12 md:text-right'}`}>
                <div className="card p-6 md:p-8">
                  <h3 className="text-heading font-medium">{x.title}</h3>
                  <p className="mt-1 text-sm text-accent">{x.start} – {t.experience.now}</p>
                  <p className="mt-3 text-sm text-muted">{x.description[lang]}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
