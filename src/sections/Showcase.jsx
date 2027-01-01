// Sorotan project: satu project per layar (sticky), atau kartu geser di layar kecil.
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'motion/react'
import { ArrowDown, ArrowRight } from 'lucide-react'
import projects, { categoryName } from '../data/projects.js'
import { useLang } from '../hooks/useLang.jsx'
import { usePinned } from '../hooks/useMedia.js'
import { scrollToId, scrollToY } from '../hooks/scroll.js'
import { ScrollTrigger, useGSAP } from '../lib/gsap.js'
import { EASE, Img } from '../components/ui.jsx'

const picks = ['sistem-informasi-mahasiswa', 'sivenpus', 'parcelku', 'camrent', 'sakit-learn'].map((id) => projects.find((p) => p.id === id))
const glow = ['#7c6cff', '#ff6b5e', '#ffb547', '#2fb8a8', '#d65bd0']

function Mockup({ project, sizes }) {
  const { lang } = useLang()
  const box = useRef(null)
  const visible = useInView(box)
  const [shot, setShot] = useState(0)
  const pinned = usePinned()
  useEffect(() => {
    if (!pinned || !visible || project.images.length < 2) return
    const timer = setInterval(() => setShot((s) => (s + 1) % project.images.length), 2500)
    return () => clearInterval(timer)
  }, [project, pinned, visible])
  const image = project.images[shot]
  return (
    <div ref={box} className="solid overflow-hidden rounded-[20px] border border-line shadow-2xl">
      <div aria-hidden="true" className="flex items-center gap-1.5 border-b border-line px-4 py-2.5">
        {['bg-coral', 'bg-amber', 'bg-violet'].map((c) => <span key={c} className={`size-2.5 rounded-full ${c}`} />)}
        <span className="ml-3 truncate text-[0.6875rem] text-muted">{project.id}</span>
      </div>
      <Img src={image.src} alt={image.alt[lang]} name={project.title} sizes={sizes} className="aspect-[16/10]" />
    </div>
  )
}

function Info({ project, onOpen, animated }) {
  const { t, lang } = useLang()
  return (
    <>
      <p className="text-xs text-accent">{categoryName[project.category]}</p>
      <h3 aria-label={project.title} className="mt-2 font-display text-[clamp(1.6rem,3vw,3rem)] leading-[1.05] font-bold tracking-[-0.04em]">
        <span aria-hidden="true">
          {animated
            ? project.title.split(' ').map((word, w) => (
              <span key={w} className="mr-[0.25em] inline-block whitespace-nowrap">
                {[...word].map((letter, i) => (
                  <motion.span key={i} className="inline-block" initial={{ opacity: 0, y: '0.5em' }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay: 0.15 + (w * 4 + i) * 0.025 }}>{letter}</motion.span>
                ))}
              </span>
            ))
            : project.title}
        </span>
      </h3>
      <p className="mt-3 text-sm text-muted">{project.summary[lang]}</p>
      <ul className="mt-4 flex flex-wrap gap-1.5">
        {project.tech.slice(0, 6).map((tag) => <li key={tag} className="rounded-full border border-line px-3 py-0.5 text-[0.6875rem]">{tag}</li>)}
      </ul>
      <button type="button" className="btn mt-6" onClick={() => onOpen(project.id)} aria-label={`${t.showcase.detail}: ${project.title}`}>
        {t.showcase.detail} <ArrowRight size={15} aria-hidden="true" />
      </button>
    </>
  )
}

export default function Showcase({ onOpen }) {
  const { t } = useLang()
  const s = t.showcase
  const pinned = usePinned()
  const root = useRef(null)
  const bars = useRef([])
  const [index, setIndex] = useState(0)
  const project = picks[index]

  useGSAP(() => {
    if (!pinned) return
    ScrollTrigger.create({
      trigger: root.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: ({ progress }) => {
        const at = progress * picks.length
        setIndex(Math.min(picks.length - 1, Math.floor(at)))
        bars.current.forEach((bar, i) => { if (bar) bar.style.transform = `scaleX(${Math.min(Math.max(at - i, 0), 1)})` })
      },
    })
  }, { scope: root, dependencies: [pinned] })

  const jump = (i) => {
    const el = root.current
    const top = el.getBoundingClientRect().top + window.scrollY
    scrollToY(top + ((el.offsetHeight - window.innerHeight) * (i + 0.35)) / picks.length)
  }

  const skip = (
    <button type="button" className="btn btn-ghost" onClick={() => scrollToId('project-grid')}>{s.skip} <ArrowDown size={15} aria-hidden="true" /></button>
  )

  if (!pinned) {
    return (
      <section id="projects" aria-labelledby="showcase-title" className="section">
        <div className="wrap mb-6 flex flex-wrap items-end justify-between gap-4">
          <h2 id="showcase-title" className="title">{s.title}</h2>
          {skip}
        </div>
        <ul className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4" data-cursor="drag">
          {picks.map((p) => (
            <li key={p.id} className="card w-[85vw] max-w-[560px] shrink-0 snap-center p-3">
              <Mockup project={p} sizes="85vw" />
              <div className="p-3"><Info project={p} onOpen={onOpen} /></div>
            </li>
          ))}
        </ul>
      </section>
    )
  }

  return (
    <div ref={root} id="projects" data-offset="0" className="relative" style={{ height: `${(picks.length + 1) * 100}vh` }}>
      <section aria-labelledby="showcase-title" className="sticky top-0 flex h-[100svh] flex-col overflow-clip pt-24 pb-6">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 transition-colors duration-1000" style={{ backgroundColor: glow[index], opacity: 0.13, maskImage: 'radial-gradient(60% 60% at 32% 50%, #000, transparent)' }} />
        <div className="wrap relative flex items-center justify-between gap-4">
          <h2 id="showcase-title" className="font-display text-3xl font-bold tracking-[-0.04em]">{s.title}</h2>
          {skip}
        </div>
        <div className="wrap relative grid min-h-0 flex-1 grid-cols-[3fr_2fr] items-center gap-10">
          <div className="relative aspect-[16/11] w-full" style={{ maxWidth: '100vh' }}>
            <AnimatePresence initial={false}>
              <motion.div
                key={project.id}
                className="absolute inset-0"
                initial={{ clipPath: 'inset(0 0 0 100%)', zIndex: 2 }}
                animate={{ clipPath: 'inset(0 0 0 0%)', scale: 1, opacity: 1, zIndex: 2 }}
                exit={{ scale: 0.86, opacity: 0, zIndex: 1 }}
                transition={{ duration: 1, ease: EASE }}
              >
                <Mockup project={project} sizes="60vw" />
              </motion.div>
            </AnimatePresence>
          </div>
          <div key={project.id}><Info project={project} onOpen={onOpen} animated /></div>
        </div>
        <ul className="wrap relative grid grid-cols-5 gap-3">
          {picks.map((p, i) => (
            <li key={p.id}>
              <button type="button" onClick={() => jump(i)} aria-current={i === index || undefined} className={`flex min-h-12 w-full flex-col justify-end gap-2 text-left text-xs ${i === index ? 'text-ink' : 'text-muted'}`}>
                <span className="line-clamp-1">{p.title}</span>
                <span className="block h-[3px] overflow-hidden rounded-full bg-line"><span ref={(el) => { bars.current[i] = el }} className="block h-full origin-left bg-gradient-to-r from-violet via-coral to-amber" style={{ transform: 'scaleX(0)' }} /></span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
