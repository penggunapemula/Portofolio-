import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useScroll } from 'motion/react'
import { ArrowUp } from 'lucide-react'
import profile from '../data/profile.js'
import projects from '../data/projects.js'
import { backendLevel, frontend } from '../data/skills.js'
import { useLang } from '../hooks/useLang.jsx'
import { scrollToId } from '../hooks/scroll.js'
import { BrandIcon, EASE } from '../components/ui.jsx'

function Clock() {
  const format = () => new Intl.DateTimeFormat('en-GB', { timeZone: profile.timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date())
  const ref = useRef(null)
  const visible = useInView(ref)
  const [time, setTime] = useState(format)
  useEffect(() => {
    if (!visible) return
    setTime(format())
    const timer = setInterval(() => setTime(format()), 1000)
    return () => clearInterval(timer)
  }, [visible])
  return <time ref={ref} className="tabular-nums">{time} WITA</time>
}

const link = 'inline-flex min-h-11 items-center gap-2 text-left text-[0.8125rem] text-muted hover:text-ink md:min-h-8'

export default function Footer({ onOpen }) {
  const { t } = useLang()
  const f = t.footer
  const { scrollYProgress } = useScroll()
  const mark = profile.logo[0]

  return (
    <footer className="relative overflow-hidden pb-24 lg:pb-0">
      <div className="wrap grid grid-cols-2 gap-8 pt-10 md:grid-cols-4">
        <div>
          <h2 className="mb-2 text-sm font-medium">{f.menu}</h2>
          <ul>{Object.entries(t.nav).map(([id, label]) => <li key={id}><button type="button" className={link} onClick={() => scrollToId(id)}>{label}</button></li>)}</ul>
        </div>
        <div>
          <h2 className="mb-2 text-sm font-medium">{f.skills}</h2>
          <ul className="space-y-2 pt-1">{[...frontend, backendLevel].map((s) => <li key={s.name} className="text-[0.8125rem] text-muted">{s.name}</li>)}</ul>
        </div>
        <div>
          <h2 className="mb-2 text-sm font-medium">{f.projects}</h2>
          <ul>{projects.map((p) => <li key={p.id}><button type="button" className={link} onClick={() => onOpen(p.id)}>{p.title}</button></li>)}</ul>
        </div>
        <div className="min-w-0">
          <h2 className="mb-2 text-sm font-medium">{f.contact}</h2>
          <ul>
            <li><a className={`${link} break-all`} href={`mailto:${profile.email}`}>{profile.email}</a></li>
            {profile.socials.map((s) => (
              <li key={s.id}><a className={link} href={s.url} target="_blank" rel="noopener noreferrer"><BrandIcon id={s.id} size={15} /> {s.label}</a></li>
            ))}
          </ul>
          <p className="mt-3 text-[0.8125rem] text-muted">{f.time}<br /><Clock /></p>
        </div>
      </div>

      <div className="wrap mt-10 flex items-center justify-between gap-4 border-t border-line py-4">
        <p className="text-xs text-muted">© {new Date().getFullYear()} {profile.name}. {f.rights}</p>
        <button type="button" onClick={() => scrollToId('home')} aria-label={f.top} className="glass grid size-12 shrink-0 place-items-center rounded-full">
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
            <motion.circle cx="24" cy="24" r="22.5" fill="none" stroke="currentColor" strokeWidth="2" style={{ pathLength: scrollYProgress }} />
          </svg>
          <ArrowUp size={16} aria-hidden="true" />
        </button>
      </div>

      {/* Nama raksasa naik per huruf */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none -mb-[2vw] flex justify-center overflow-hidden pt-6 font-display text-[19vw] leading-[0.9] font-extrabold tracking-[-0.055em] select-none"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.3 }}
        transition={{ staggerChildren: 0.06 }}
      >
        {[...mark].map((letter, i) => (
          <motion.span key={i} className="footer-letter bg-gradient-to-b from-violet/60 to-coral/10 bg-clip-text text-transparent" style={{ animationDelay: `${i * 0.18}s` }} variants={{ hidden: { y: '100%' }, shown: { y: '0%' } }} transition={{ duration: 0.8, ease: EASE }}>{letter}</motion.span>
        ))}
      </motion.div>
    </footer>
  )
}
