import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useMotionValue, useSpring, useTransform } from 'motion/react'
import projects from '../data/projects.js'
import { useLang } from '../hooks/useLang.jsx'
import { useFinePointer, useReduced } from '../hooks/useMedia.js'
import { EASE, SPRING, Img, SectionHeader } from '../components/ui.jsx'

// Gambar kecil berbentuk pil di antara judul dan paragraf.
function Peek() {
  const ref = useRef(null)
  const visible = useInView(ref)
  const reduced = useReduced()
  const [index, setIndex] = useState(0)
  useEffect(() => {
    if (!visible || reduced) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % projects.length), 2400)
    return () => clearInterval(timer)
  }, [visible, reduced])
  return (
    <div ref={ref} aria-hidden="true" className="relative hidden h-24 w-52 shrink-0 overflow-hidden rounded-3xl bg-line md:block">
      <AnimatePresence initial={false}>
        <motion.div key={index} className="absolute inset-0" initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }}>
          <Img src={projects[index].images[0].src} alt="" name={projects[index].title} sizes="208px" className="h-full w-full" />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

const tone = { webapp: 'bg-violet/12 text-violet', ai: 'bg-teal/14 text-[#0a6b63]', uiux: 'bg-coral/16 text-[#a5322a]' }

function Card({ project, wide, onOpen, preload }) {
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
      className={wide ? 'md:col-span-2 lg:col-span-3' : ''}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -5% 0px' }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.6, ease: EASE }}
      style={{ perspective: 1200 }}
    >
      <motion.div
        data-cursor="view"
        onPointerEnter={(e) => { preload(); if (e.pointerType === 'mouse') setHover(true) }}
        onPointerMove={move}
        onPointerLeave={leave}
        style={tiltOn ? { rotateX, rotateY } : undefined}
        whileHover={tiltOn ? { y: -6 } : undefined}
        className={`card group relative h-full p-3 ${wide ? 'lg:grid lg:grid-cols-[1.7fr_1fr] lg:gap-6' : ''}`}
      >
        <motion.div layoutId={`shot-${project.id}`} style={{ borderRadius: 14 }} className="aspect-[16/10] overflow-hidden">
          <Img
            src={project.images[shot].src}
            alt={project.images[shot].alt[lang]}
            name={project.title}
            sizes={wide ? '(min-width: 1024px) 800px, 100vw' : undefined}
            className="h-full w-full"
            imgClass="object-cover object-top transition-[opacity,scale] duration-700 group-hover:scale-[1.04]"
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
              <li key={tag} className="rounded-full bg-white/65 px-2.5 py-0.5 text-[0.6875rem] text-muted">{tag}</li>
            ))}
          </ul>
        </div>
        {tiltOn && <motion.div aria-hidden="true" style={{ background: glare }} className="pointer-events-none absolute inset-0 rounded-card opacity-0 transition-opacity group-hover:opacity-100" />}
      </motion.div>
    </motion.article>
  )
}

export default function Projects({ results, onOpen, onReset, preload }) {
  const { t } = useLang()
  return (
    <section id="projects" aria-labelledby="projects-title" className="section">
      <div className="wrap">
        <SectionHeader id="projects-title" title={t.projects.title} text={t.projects.text} middle={<Peek />} />
        <div id="project-grid" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {results.map((p) => <Card key={p.id} project={p} wide={p.featured} onOpen={onOpen} preload={preload} />)}
          </AnimatePresence>
        </div>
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
