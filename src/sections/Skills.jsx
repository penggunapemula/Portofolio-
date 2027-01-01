import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { groupIds, stack } from '../data/stack.js'
import { workflow, workflowEn } from '../data/skills.js'
import { useLang } from '../hooks/useLang.jsx'
import { useFinePointer, useReduced } from '../hooks/useMedia.js'
import { gsap, useGSAP } from '../lib/gsap.js'
import { SPRING } from '../components/ui.jsx'

// Warna merek yang terlalu gelap/terang diganti warna teks agar tetap terbaca.
const tint = (hex) => {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const lum = 0.299 * r + 0.587 * g + 0.114 * b
  return lum < 70 || lum > 215 ? 'var(--color-ink)' : `#${hex}`
}

function SkillCard({ skill, onPick }) {
  const { t } = useLang()
  const s = t.skills
  const tilt = useFinePointer() && !useReduced()
  const used = skill.projects.length ? `${s.usedIn} ${skill.projects.join(', ')}` : s.none
  const move = (e) => {
    if (!tilt) return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.transform = `perspective(700px) rotateX(${(0.5 - (e.clientY - r.top) / r.height) * 14}deg) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 14}deg)`
  }
  return (
    <button
      type="button"
      onClick={() => skill.count && onPick([skill.name])}
      onPointerMove={move}
      onPointerLeave={(e) => { e.currentTarget.style.transform = '' }}
      aria-label={`${skill.name}. ${skill.level ? `${s.level} ${skill.level}/5. ` : ''}${used}`}
      className="card group relative flex h-[170px] w-full flex-col items-center justify-center gap-3 p-3 text-center transition-transform duration-200"
    >
      <span className="grid size-14 place-items-center transition-transform duration-200 group-hover:-translate-y-3 group-focus-visible:-translate-y-3">
        {skill.icon
          ? <svg viewBox="0 0 24 24" className="size-11" fill="currentColor" style={{ color: tint(skill.icon.hex) }} aria-hidden="true"><path d={skill.icon.path} /></svg>
          : <span className="text-sunset font-display text-2xl font-bold">{skill.name.replace(/[^A-Z/]/g, '').slice(0, 3) || skill.name.slice(0, 3)}</span>}
      </span>
      <span className="text-sm font-medium">{skill.name}</span>
      <span aria-hidden="true" className="absolute inset-x-2 bottom-7 line-clamp-2 text-[0.625rem] leading-tight text-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{used}</span>
      <span aria-hidden="true" className="absolute inset-x-5 bottom-4 h-1 overflow-hidden rounded-full bg-line">
        <span className="block h-full rounded-full bg-gradient-to-r from-violet via-coral to-amber" style={{ width: `${(skill.level ? skill.level / 5 : skill.ratio) * 100}%` }} />
      </span>
    </button>
  )
}

export default function Skills({ onPick }) {
  const { t, lang } = useLang()
  const s = t.skills
  const reduced = useReduced()
  const root = useRef(null)
  const [group, setGroup] = useState('all')
  const list = stack.filter((x) => group === 'all' || x.groups.includes(group))

  useGSAP(() => {
    if (reduced) return
    const q = gsap.utils.selector(root)
    gsap.fromTo(q('[data-title]'), { scale: 0.5, opacity: 0, filter: 'blur(14px)' }, {
      scale: 1, opacity: 1, filter: 'blur(0px)', ease: 'none',
      scrollTrigger: { trigger: q('[data-title]')[0], start: 'top bottom', end: 'top 65%', scrub: 0.6 },
    })
    gsap.from(q('[data-fly]'), {
      z: -600, rotateX: 35, opacity: 0, transformPerspective: 900, duration: 0.9, ease: 'expo.out',
      stagger: { each: 0.05, from: 'center' }, clearProps: 'transform,opacity',
      scrollTrigger: { trigger: q('[data-grid]')[0], start: 'top 82%', once: true },
    })
  }, { scope: root, dependencies: [reduced] })

  const steps = lang === 'id' ? workflow : workflowEn
  return (
    <section ref={root} id="skills" aria-labelledby="skills-title" className="section overflow-clip">
      <div className="wrap text-center">
        <h2 data-title id="skills-title" className="title">{s.title}</h2>
        <p className="mx-auto mt-4 max-w-[52ch] text-sm text-muted">{s.text}</p>
        <div role="group" aria-label={s.filter} className="mt-8 flex flex-wrap justify-center gap-1">
          {['all', ...groupIds].map((id) => (
            <button key={id} type="button" aria-pressed={group === id} onClick={() => setGroup(id)} className={`relative min-h-11 rounded-full px-4 text-xs ${group === id ? 'text-white' : 'text-muted hover:text-ink'}`}>
              {group === id && <motion.span layoutId="skill-pill" transition={SPRING} className="absolute inset-0 rounded-full bg-gradient-to-r from-[#5b46e0] to-[#a83f8f]" />}
              <span className="relative">{id === 'all' ? s.all : s.cats[id]}</span>
            </button>
          ))}
        </div>
        <ul data-grid className="mt-8 flex flex-wrap justify-center gap-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((skill) => (
              <motion.li key={skill.name} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={SPRING} className="w-[calc(50%-0.375rem)] sm:w-[180px]">
                <div data-fly><SkillCard skill={skill} onPick={onPick} /></div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <h3 className="sr-only">{s.flow}</h3>
        <ol className="mt-12 flex flex-wrap items-center justify-center gap-2 text-sm">
          {steps.map((step, i) => (
            <li key={step} className="flex items-center gap-2">
              <span className="glass rounded-full px-4 py-2">{step}</span>
              {i < steps.length - 1 && <span aria-hidden="true" className="text-muted">→</span>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
