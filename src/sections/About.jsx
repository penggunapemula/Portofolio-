import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useScroll, useTransform } from 'motion/react'
import { ChevronDown, Search, SlidersHorizontal } from 'lucide-react'
import { categories } from '../data/projects.js'
import { techCounts } from '../data/skills.js'
import { useLang } from '../hooks/useLang.jsx'
import { useMedia, useReduced } from '../hooks/useMedia.js'
import { scrollToId } from '../hooks/scroll.js'
import { Magnetic, Reveal } from '../components/ui.jsx'
import Bento from '../components/Bento.jsx'

function Word({ progress, range, children }) {
  const opacity = useTransform(progress, range, [0.5, 1])
  return <motion.span style={{ opacity }}>{children}</motion.span>
}

// Kata judul menghitam satu per satu mengikuti scroll.
function ScrollTitle({ text }) {
  const ref = useRef(null)
  const reduced = useReduced()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.92', 'start 0.45'] })
  const words = text.split(' ')
  return (
    <h2 ref={ref} id="about-title" className="max-w-[16ch] text-title font-normal tracking-tight">
      {words.map((w, i) => (
        <span key={`${w}${i}`}>
          {reduced ? w : <Word progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{w}</Word>}{' '}
        </span>
      ))}
    </h2>
  )
}

// Placeholder yang "mengetik" contoh kata kunci.
function useTyping(examples, active) {
  const [text, setText] = useState(examples[0])
  useEffect(() => {
    if (!active) { setText(examples[0]); return }
    let word = 0
    let length = 0
    let step = 1
    let timer
    const tick = () => {
      length += step
      setText(examples[word].slice(0, length))
      let wait = step > 0 ? 110 : 60
      if (length === examples[word].length) { step = -1; wait = 1400 }
      else if (length === 0) { step = 1; word = (word + 1) % examples.length }
      timer = setTimeout(tick, wait)
    }
    tick()
    return () => clearTimeout(timer)
  }, [examples, active])
  return text
}

function Select({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium">{label}</span>
      <span className="relative block">
        <select className="field appearance-none pr-9" value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
        </select>
        <ChevronDown size={15} aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted" />
      </span>
    </label>
  )
}

export default function About({ filters, setFilters, count, onOpen }) {
  const { t, lang } = useLang()
  const f = t.finder
  const reduced = useReduced()
  const mobile = useMedia('(max-width: 767px)')
  const [expanded, setExpanded] = useState(false)
  const card = useRef(null)
  const visible = useInView(card)
  const placeholder = useTyping(f.examples, visible && !reduced && !filters.keyword)
  const set = (key) => (value) => setFilters((s) => ({ ...s, [key]: value }))
  const submit = (e) => { e.preventDefault(); scrollToId('project-grid') }

  return (
    <section id="about" aria-labelledby="about-title" className="section pt-[calc(var(--space-section)*0.6)]">
      <div className="wrap">
        <div className="mb-10 md:mb-14"><ScrollTitle text={t.about.title} /></div>
        <Bento onOpen={onOpen} />

        <Reveal>
          <form ref={card} onSubmit={submit} className="card rounded-panel p-5 md:p-8" aria-label={f.title}>
            <div className="mb-5 flex items-center justify-between gap-3">
              <h3 className="text-heading font-medium">{f.title}</h3>
              {mobile && (
                <button type="button" className="round" aria-expanded={expanded} aria-controls="finder-fields" aria-label={f.toggle} onClick={() => setExpanded((v) => !v)}>
                  <SlidersHorizontal size={17} aria-hidden="true" />
                </button>
              )}
            </div>
            <div id="finder-fields" className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-4 ${mobile && !expanded ? 'hidden' : ''}`}>
              <Select label={f.category} value={filters.category} onChange={set('category')} options={categories.map((c) => [c.id, c.id === 'all' ? f.allCategories : c.label[lang]])} />
              <Select label={f.tech} value={filters.tech} onChange={set('tech')} options={[['all', f.allTech], ...techCounts().map((x) => x.name).sort().map((n) => [n, n])]} />
              <Select label={f.sort} value={filters.sort} onChange={set('sort')} options={Object.entries(f.sorts)} />
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium">{f.keyword}</span>
                <input className="field" type="search" value={filters.keyword} placeholder={placeholder} onChange={(e) => set('keyword')(e.target.value)} />
              </label>
            </div>
            <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={filters.category === c.id}
                    onClick={() => set('category')(c.id)}
                    className={`min-h-11 rounded-full px-4 text-xs transition-colors ${filters.category === c.id ? 'bg-gradient-to-r from-violet to-plum text-white' : 'text-muted hover:bg-white/70 hover:text-ink'}`}
                  >
                    {c.label[lang]}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between gap-4">
                <p role="status" className="text-xs text-muted">{f.count(count)}</p>
                <Magnetic>
                  <button type="submit" className="btn"><Search size={15} aria-hidden="true" /> {f.submit}</button>
                </Magnetic>
              </div>
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  )
}
