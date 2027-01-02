import { lazy, Suspense, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'motion/react'
import projects from './data/projects.js'
import { canonical } from './data/skills.js'
import profile from './data/profile.js'
import { useLang } from './hooks/useLang.jsx'
import { useReduced } from './hooks/useMedia.js'
import { scrollToId, useLenis } from './hooks/scroll.js'
import { useHashProject } from './hooks/useHashProject.js'
import Navbar from './components/Navbar.jsx'
import Preloader from './components/Preloader.jsx'
import Marquee from './components/Marquee.jsx'
import Cursor from './components/Cursor.jsx'
import Assistant from './components/Assistant.jsx'
import { ScrollTrigger } from './lib/gsap.js'
import WebField from './components/WebField.jsx'
import Opening from './sections/Opening.jsx'
import Showcase from './sections/Showcase.jsx'
import Projects from './sections/Projects.jsx'
import Skills from './sections/Skills.jsx'
import Journey from './sections/Journey.jsx'
import Certificates from './sections/Certificates.jsx'
import Contact from './sections/Contact.jsx'
import Footer from './sections/Footer.jsx'

const loadModal = () => import('./components/ProjectModal.jsx')
const ProjectModal = lazy(loadModal)
const Lightbox = lazy(() => import('./components/Lightbox.jsx'))
const CommandPalette = lazy(() => import('./components/CommandPalette.jsx'))
const DesignWall = lazy(() => import('./sections/DesignWall.jsx'))
const Trail = lazy(() => import('./sections/Trail.jsx'))

const emptyFilters = { category: 'all', tech: 'all', sort: 'default', keyword: '' }

const sorters = {
  default: (a, b) => Number(b.featured) - Number(a.featured),
  az: (a, b) => a.title.localeCompare(b.title),
  za: (a, b) => b.title.localeCompare(a.title),
  tech: (a, b) => b.tech.length - a.tech.length,
}

const seenIntro = () => {
  try { return sessionStorage.getItem('intro') === '1' } catch { return false }
}

export default function App() {
  const { t, lang, toggle, fading } = useLang()
  const reduced = useReduced()
  const [intro, setIntro] = useState(() => !reduced && !seenIntro() && !location.hash)
  const [filters, setFilters] = useState(emptyFilters)
  const [cert, setCert] = useState(null)
  const [palette, setPalette] = useState(false)
  const [toast, setToast] = useState('')
  const modal = useHashProject()
  useLenis(!reduced)

  const firstVisit = useRef(intro)
  const main = useRef(null)

  // Posisi trigger dihitung ulang setelah font/gambar dimuat dan saat tinggi halaman berubah.
  useEffect(() => {
    let timer = 0
    let height = 0
    const refresh = () => { clearTimeout(timer); timer = setTimeout(() => ScrollTrigger.refresh(), 200) }
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.round(entry.contentRect.height)
      if (next !== height) { height = next; refresh() }
    })
    observer.observe(main.current)
    document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh)
    return () => { clearTimeout(timer); observer.disconnect(); window.removeEventListener('load', refresh) }
  }, [])

  const finishIntro = useCallback(() => {
    try { sessionStorage.setItem('intro', '1') } catch { /* mode privat */ }
    setIntro(false)
  }, [])

  const keyword = useDeferredValue(filters.keyword)
  const results = useMemo(() => {
    const q = keyword.trim().toLowerCase()
    return projects
      .filter((p) => filters.category === 'all' || p.category === filters.category)
      .filter((p) => filters.tech === 'all' || p.tech.some((x) => canonical(x) === filters.tech))
      .filter((p) => !q || [p.title, p.summary[lang], p.description[lang], ...p.tech, ...p.features[lang]].join(' ').toLowerCase().includes(q))
      .sort(sorters[filters.sort])
  }, [filters.category, filters.tech, filters.sort, keyword, lang])

  const copy = useCallback(async (text) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      return false
    }
    setToast(`${t.cta.copied}: ${text}`)
    return true
  }, [t])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 2400)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPalette((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Posisi kursor untuk kilau pada kartu kaca.
  useEffect(() => {
    const move = (e) => {
      const card = e.target.closest?.('.card')
      if (!card) return
      const r = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${e.clientX - r.left}px`)
      card.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])

  // Skill yang diklik memfilter grid. Jika cocok lebih dari satu nama, pakai kata kunci.
  const pickTech = (match) => {
    const names = match.filter((m) => projects.some((p) => p.tech.some((x) => canonical(x) === m)))
    setFilters({ ...emptyFilters, tech: names[0] ?? 'all' })
    setTimeout(() => scrollToId('project-grid'), 50)
  }

  return (
    <MotionConfig reducedMotion="user">
      <a href="#konten" onClick={(e) => { e.preventDefault(); document.getElementById('konten').focus(); scrollToId('about') }} className="btn fixed! top-3 left-3 z-[90] -translate-y-24 focus:translate-y-0">{t.skip}</a>
      <AnimatePresence>{intro && <Preloader key="preloader" onDone={finishIntro} />}</AnimatePresence>
      <div className="backdrop" aria-hidden="true"><i /><i /><i /><b /><b /><b /></div>
      <WebField />
      <div className="grain" aria-hidden="true" />

      <div>
        <Navbar ready={!intro} />
        <LayoutGroup>
          <main ref={main} id="konten" tabIndex={-1} className={`lang-fade outline-none ${fading ? 'opacity-0' : 'opacity-100'}`}>
            <Opening ready={!intro} firstVisit={firstVisit.current} />
            <Skills onPick={pickTech} />
            <Marquee />
            <Showcase onOpen={modal.open} />
            <Projects results={results} filters={filters} setFilters={setFilters} onOpen={modal.open} onReset={() => setFilters(emptyFilters)} preload={loadModal} />
            <Suspense fallback={<div className="h-screen" />}><DesignWall onOpen={modal.open} /></Suspense>
            <Journey />
            <Certificates onView={setCert} />
            <Suspense fallback={<div className="h-screen" />}><Trail /></Suspense>
            <Contact onCopy={copy} />
          </main>
          <Footer onOpen={modal.open} />
          <Suspense fallback={null}>
            <AnimatePresence>
              {modal.id && <ProjectModal key="project" id={modal.id} onOpen={modal.open} onClose={modal.close} />}
            </AnimatePresence>
          </Suspense>
        </LayoutGroup>
      </div>

      <Suspense fallback={null}>
        <AnimatePresence>
          {cert !== null && <Lightbox key="lightbox" index={cert} onChange={setCert} onClose={() => setCert(null)} />}
        </AnimatePresence>
        <AnimatePresence>
          {palette && <CommandPalette key="palette" onClose={() => setPalette(false)} onOpen={modal.open} onCopyEmail={() => copy(profile.email)} />}
        </AnimatePresence>
      </Suspense>

      <Cursor hidden={Boolean(modal.id)} />
      {!intro && !modal.id && <Assistant />}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-28 z-[95] lg:bottom-6 flex justify-center px-4">
        <AnimatePresence>
          {toast && (
            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-full bg-[#5b46e0] px-5 py-3 text-xs text-white">{toast}</motion.p>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  )
}
