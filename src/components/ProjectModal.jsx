import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react'
import projects, { categoryName } from '../data/projects.js'
import { useLang } from '../hooks/useLang.jsx'
import Dialog from './Dialog.jsx'
import { BrandIcon, EASE, Img } from './ui.jsx'

export default function ProjectModal({ id, onOpen, onClose }) {
  const { t, lang } = useLang()
  const m = t.modal
  const index = projects.findIndex((p) => p.id === id)
  const project = projects[index]
  const [view, setView] = useState({ id, shot: 0 })
  const shot = view.id === id ? view.shot : 0
  const total = project.images.length
  const go = (n) => setView({ id, shot: (n + total) % total })
  const scroller = useRef(null)
  const frame = useRef(null)
  const startX = useRef(null)
  const lastId = useRef(id)
  lastId.current = id

  useEffect(() => { scroller.current?.scrollTo(0, 0) }, [id])
  useEffect(() => { frame.current?.scrollTo(0, 0) }, [id, shot])

  const sibling = (d) => projects[(index + d + projects.length) % projects.length]
  const onKey = (e) => {
    if (e.key === 'ArrowRight') go(shot + 1)
    if (e.key === 'ArrowLeft') go(shot - 1)
  }
  const swipeStart = (e) => { startX.current = e.touches[0].clientX }
  const swipeEnd = (e) => {
    const delta = e.changedTouches[0].clientX - startX.current
    if (Math.abs(delta) > 40) go(shot + (delta < 0 ? 1 : -1))
  }

  return (
    <Dialog
      label={project.title}
      onClose={onClose}
      onKey={onKey}
      returnFocus={() => document.getElementById(`card-${lastId.current}`)}
      className="flex h-[100dvh] w-full flex-col overflow-hidden border border-line bg-paper md:h-auto md:max-h-[92dvh] md:w-[min(960px,94vw)] md:rounded-panel"
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3 md:px-6">
        <div className="min-w-0">
          <p className="truncate text-base font-medium">{project.title}</p>
          <p className="text-xs text-muted">{categoryName[project.category]}</p>
        </div>
        <button type="button" data-autofocus className="round" onClick={onClose} aria-label={t.close}><X size={18} aria-hidden="true" /></button>
      </div>

      <div ref={scroller} data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-6 md:px-6">
        {/* Bingkai browser */}
        <div className="overflow-hidden rounded-card border border-line bg-card">
          <div className="flex items-center gap-1.5 border-b border-line px-4 py-2.5" aria-hidden="true">
            {[0, 1, 2].map((i) => <span key={i} className="size-2.5 rounded-full bg-line" />)}
            <span className="ml-3 truncate text-[0.6875rem] text-muted">{project.id} · {shot + 1}/{total}</span>
          </div>
          <div className="relative" onTouchStart={swipeStart} onTouchEnd={swipeEnd}>
            <motion.div layoutId={`shot-${project.id}`} ref={frame} className="aspect-[16/9] max-h-[60dvh] w-full overflow-y-auto" transition={{ duration: 0.55, ease: EASE }}>
              <Img
                key={project.images[shot].src}
                src={project.images[shot].src}
                alt={project.images[shot].alt[lang]}
                name={project.title}
                sizes="(min-width: 768px) 900px, 100vw"
                eager
                className="h-full w-full"
                imgClass="object-contain object-top"
              />
            </motion.div>
            {total > 1 && (
              <>
                <button type="button" className="round absolute! top-1/2 left-2 -translate-y-1/2" onClick={() => go(shot - 1)} aria-label={m.prevImage}><ChevronLeft size={18} aria-hidden="true" /></button>
                <button type="button" className="round absolute! top-1/2 right-2 -translate-y-1/2" onClick={() => go(shot + 1)} aria-label={m.nextImage}><ChevronRight size={18} aria-hidden="true" /></button>
              </>
            )}
          </div>
        </div>

        <p aria-live="polite" className="mt-2 text-center text-xs text-muted">{project.images[shot].alt[lang]}</p>

        {total > 1 && (
          <ul className="mt-3 flex gap-2 overflow-x-auto p-1">
            {project.images.map((image, i) => (
              <li key={image.src} className="shrink-0">
                <button type="button" onClick={() => go(i)} aria-label={m.image(i + 1)} aria-current={i === shot || undefined} className={`block h-12 w-20 overflow-hidden rounded-lg transition-opacity ${i === shot ? 'ring-2 ring-violet' : 'opacity-55 hover:opacity-100'}`}>
                  <Img src={image.src} alt="" name="" sizes="80px" className="h-full w-full" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 grid gap-6 md:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 className="text-2xl font-medium">{project.title}</h2>
            <p className="mt-3 text-sm text-muted">{project.description[lang]}</p>
            {[[m.problem, project.problem], [m.role, project.role], [m.result, project.result]].filter(([, v]) => v?.[lang]).map(([label, v]) => (
              <div key={label}>
                <h3 className="mt-6 text-sm font-medium">{label}</h3>
                <p className="mt-1 text-sm text-muted">{v[lang]}</p>
              </div>
            ))}
            <h3 className="mt-6 text-sm font-medium">{m.tech}</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {project.tech.map((tag) => <li key={tag} className="rounded-full bg-card px-3 py-1 text-xs">{tag}</li>)}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              {project.github && <a className="btn" href={project.github} target="_blank" rel="noopener noreferrer"><BrandIcon id="github" size={16} /> {m.github}</a>}
              {project.demo && <a className="btn btn-ghost" href={project.demo} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden="true" /> {m.demo}</a>}
            </div>
          </div>
          <div className="card p-5">
            <h3 className="text-sm font-medium">{m.features}</h3>
            <ol className="mt-2 divide-y divide-line">
              {project.features[lang].map((f, i) => (
                <li key={f} className="flex gap-3 py-2 text-[0.8125rem] text-muted">
                  <span aria-hidden="true" className="text-sunset font-semibold tabular-nums">{String(i + 1).padStart(2, '0')}</span>{f}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {total > 1 && (
          <section className="mt-8 border-t border-line pt-6">
            <h3 className="text-base font-medium">{m.tour}</h3>
            <ol className="mt-4 grid gap-4 sm:grid-cols-2">
              {project.images.map((image, i) => (
                <motion.li key={image.src} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, root: scroller }} transition={{ duration: 0.6, ease: EASE }}>
                  <button type="button" onClick={() => { go(i); scroller.current?.scrollTo({ top: 0, behavior: 'smooth' }) }} className="card block w-full overflow-hidden p-2 text-left">
                    <span className="block aspect-[16/10] overflow-hidden rounded-xl">
                      <Img src={image.src} alt="" name="" sizes="(min-width: 640px) 440px, 100vw" className="h-full w-full" imgClass="object-cover object-top" />
                    </span>
                    <span className="block px-2 pt-2 pb-1 text-xs text-muted">{i + 1}. {image.alt[lang]}</span>
                  </button>
                </motion.li>
              ))}
            </ol>
          </section>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-line pt-5">
          {[[-1, m.prevProject], [1, m.nextProject]].map(([d, label]) => (
            <button key={d} type="button" onClick={() => onOpen(sibling(d).id)} className={`card flex min-h-14 items-center gap-3 p-3 ${d > 0 ? 'flex-row-reverse text-right' : 'text-left'}`}>
              {d < 0 ? <ArrowLeft size={16} aria-hidden="true" className="shrink-0" /> : <ArrowRight size={16} aria-hidden="true" className="shrink-0" />}
              <span className="min-w-0">
                <span className="block text-[0.6875rem] text-muted">{label}</span>
                <span className="block truncate text-sm font-medium">{sibling(d).title}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </Dialog>
  )
}
