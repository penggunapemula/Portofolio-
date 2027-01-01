import { useEffect, useState } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from '../lib/gsap.js'

let lenis = null
let locks = 0

export function useLenis(enabled) {
  useEffect(() => {
    if (!enabled) return
    lenis = new Lenis({ lerp: 0.1, autoRaf: false })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time) => lenis?.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    if (locks) lenis.stop()
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenis = null
    }
  }, [enabled])
}

export function scrollToY(top) {
  if (lenis) lenis.scrollTo(top, { duration: 1.2, force: true })
  else window.scrollTo({ top })
}

export function scrollToId(id) {
  if (id === 'home') return scrollToY(0)
  const el = document.getElementById(id)
  if (!el) return
  const offset = el.dataset.offset === undefined ? -72 : Number(el.dataset.offset)
  scrollToY(el.getBoundingClientRect().top + window.scrollY + offset)
}

// Mengunci scroll halaman saat modal / menu terbuka.
export function useScrollLock(active) {
  useEffect(() => {
    if (!active) return
    locks += 1
    lenis?.stop()
    const previous = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      locks -= 1
      document.documentElement.style.overflow = previous
      if (!locks) lenis?.start()
    }
  }, [active])
}

export function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const line = window.innerHeight * 0.45
      let current = ids[0]
      // "home" bersifat sticky, jadi dilewati: aktif jika belum ada section lain yang lewat garis.
      for (const id of ids.slice(1)) {
        const el = document.querySelector(`[data-spy="${id}"]`) ?? document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) current = id
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = ids.at(-1)
      setActive(current)
    }
    const onScroll = () => { frame ||= requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [ids])
  return active
}
