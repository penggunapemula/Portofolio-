import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react'
import { Play } from 'lucide-react'
import profile from '../data/profile.js'
import projects from '../data/projects.js'
import certificates from '../data/certificates.js'
import media from '../data/media.generated.js'
import { useLang } from '../hooks/useLang.jsx'
import { useFinePointer, useReduced } from '../hooks/useMedia.js'
import { scrollToId } from '../hooks/scroll.js'
import { Dusk } from '../components/Landscape.jsx'
import { EASE, Img } from '../components/ui.jsx'

// Ukur lebar kata lalu sesuaikan ukuran huruf agar mengisi ±85% layar (78% di layar pendek).
function useFitWord(ref) {
  useLayoutEffect(() => {
    const el = ref.current
    const fit = () => {
      el.style.fontSize = '200px'
      const { innerWidth: w, innerHeight: h } = window
      const size = (200 * w * (w < 640 ? 0.92 : 0.84)) / el.offsetWidth
      el.style.fontSize = `${Math.min(size, Math.max(h, 640) * 0.38)}px`
    }
    fit()
    document.fonts?.ready.then(fit)
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [ref])
}

function Count({ to, ready, delay }) {
  const reduced = useReduced()
  const [value, setValue] = useState(reduced ? to : 0)
  useEffect(() => {
    if (!ready) return
    if (reduced) { setValue(to); return }
    const controls = animate(to > 1000 ? to - 40 : 0, to, { duration: 0.9, delay, ease: EASE, onUpdate: (v) => setValue(Math.round(v)) })
    return () => controls.stop()
  }, [ready, to, delay, reduced])
  return <>{value}</>
}

export default function Hero({ ready }) {
  const { t } = useLang()
  const reduced = useReduced()
  const fine = useFinePointer()
  const word = useRef(null)
  useFitWord(word)

  const { scrollY } = useScroll()
  const vh = () => window.innerHeight || 800
  const progress = useTransform(() => (reduced ? 0 : Math.min(scrollY.get() / vh(), 1)))
  const bgY = useTransform(progress, [0, 1], ['0%', '8%'])
  const wordY = useTransform(progress, [0, 1], ['0%', '22%'])
  const wordScale = useTransform(progress, [0, 1], [1, 1.15])
  const wordOpacity = useTransform(progress, [0, 0.9], [1, 0])
  const photoY = useTransform(progress, [0, 1], ['0%', '-5%'])
  const frontOpacity = useTransform(progress, [0, 0.6], [1, 0])
  const visibility = useTransform(scrollY, (y) => (y > vh() * 1.6 ? 'hidden' : 'visible'))

  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 })
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 })
  const layer = (k) => ({ x: useTransform(mx, (v) => v * k), y: useTransform(my, (v) => v * k) })
  const bgMouse = layer(-10)
  const wordMouse = layer(8)
  const photoMouse = layer(16)
  const onMove = (e) => {
    if (!fine || reduced) return
    mx.set(e.clientX / window.innerWidth - 0.5)
    my.set(e.clientY / window.innerHeight - 0.5)
  }

  const enter = (from, delay, duration = 0.7) => ({
    initial: from,
    animate: ready ? { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' } : from,
    transition: { duration, delay, ease: EASE },
  })

  const stats = [projects.length, certificates.length, profile.designSince]

  return (
    <motion.section id="home" aria-label={t.nav.home} onPointerMove={onMove} style={{ visibility }} className="sticky top-0 h-[100svh] min-h-[640px] overflow-hidden bg-paper">
      <h1 className="sr-only">{profile.name}, {profile.headline.en}</h1>

      {/* 1. Latar */}
      <motion.div className="absolute -inset-3 top-[14%]" style={{ y: bgY }}>
        <motion.div className="h-full w-full" style={bgMouse}>
          <motion.div className="h-full w-full" initial={{ opacity: 0, scale: 1.08 }} animate={ready ? { opacity: 1, scale: 1 } : {}} transition={{ duration: 0.9, ease: EASE }}>
            {media.heroBg
              ? <img src="/images/hero-bg.jpg" alt="" fetchPriority="high" className="h-full w-full object-cover" />
              : <Dusk className="h-full w-full" />}
          </motion.div>
        </motion.div>
      </motion.div>
      <div className="absolute inset-x-0 top-0 h-[52%] bg-gradient-to-b from-paper from-30% to-transparent" />

      {/* 2. Kata raksasa */}
      <motion.div className="pointer-events-none absolute inset-x-0 top-[31%] flex justify-center sm:top-[22%]" style={{ y: wordY, scale: wordScale, opacity: wordOpacity }} aria-hidden="true">
        <motion.div style={wordMouse}>
          <span ref={word} className="inline-block font-display leading-[0.95] font-bold tracking-[-0.045em] whitespace-nowrap">
            {[...profile.heroWord].map((letter, i) => (
              <motion.span key={i} className="word-letter pr-[0.045em] -mr-[0.045em]" {...enter({ opacity: 0.04, y: '0.45em' }, 0.25 + i * 0.04, 0.65)}>
                {letter}
              </motion.span>
            ))}
          </span>
        </motion.div>
      </motion.div>

      {/* 3. Foto di depan kata */}
      <motion.div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center" style={{ y: photoY }}>
        <motion.div style={photoMouse}>
          <motion.img
            src="/images/profile.webp"
            alt={t.hero.photo}
            width={media.profile.width}
            height={media.profile.height}
            fetchPriority="high"
            className="h-[min(48svh,var(--ph))] w-auto max-w-none translate-y-2 sm:h-[min(max(62svh,400px),var(--ph))]"
            style={{ '--ph': `${media.profile.height}px`, filter: 'drop-shadow(0 18px 30px rgb(0 0 0 / .28))' }}
            {...enter({ opacity: 0, y: 70, filter: 'blur(10px)' }, 0.4, 0.9)}
          />
        </motion.div>
      </motion.div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-t from-[#140d35]/85 to-transparent" />

      {/* 4. Konten depan */}
      <motion.div className="pointer-events-none absolute inset-0" style={{ opacity: frontOpacity }}>
        <p className="absolute top-[22%] left-[6%] text-2xl font-medium tracking-tight sm:top-[18%] sm:left-[8%] sm:text-[clamp(1.5rem,2.6vw,2.5rem)] lg:left-[17%]">
          {t.hero.hi.split(' ').map((w, i) => (
            <Fragment key={`${w}${i}`}>
              <motion.span className="inline-block" {...enter({ opacity: 0, y: 16 }, 0.2 + i * 0.09, 0.5)}>{w}</motion.span>{' '}
            </Fragment>
          ))}
        </p>
        <motion.p className="absolute top-[12.5%] right-[6%] left-[6%] max-w-[34ch] text-[0.8125rem] leading-relaxed text-muted sm:top-[14%] sm:right-[8%] sm:left-auto sm:w-[300px]" {...enter({ opacity: 0, y: 16 }, 0.8)}>
          {t.hero.text}
        </motion.p>

        <motion.dl className="on-dark absolute bottom-24 left-[6%] flex gap-5 rounded-[28px] border border-white/25 bg-white/12 px-5 py-3 text-white shadow-[inset_0_1px_1px_rgb(255_255_255/0.45)] backdrop-blur-xl backdrop-saturate-150 sm:gap-8 sm:px-7 lg:bottom-[8%] lg:left-[8%]" {...enter({ opacity: 0, y: 20 }, 0.95)}>
          {stats.map((n, i) => (
            <div key={t.hero.stats[i]} className="flex max-w-[9.5rem] flex-col-reverse justify-end">
              <dt className="text-[0.6875rem] leading-snug text-white/85">{t.hero.stats[i]}</dt>
              <dd className="font-display text-[clamp(1.5rem,3vw,2.6rem)] leading-tight tracking-tight tabular-nums">
                <Count to={n} ready={ready} delay={1 + i * 0.1} />
              </dd>
            </div>
          ))}
        </motion.dl>

        <motion.div className="pointer-events-auto absolute right-[6%] bottom-48 sm:bottom-24 lg:right-[8%] lg:bottom-[8%]" {...enter({ opacity: 0, y: 20 }, 1.1)}>
          <button type="button" onClick={() => scrollToId('projects')} className="on-dark group flex items-center gap-4 rounded-[28px] border border-white/25 bg-white/12 p-2 text-left text-white shadow-[inset_0_1px_1px_rgb(255_255_255/0.45)] backdrop-blur-xl backdrop-saturate-150 sm:pr-6">
            <span className="relative block h-14 w-20 overflow-hidden rounded-2xl sm:h-[72px] sm:w-28">
              <Img src={projects.find((p) => p.featured).images[0].src} alt="" name="" sizes="112px" className="h-full w-full" />
              <span className="absolute inset-0 grid place-items-center bg-black/35">
                <span className="grid size-9 place-items-center rounded-full border border-white transition-transform group-hover:scale-110"><Play size={14} fill="currentColor" aria-hidden="true" /></span>
              </span>
            </span>
            <span className="hidden max-w-[13ch] text-[clamp(1.1rem,1.8vw,1.6rem)] leading-tight sm:block">{t.hero.play}</span>
            <span className="sr-only sm:hidden">{t.hero.play}</span>
          </button>
        </motion.div>
      </motion.div>
    </motion.section>
  )
}
