import { useEffect, useState } from 'react'
import { motion, useMotionValueEvent, useScroll } from 'motion/react'
import { Award, FolderKanban, Globe, Home, Mail, UserRound } from 'lucide-react'
import profile from '../data/profile.js'
import { useLang } from '../hooks/useLang.jsx'
import { scrollToId, useActiveSection } from '../hooks/scroll.js'
import { EASE, SPRING, Magnetic } from './ui.jsx'
import ThemeToggle from './ThemeToggle.jsx'

const IDS = ['home', 'about', 'projects', 'certificates', 'contact']
const ICONS = { home: Home, about: UserRound, projects: FolderKanban, certificates: Award, contact: Mail }

export default function Navbar({ ready }) {
  const { t, lang, toggle } = useLang()
  const active = useActiveSection(IDS)
  const [solid, setSolid] = useState(false)
  const [compact, setCompact] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => {
    setSolid(y > 24)
    const delta = y - scrollY.getPrevious()
    // Seperti iOS 26: tab bar menyusut saat menggulir ke bawah.
    if (Math.abs(delta) > 2) setCompact(delta > 0 && y > 300)
  })

  // Intro: pil hanya menampilkan "Beranda", lalu melebar.
  useEffect(() => {
    if (!ready) return
    const timer = setTimeout(() => setExpanded(true), 350)
    return () => clearTimeout(timer)
  }, [ready])

  const go = (id) => scrollToId(id)

  const langButton = (
    <button type="button" onClick={toggle} aria-label={t.switchLang} className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 text-xs text-muted hover:text-ink">
      <Globe size={15} aria-hidden="true" /> {lang.toUpperCase()}
    </button>
  )

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-40 pt-3"
        initial={{ y: -80 }}
        animate={ready ? { y: 0 } : {}}
        transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
      >
        <div className={`wrap flex h-16 items-center justify-between gap-3 rounded-full pr-2 pl-5 transition-shadow ${solid ? 'glass' : ''}`}>
          <button type="button" onClick={() => go('home')} className="min-h-11 font-display text-base tracking-tight" aria-label={`${profile.logo.join(' ')}, ${t.nav.home}`}>
            <span className="font-light">{profile.logo[0]}</span><b className="text-sunset font-bold">{profile.logo[1]}</b>
          </button>

          <nav aria-label="Menu" className="absolute left-1/2 hidden -translate-x-1/2 lg:block">
            <motion.ul layout transition={{ duration: 0.6, ease: EASE }} style={{ borderRadius: 999 }} className="glass flex p-1">
              {IDS.map((id, i) =>
                i === 0 || expanded ? (
                  <motion.li layout="position" key={id} initial={i ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: i * 0.06 }}>
                    <a
                      href={`#${id}`}
                      onClick={(e) => { e.preventDefault(); go(id) }}
                      aria-current={active === id ? 'location' : undefined}
                      className={`relative block rounded-full px-4 py-2 text-xs whitespace-nowrap transition-colors ${active === id ? 'text-white' : 'text-ink hover:text-violet'}`}
                    >
                      {active === id && <motion.span layoutId="nav-marker" className="absolute inset-0 rounded-full bg-gradient-to-r from-violet to-plum shadow-[inset_0_1px_1px_rgb(255_255_255/0.5),0_6px_16px_rgb(112_55_200/0.35)]" transition={SPRING} />}
                      <span className="relative">{t.nav[id]}</span>
                    </a>
                  </motion.li>
                ) : null,
              )}
            </motion.ul>
          </nav>

          <div className="flex items-center gap-2">
            {langButton}
            <ThemeToggle />
            <Magnetic className="hidden! sm:inline-block!">
              <button type="button" onClick={() => go('contact')} className="btn">{t.hire}</button>
            </Magnetic>
          </div>
        </div>
      </motion.header>

      <motion.nav
        aria-label="Tab"
        className="fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-3 lg:hidden"
        initial={{ y: 120 }}
        animate={ready ? { y: 0 } : {}}
        transition={{ duration: 0.6, ease: EASE, delay: 0.5 }}
      >
        <motion.ul layout transition={SPRING} style={{ borderRadius: 999 }} className={`glass flex w-full p-1 ${compact ? 'max-w-[17rem]' : 'max-w-md'}`}>
          {IDS.map((id) => {
            const Icon = ICONS[id]
            return (
              <motion.li layout="position" key={id} className="flex-1">
                <button type="button" onClick={() => go(id)} aria-label={t.nav[id]} aria-current={active === id ? 'location' : undefined} className={`relative flex min-h-12 w-full flex-col items-center justify-center rounded-full ${active === id ? 'text-violet' : 'text-ink'}`}>
                  {active === id && <motion.span layoutId="tab-marker" className="absolute inset-0 rounded-full bg-violet/14 shadow-[inset_0_1px_1px_#fff]" transition={SPRING} />}
                  <Icon size={19} aria-hidden="true" className="relative" />
                  {!compact && <span className="relative text-[0.625rem] leading-tight font-medium">{t.nav[id]}</span>}
                </button>
              </motion.li>
            )
          })}
        </motion.ul>
      </motion.nav>
    </>
  )
}
