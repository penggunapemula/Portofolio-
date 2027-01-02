import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useMotionValue, useSpring, useTransform, useScroll, useVelocity } from 'motion/react'
import { categories } from '../data/projects.js'
import { techCounts } from '../data/skills.js'
import { useLang } from '../hooks/useLang.jsx'
import { useFinePointer, useMedia, useReduced } from '../hooks/useMedia.js'
import { ChevronDown, Search, SlidersHorizontal } from 'lucide-react'
import { scrollToId } from '../hooks/scroll.js'
import { gsap, useGSAP } from '../lib/gsap.js'
import { EASE, SPRING, Img } from '../components/ui.jsx'
import Title from '../components/Title.jsx'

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

function Finder({ filters, setFilters, count }) {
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
    <form ref={card} onSubmit={submit} className="card mb-8 rounded-panel p-5 md:p-7" aria-label={f.title}>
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
            <button key={c.id} type="button" aria-pressed={filters.category === c.id} onClick={() => set('category')(c.id)}
              className={`min-h-11 rounded-full px-4 text-xs transition-colors ${filters.category === c.id ? 'bg-gradient-to-r from-[#5b46e0] to-[#a83f8f] text-white' : 'text-muted hover:text-ink'}`}>
              {c.label[lang]}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between gap-4">
          <p role="status" className="text-xs text-muted">{f.count(count)}</p>
          <button type="submit" className="btn"><Search size={15} aria-hidden="true" /> {f.submit}</button>
        </div>
      </div>
    </form>
  )
}

const tone = { webapp: 'bg-violet/20', ai: 'bg-amber/25', uiux: 'bg-coral/20' }

function Card({ project, wide, half, index, onOpen, preload }) {
  const { t, lang } = useLang()
  const fine = useFinePointer()
  const reduced = useReduced()
  const tiltOn = fine && !reduced
  const [hover, setHover] = useState(false)
  const [shot, setShot] = useState(0)

  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const max = wide ? 2 : 4
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), SPRING)
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), SPRING)
  const glare = useTransform(() => `radial-gradient(420px circle at ${px.get() * 100}% ${py.get() * 100}%, rgb(255 255 255 / .38), transparent 60%)`)

  const mask = useRef(null)
  useGSAP(() => {
    if (reduced) return
    const from = ['inset(0 100% 0 0)', 'inset(100% 0 0 0)', 'inset(0 0 0 100%)', 'inset(0 0 100% 0)'][index % 4]
    gsap.fromTo(mask.current, { clipPath: from }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'expo.out', clearProps: 'clipPath', scrollTrigger: { trigger: mask.current, start: 'top 90%', once: true } })
  }, { dependencies: [reduced] })

  useEffect(() => {
    if (!hover || project.images.length < 2 || reduced) { setShot(0); return }
    const timer = setInterval(() => setShot((s) => (s + 1) % project.images.length), 1300)
    return () => clearInterval(timer)
  }, [hover, project, reduced])

  const move = (e) => {
    if (!tiltOn) return
    const r = e.currentTarget.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width)
    py.set((e.clientY - r.top) / r.height)
  }
  const leave = () => { setHover(false); px.set(0.5); py.set(0.5) }

  return (
    <motion.article
      layout
      className={wide ? 'md:col-span-2 lg:col-span-4' : half ? 'lg:col-span-3' : 'lg:col-span-2'}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.6, ease: EASE }}
      style={{ perspective: 1200 }}
    >
      <div ref={mask} className="h-full">
      <motion.div
        data-cursor="view"
        onPointerEnter={(e) => { preload(); if (e.pointerType === 'mouse') setHover(true) }}
        onPointerMove={move}
        onPointerLeave={leave}
        style={tiltOn ? { rotateX, rotateY } : undefined}
        whileHover={tiltOn ? { y: -6 } : undefined}
        className={`card group relative h-full p-3 ${wide ? 'lg:grid lg:grid-cols-[1.6fr_1fr] lg:gap-5' : ''}`}
      >
        <motion.div layoutId={`shot-${project.id}`} style={{ borderRadius: 14 }} className="aspect-[16/10] overflow-hidden">
          <Img
            src={project.images[shot].src}
            alt={project.images[shot].alt[lang]}
            name={project.title}
            sizes={wide ? '(min-width: 1024px) 800px, 100vw' : undefined}
            className="h-full w-full"
            imgClass="object-cover object-top transition-[opacity,object-position] duration-[2500ms] group-hover:object-bottom"
          />
        </motion.div>
        <div className={wide ? 'flex flex-col justify-center px-2 pt-4 pb-2 lg:p-4' : 'px-2 pt-4 pb-2'}>
          <div className={wide ? '' : 'flex items-start justify-between gap-3'}>
            <h3 className={wide ? 'text-[clamp(1.4rem,2.2vw,2rem)] font-medium' : 'text-base font-medium'}>
              <button type="button" id={`card-${project.id}`} onClick={() => onOpen(project.id)} onFocus={preload} className="text-left after:absolute after:inset-0 after:rounded-card" aria-label={t.projects.detail(project.title)}>
                {project.title}
              </button>
            </h3>
            <p className={`rounded-full px-3 py-1 text-[0.6875rem] font-medium ${tone[project.category]} ${wide ? 'mt-3 w-fit' : 'shrink-0'}`}>{project.category === 'ai' ? 'AI / ML' : project.category === 'uiux' ? 'UI/UX' : 'Web App'}</p>
          </div>
          <p className={`mt-2 text-[0.8125rem] text-muted ${wide ? 'lg:text-sm' : 'clamp-2'}`}>{project.summary[lang]}</p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {project.tech.slice(0, 4).map((tag) => (
              <li key={tag} className="rounded-full border border-line px-2.5 py-0.5 text-[0.6875rem] text-muted">{tag}</li>
            ))}
          </ul>
        </div>
        {tiltOn && <motion.div aria-hidden="true" style={{ background: glare }} className="pointer-events-none absolute inset-0 rounded-card opacity-0 transition-opacity group-hover:opacity-100" />}
      </motion.div>
      </div>
    </motion.article>
  )
}

export default function Projects({ results, filters, setFilters, onOpen, onReset, preload }) {
  const { t } = useLang()
  const reduced = useReduced()
  const { scrollY } = useScroll()
  const skew = useSpring(useTransform(useVelocity(scrollY), [-2500, 2500], [3, -3]), { stiffness: 250, damping: 40 })
  return (
    <section aria-labelledby="projects-title" className="section">
      <div className="wrap">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <Title id="projects-title" text={t.projects.title} />
          <p className="max-w-[34ch] text-sm text-muted">{t.projects.text}</p>
        </div>
        <Finder filters={filters} setFilters={setFilters} count={results.length} />
        <motion.div id="project-grid" style={reduced ? undefined : { skewY: skew }} className="grid gap-5 md:grid-cols-2 lg:grid-cols-6">
          <AnimatePresence mode="popLayout">
            {results.map((p, i) => <Card key={p.id} index={i} project={p} wide={p.featured} half={results.length === 7 && i >= 5} onOpen={onOpen} preload={preload} />)}
          </AnimatePresence>
        </motion.div>
        {!results.length && (
          <div className="card grid place-items-center gap-4 p-10 text-center">
            <p className="text-muted">{t.empty}</p>
            <button type="button" className="btn" onClick={onReset}>{t.reset}</button>
          </div>
        )}
      </div>
    </section>
  )
}
