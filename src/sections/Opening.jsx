// Hero "Dari Kode Menjadi Karya" + Tentang. Di layar lebar keduanya berbagi satu foto dalam satu panggung sticky.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, Download } from 'lucide-react'
import profile from '../data/profile.js'
import experiences from '../data/experiences.js'
import media from '../data/media.generated.js'
import { useLang } from '../hooks/useLang.jsx'
import { useFinePointer, usePinned, useReduced } from '../hooks/useMedia.js'
import { scrollToId } from '../hooks/scroll.js'
import { gsap, SplitText, useGSAP } from '../lib/gsap.js'
import CodePortrait, { FLIGHT } from '../components/hero/CodePortrait.jsx'
import { BrandIcon, Magnetic } from '../components/ui.jsx'

const [FIRST, LAST] = profile.logo

// Samakan lebar "ANDHIKA" dan "PRATAMA" dengan 90% layar.
function useFit(...refs) {
  useLayoutEffect(() => {
    const fit = () => refs.forEach((ref) => {
      const el = ref.current
      if (!el) return
      el.style.fontSize = '100px'
      const size = (100 * document.documentElement.clientWidth * 0.9) / el.offsetWidth
      el.style.fontSize = `${Math.min(size, window.innerHeight * 0.4)}px`
    })
    fit()
    document.fonts?.ready.then(fit)
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  })
}

function BaliClock() {
  const format = () => new Intl.DateTimeFormat('en-GB', { timeZone: profile.timeZone, hour: '2-digit', minute: '2-digit' }).format(new Date())
  const [time, setTime] = useState(format)
  useEffect(() => {
    const timer = setInterval(() => setTime(format()), 5000)
    return () => clearInterval(timer)
  }, [])
  return <time className="font-display font-semibold tabular-nums">{time} WITA</time>
}

// Peran diketik bergantian. Teks lengkapnya tetap dibaca pembaca layar.
function Roles({ text }) {
  const reduced = useReduced()
  const [shown, setShown] = useState(null)
  useEffect(() => {
    if (reduced) { setShown(null); return }
    const roles = text.split(' & ')
    let word = 0
    let length = roles[0].length
    let step = -1
    let timer
    const tick = () => {
      length += step
      setShown(roles[word].slice(0, length))
      let wait = step > 0 ? 70 : 35
      if (length === roles[word].length) { step = -1; wait = 1800 }
      else if (length === 0) { step = 1; word = (word + 1) % roles.length; wait = 300 }
      timer = setTimeout(tick, wait)
    }
    timer = setTimeout(tick, 2600)
    return () => clearTimeout(timer)
  }, [text, reduced])
  if (reduced) return text
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="caret">{shown ?? text.split(' & ')[0]}</span>
    </>
  )
}

function Aboutcopy() {
  const { t, lang } = useLang()
  const start = (id) => experiences.find((x) => x.id === id).start
  const facts = [
    profile.location.replace(', Indonesia', ''),
    'Full-Stack & UI/UX',
    t.about.designSince(start('uiux')),
    t.about.stackSince(start('fullstack')),
  ]
  return (
    <>
      <h2 key={`statement-${lang}`} data-about="statement" id="about-title" className="max-w-[20ch] font-display text-[clamp(1.75rem,min(3.1vw,5.2vh),3.25rem)] leading-[1.1] font-bold tracking-[-0.04em]">{t.about.title}</h2>
      <div key={`copy-${lang}`} data-about="copy" className="mt-5 max-w-[60ch] space-y-2 text-[clamp(0.8rem,1.6vh,0.95rem)] text-muted">
        {profile.about[lang].map((p) => <p key={p}>{p}</p>)}
      </div>
      <ul className="mt-6 grid max-w-xl grid-cols-2 gap-3">
        {facts.map((fact) => (
          <li key={fact} data-about="fact"><div className="card h-full px-4 py-3 text-sm font-medium">{fact}</div></li>
        ))}
      </ul>
      <div data-about="fact" className="mt-5 flex flex-wrap items-center gap-2">
        <span className="mr-2 text-xs text-muted">{t.footer.time}: <span className="text-ink"><BaliClock /></span></span>
        {profile.socials.map((s) => (
          <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="round"><BrandIcon id={s.id} size={17} /></a>
        ))}
      </div>
    </>
  )
}

function Frame({ className }) {
  return <div aria-hidden="true" className={`rounded-[32px] border border-violet/40 bg-gradient-to-b from-violet/10 to-coral/5 shadow-[0_0_80px_rgb(124_108_255/0.28),inset_0_0_40px_rgb(124_108_255/0.12)] ${className}`} />
}

export default function Opening({ ready, firstVisit }) {
  const { t, lang } = useLang()
  const h = t.hero
  const pinned = usePinned()
  const reduced = useReduced()
  const fine = useFinePointer()
  const root = useRef(null)
  const portrait = useRef(null)
  const first = useRef(null)
  const last = useRef(null)
  const playIntro = useRef(firstVisit && !reduced)
  useFit(first, last)
  // Baris paragraf baru dipecah setelah font siap, supaya patahannya benar.
  const [fonts, setFonts] = useState(false)
  useEffect(() => { document.fonts.ready.then(() => setFonts(true)) }, [])
  const [width, setWidth] = useState(() => window.innerWidth)
  useEffect(() => {
    let timer
    const resize = () => { clearTimeout(timer); timer = setTimeout(() => setWidth(window.innerWidth), 200) }
    window.addEventListener('resize', resize)
    return () => { clearTimeout(timer); window.removeEventListener('resize', resize) }
  }, [])

  // Intro: huruf naik, kode terbang, pemindai, lalu teks.
  useGSAP(() => {
    if (reduced) { portrait.current?.scan(1); portrait.current?.lens(true); return }
    if (!playIntro.current) { portrait.current?.scan(1); portrait.current?.lens(true); return }
    const q = gsap.utils.selector(root)
    const flight = { t: 0 }
    const line = { p: 0 }
    portrait.current.fly(0)
    portrait.current.scan(0)
    const tl = gsap.timeline({
      paused: true,
      defaults: { ease: 'expo.out' },
      onComplete: () => { playIntro.current = false; portrait.current?.lens(true) },
    })
    // Waktu dihitung dari saat tirai preloader mulai terbuka (0,8 s sejak halaman dibuka).
    tl.from(q('[data-letter]'), { yPercent: 110, duration: 0.8, stagger: 0.05 }, 0)
      .from(q('[data-intro="title"]'), { y: 24, opacity: 0, duration: 0.6 }, 0.1)
      .to(flight, { t: FLIGHT, duration: 1.4, ease: 'none', onUpdate: () => portrait.current?.fly(flight.t) }, 0.1)
      .to(line, { p: 1, duration: 0.9, ease: 'power1.inOut', onUpdate: () => portrait.current?.scan(line.p) }, 1.5)
      .from(q('[data-intro="last"]'), { clipPath: 'inset(0 100% 0 0)', duration: 0.8 }, 1.8)
      .from(q('[data-intro="item"]'), { y: 24, opacity: 0, duration: 0.6, stagger: 0.08 }, 1.8)
    root.current.intro = tl
  }, { scope: root, dependencies: [reduced] })

  // Potret dibuat ulang saat tata letak berganti: aktifkan lagi efek sentuhnya.
  useEffect(() => {
    if (!playIntro.current || reduced) { portrait.current?.scan(1); portrait.current?.lens(true) }
  }, [pinned, reduced])

  useEffect(() => {
    const tl = root.current?.intro
    if (!ready || !tl) return
    tl.play()
    const skip = () => tl.progress(1)
    const events = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'scroll']
    events.forEach((e) => window.addEventListener(e, skip, { passive: true, once: true }))
    if (window.scrollY > 40) skip()
    return () => events.forEach((e) => window.removeEventListener(e, skip))
  }, [ready, reduced])

  // Parallax mouse: tiap lapisan beda kecepatan.
  useGSAP(() => {
    if (!fine || reduced) return
    const layers = gsap.utils.toArray('[data-depth]', root.current).map((el) => ({
      k: Number(el.dataset.depth),
      x: gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3' }),
      y: gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power3' }),
    }))
    const move = (e) => {
      if (window.scrollY > window.innerHeight) return
      const dx = e.clientX / window.innerWidth - 0.5
      const dy = e.clientY / window.innerHeight - 0.5
      layers.forEach((l) => { l.x(dx * l.k); l.y(dy * l.k * 0.6) })
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, { scope: root, dependencies: [fine, reduced, pinned] })

  // Timeline scroll. Satuan waktu = vh: 0–100 Hero → Tentang, 100–280 Tentang.
  useGSAP(() => {
    if (reduced || !fonts) return
    const q = gsap.utils.selector(root)
    const statement = new SplitText(q('[data-about="statement"]'), { type: 'words' })
    const copy = new SplitText(q('[data-about="copy"] p'), { type: 'lines', mask: 'lines' })
    if (!pinned) {
      gsap.fromTo(statement.words, { opacity: 0.15 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: q('[data-about="statement"]')[0], start: 'top 85%', end: 'bottom 50%', scrub: 0.6 } })
      gsap.from(copy.lines, { yPercent: 105, duration: 0.8, ease: 'expo.out', stagger: 0.04, scrollTrigger: { trigger: q('[data-about="copy"]')[0], start: 'top 88%' } })
      gsap.from(q('[data-about="fact"]'), { opacity: 0, x: -24, duration: 0.8, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: q('[data-about="fact"]')[0], start: 'top 90%' } })
      return () => { statement.revert(); copy.revert() }
    }
    const vw = (n) => () => (document.documentElement.clientWidth * n) / 100
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true },
    })
    tl.to(q('[data-split="left"]'), { x: vw(-30), opacity: 0, duration: 40 }, 0)
      .to(q('[data-split="right"]'), { x: vw(30), opacity: 0, duration: 40 }, 0)
      .to(q('[data-scroll="last"]'), { x: vw(-40), duration: 70 }, 0)
      .to(q('[data-scroll="last"]'), { opacity: 0, duration: 30 }, 50)
      .to(q('[data-scroll="front"]'), { autoAlpha: 0, duration: 45 }, 0)
      .to(q('[data-scroll="photo"]'), { x: vw(24), scale: 0.8, duration: 70 }, 30)
      .fromTo(q('[data-about="layer"]'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 20 }, 55)
      .fromTo(q('[data-about="frame"]'), { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 25 }, 75)
      .fromTo(statement.words, { opacity: 0.15 }, { opacity: 1, duration: 10, stagger: { amount: 80 } }, 90)
      .fromTo(copy.lines, { yPercent: 105 }, { yPercent: 0, duration: 16, stagger: { amount: 20 } }, 190)
      .fromTo(q('[data-about="fact"]'), { opacity: 0, x: -32 }, { opacity: 1, x: 0, duration: 16, stagger: 7 }, 226)
      .to({}, { duration: 1 }, 279)
    if (media.pose2) tl.fromTo(q('[data-about="pose2"]'), { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 40 }, 190)
    return () => { statement.revert(); copy.revert() }
  }, { scope: root, dependencies: [pinned, reduced, lang, fonts, width], revertOnUpdate: true })

  const word = (ref) => (
    <p ref={ref} aria-hidden="true" className="hero-word inline-block">
      {[FIRST.slice(0, 4), FIRST.slice(4)].map((half, i) => (
        <span key={half} data-split={i ? 'right' : 'left'} className="inline-block">
          <span className="-mt-[0.1em] inline-block overflow-hidden pt-[0.1em] pb-[0.04em] align-top">
            {[...half].map((letter, j) => <span key={j} data-letter className="hero-letter">{letter}</span>)}
          </span>
        </span>
      ))}
    </p>
  )

  const orbits = (
    <div aria-hidden="true" className="pointer-events-none absolute top-[38%] left-1/2 size-0">
      {[[34, 60], [52, 90], [72, 120]].map(([size, sec], i) => (
        <span key={size} className="orbit" style={{ width: `${size}vmin`, animationDuration: `${sec}s`, animationDirection: i % 2 ? 'reverse' : 'normal' }} />
      ))}
    </div>
  )

  const intro = (
    <>
      <p data-intro="title" className="text-xs text-accent">{h.hi}</p>
      <h1 data-intro="title" className="mt-2 font-display text-[clamp(1.5rem,min(2.3vw,4vh),2.25rem)] leading-[1.1] font-bold tracking-[-0.035em]">
        <span className="sr-only">{profile.name}. </span>{h.title}
      </h1>
      <p data-intro="title" className="mt-3 min-h-[1.65em] text-sm font-medium text-accent"><Roles text={profile.headline[lang]} /></p>
      <div data-intro="item" className="mt-5 flex flex-wrap gap-3 max-lg:justify-center max-sm:gap-2 max-sm:[&_.btn]:px-3.5! max-[380px]:[&_.btn]:px-2.5! max-[380px]:[&_.btn]:text-xs!">
        <Magnetic><button type="button" className="btn" onClick={() => scrollToId('projects')}>{h.see} <ArrowRight size={15} aria-hidden="true" /></button></Magnetic>
        {media.cv && <a className="btn btn-ghost" href="/cv.pdf" download="CV-I-Gede-Andhika-Pratama.pdf"><Download size={15} aria-hidden="true" /> {t.cta.cv}</a>}
      </div>
    </>
  )
  const chips = ['Full-Stack', 'UI/UX', 'AI/ML']

  if (!pinned) {
    return (
      <div ref={root}>
        <section id="home" aria-label={t.nav.home} className="relative flex min-h-[100svh] flex-col items-center overflow-clip px-5 pt-24 pb-28 text-center">
          <div className="relative">{word(first)}</div>
          <div className="relative -mt-[3vw] flex h-[48svh] max-w-full justify-center">
            {orbits}
            <CodePortrait ref={portrait} alt={h.photo} className="h-full" />
            <p aria-hidden="true" className="pointer-events-none absolute inset-x-1/2 bottom-[4%] flex justify-center"><span data-intro="last" className="inline-block"><span ref={last} className="hero-word hero-outline inline-block">{LAST}</span></span></p>
          </div>
          <div className="relative mt-6 max-w-md">{intro}</div>
          <ul data-intro="item" className="mt-5 flex flex-wrap justify-center gap-2 text-xs">
            {chips.map((c) => <li key={c} className="glass rounded-full px-3 py-1.5">{c}</li>)}
          </ul>
        </section>
        <section id="about" aria-labelledby="about-title" className="section">
          <div className="wrap grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
            <div><Aboutcopy /></div>
            <div className="relative hidden md:block">
              <Frame className="absolute inset-0" />
              <img src={media.pose2 ? '/images/profile-2.png' : '/images/profile.webp'} alt="" loading="lazy" className="relative mx-auto block max-h-[60svh] w-auto max-w-full" />
            </div>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div ref={root} id="home" aria-label={t.nav.home} className="relative h-[380vh]">
      <span data-spy="about" aria-hidden="true" className="absolute top-[110vh]" />
      <span id="about" data-offset="0" aria-hidden="true" className="absolute top-[278vh]" />
      <div className="sticky top-0 h-[100svh] overflow-clip">
        <div className="absolute inset-0" data-depth="-14">{orbits}</div>

        <div className="pointer-events-none absolute inset-x-0 top-[14%] text-center"><div data-depth="10">{word(first)}</div></div>

        <div className="absolute inset-x-0 bottom-0 flex justify-center">
          <div data-scroll="photo" className="relative origin-bottom">
            <div data-about="frame" className="absolute -inset-x-6 -top-2 bottom-6 opacity-0"><Frame className="h-full w-full" /></div>
            <div data-depth="16" className="relative">
              <CodePortrait ref={portrait} alt={h.photo} className="h-[min(70svh,52vw,750px)]" />
              {media.pose2 && <img data-about="pose2" src="/images/profile-2.png" alt="" className="pointer-events-none absolute inset-0 h-full w-full object-contain object-bottom" style={{ clipPath: 'inset(100% 0 0 0)' }} />}
            </div>
          </div>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[22%] bg-gradient-to-t from-paper to-transparent" />

        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[4%] flex justify-center">
          <div data-scroll="last"><span data-intro="last" className="inline-block"><span ref={last} className="hero-word hero-outline inline-block">{LAST}</span></span></div>
        </div>

        <div data-scroll="front" className="pointer-events-none absolute inset-0">
          <div className="pointer-events-auto absolute top-1/2 left-[5%] w-[min(320px,25vw)] -translate-y-1/2 text-left">{intro}</div>
          <ul className="absolute top-[42%] right-[6%] flex flex-col items-end gap-4 text-xs">
            {chips.map((c, i) => (
              <li key={c} data-intro="item" style={{ marginRight: i === 1 ? 40 : 0 }}>
                <span data-depth={24 + i * 8} className="inline-block"><span className="glass float-y inline-block rounded-full px-4 py-2" style={{ animationDelay: `${-i * 1.6}s` }}>{c}</span></span>
              </li>
            ))}
          </ul>
        </div>

        <section data-about="layer" aria-labelledby="about-title" className="invisible pointer-events-none absolute inset-0 flex items-center pt-14">
          <div className="wrap"><div className="pointer-events-auto w-[56%]"><Aboutcopy /></div></div>
        </section>
      </div>
    </div>
  )
}
