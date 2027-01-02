import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import media from '../../data/media.generated.js'
import { gsap } from '../../lib/gsap.js'

const CHARS = 'REACTLARAVELPYTHONFIGMA'
const STOPS = [[124, 108, 255], [255, 107, 94], [255, 181, 71]]
const mix = (k) => {
  const [a, b] = k < 0.5 ? [STOPS[0], STOPS[1]] : [STOPS[1], STOPS[2]]
  const f = k < 0.5 ? k * 2 : (k - 0.5) * 2
  return a.map((v, i) => Math.round(v + (b[i] - v) * f))
}
const expoOut = (x) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x))
export const FLIGHT = 1.4 // durasi terbang + jeda maksimum

/*
 * Foto asli + potret huruf di canvas.
 * Ref: fly(t 0..1.4), scan(p 0..1), lens(aktif).
 */
export default forwardRef(function CodePortrait({ alt: label, className = '' }, ref) {
  const box = useRef(null)
  const img = useRef(null)
  const canvas = useRef(null)
  const ring = useRef(null)
  const alt = useRef(null)
  const morph = useRef({ k: 0, x: 0, y: 0, on: false })
  const state = useRef({ points: [], t: FLIGHT, p: 1, cell: 8, w: 0, h: 0, lens: false, failed: false })

  const draw = () => {
    const s = state.current
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, s.w, s.h)
    ctx.font = `600 ${s.cell * 1.15}px ui-monospace, Menlo, Consolas, monospace`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (const d of s.points) {
      const k = expoOut(Math.min(Math.max(s.t - d.delay, 0), 1))
      if (k <= 0) continue
      ctx.globalAlpha = d.alpha * Math.min(1, k * 2)
      ctx.fillStyle = d.color
      ctx.fillText(d.char, d.sx + (d.x - d.sx) * k, d.sy + (d.y - d.sy) * k)
    }
    ctx.globalAlpha = 1
  }

  // p = 0: hanya kode. p = 1: hanya foto.
  const scan = (p) => {
    const s = state.current
    s.p = p
    if (!img.current) return
    const full = s.failed || p >= 1
    img.current.style.clipPath = full ? 'none' : `inset(0 0 ${(1 - p) * 100}% 0)`
    if (!s.lens) {
      canvas.current.style.clipPath = `inset(${p * 100}% 0 0 0)`
      canvas.current.style.visibility = p >= 1 ? 'hidden' : 'visible'
    }
    const line = box.current.querySelector('[data-scan]')
    line.style.opacity = p > 0 && p < 1 ? '1' : '0'
    line.style.top = `${p * 100}%`
  }

  // Transformasi: lingkaran melebar dari titik kursor, foto asli berganti jadi foto kedua (seluruh badan).
  const paint = () => {
    const s = state.current
    const m = morph.current
    if (!img.current || !alt.current) return
    const max = Math.hypot(img.current.offsetWidth, img.current.offsetHeight)
    const r = m.k * max
    const at = `${m.x}px ${m.y}px`
    alt.current.style.clipPath = `circle(${r}px at ${at})`
    alt.current.style.visibility = r > 0 ? 'visible' : 'hidden'
    const mask = r > 0 ? `radial-gradient(circle at ${at}, transparent ${r}px, #000 ${r + 1}px)` : ''
    img.current.style.maskImage = mask
    img.current.style.webkitMaskImage = mask
    const edge = ring.current.style
    edge.width = edge.height = `${r * 2}px`
    edge.transform = `translate(${m.x - r}px, ${m.y - r}px)`
    edge.opacity = String(Math.max(0, Math.sin(Math.min(m.k, 1) * Math.PI)))
  }

  const morphTo = (on, x, y) => {
    const m = morph.current
    if (m.on === on || !state.current.lens) return
    m.on = on
    if (x !== undefined) Object.assign(m, { x, y })
    box.current.setAttribute('aria-pressed', String(on))
    gsap.to(m, { k: on ? 1 : 0, duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : on ? 0.85 : 0.6, ease: on ? 'power3.inOut' : 'power2.inOut', overwrite: true, onUpdate: paint })
  }

  const lens = (on) => {
    const s = state.current
    if (s.failed) return
    if (!on) morphTo(false)
    s.lens = on
    box.current.dataset.lens = on ? 'on' : 'off'
  }

  useImperativeHandle(ref, () => ({
    fly: (t) => { state.current.t = t; draw() },
    scan,
    lens,
  }))

  useEffect(() => {
    const s = state.current
    let timer = 0
    const build = () => {
      const el = img.current
      if (!el?.naturalWidth || !el.offsetWidth) return
      try {
        const w = el.offsetWidth
        const h = el.offsetHeight
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        const maxChars = window.innerWidth < 768 ? 1200 : 2500
        const cell = Math.max(7, Math.sqrt((w * h * 0.6) / maxChars))
        const cols = Math.floor(w / cell)
        const rows = Math.floor(h / cell)
        const off = document.createElement('canvas')
        off.width = cols
        off.height = rows
        const octx = off.getContext('2d', { willReadFrequently: true })
        octx.drawImage(el, 0, 0, cols, rows)
        const { data } = octx.getImageData(0, 0, cols, rows)
        const dark = document.documentElement.classList.contains('dark')
        const points = []
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const i = (y * cols + x) * 4
            if (data[i + 3] <= 127) continue
            const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255
            const color = mix(y / rows).map((v) => (dark ? v : Math.round(v * 0.45)))
            points.push({
              x: (x + 0.5) * cell, y: (y + 0.5) * cell,
              sx: Math.random() * w * 1.8 - w * 0.4, sy: Math.random() * h * 1.4 - h * 0.2,
              delay: Math.random() * 0.4,
              alpha: dark ? 0.2 + 0.8 * lum : 0.55 + 0.45 * (1 - lum),
              color: `rgb(${color})`,
              char: CHARS[(y * cols + x) % CHARS.length],
            })
          }
        }
        canvas.current.width = w * dpr
        canvas.current.height = h * dpr
        canvas.current.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0)
        Object.assign(s, { points, cell, w, h })
        draw()
      } catch {
        s.failed = true
        lens(false)
        scan(1)
        canvas.current.style.visibility = 'hidden'
      }
    }
    const later = () => { clearTimeout(timer); timer = setTimeout(build, 200) }
    const el = img.current
    if (el.complete) build()
    el.addEventListener('load', build)
    const size = new ResizeObserver(later)
    size.observe(el)
    const theme = new MutationObserver(later)
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    // Peta alfa kecil supaya efek hanya aktif saat kursor benar-benar menyentuh badan.
    let alpha = null
    const map = () => {
      const c = document.createElement('canvas')
      c.width = 62
      c.height = 75
      const ctx = c.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(el, 0, 0, 62, 75)
      alpha = ctx.getImageData(0, 0, 62, 75).data
    }
    if (el.complete && el.naturalWidth) map()
    el.addEventListener('load', map)
    const locate = (e) => {
      const r = el.getBoundingClientRect()
      const fx = (e.clientX - r.left) / r.width
      const fy = (e.clientY - r.top) / r.height
      const inside = fx >= 0 && fx < 1 && fy >= 0 && fy < 1
      const hit = inside && (!alpha || alpha[(Math.floor(fy * 75) * 62 + Math.floor(fx * 62)) * 4 + 3] > 60)
      // Tombol/tautan di atas foto tetap diprioritaskan.
      return { hit: hit && !e.target.closest?.('a, button, input, textarea, [role=dialog]'), x: fx * el.offsetWidth, y: fy * el.offsetHeight }
    }
    const move = (e) => {
      if (e.pointerType !== 'mouse') return
      const p = locate(e)
      morphTo(p.hit, p.x, p.y)
    }
    // Sentuh: ketuk untuk berubah, ketuk lagi untuk kembali.
    let start = null
    const down = (e) => { start = { x: e.clientX, y: e.clientY } }
    const up = (e) => {
      if (e.pointerType === 'mouse' || !start || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) return
      const p = locate(e)
      if (p.hit) morphTo(!morph.current.on, p.x, p.y)
    }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down, { passive: true })
    window.addEventListener('pointerup', up, { passive: true })
    return () => {
      clearTimeout(timer)
      gsap.killTweensOf(morph.current)
      el.removeEventListener('load', map)
      el.removeEventListener('load', build)
      size.disconnect()
      theme.disconnect()
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
    }
  }, [])

  return (
    <div
      ref={box}
      className={`relative touch-pan-y ${className}`}
      role="button"
      tabIndex={0}
      aria-pressed="false"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return
        e.preventDefault()
        morphTo(!morph.current.on, img.current.offsetWidth / 2, img.current.offsetHeight * 0.3)
      }}
    >
      <img
        ref={img}
        src="/images/profile.webp"
        alt=""
        width={media.profile.width}
        height={media.profile.height}
        fetchPriority="high"
        draggable={false}
        className="block h-full w-auto max-w-none"
        onError={() => { state.current.failed = true }}
      />
      {media.alt && <img ref={alt} src="/images/profile-alt.webp" alt="" aria-hidden="true" draggable={false} className="pointer-events-none invisible absolute inset-0 h-full w-full object-contain object-bottom" />}
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none invisible absolute inset-0 h-full w-full" />
      <span data-scan aria-hidden="true" className="pointer-events-none absolute -inset-x-6 h-0.5 bg-amber opacity-0 shadow-[0_0_18px_4px_rgb(255_181_71/0.7)]" />
      <span ref={ring} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 rounded-full border-2 border-coral opacity-0 shadow-[0_0_30px_6px_rgb(255_107_94/0.6),inset_0_0_30px_6px_rgb(124_108_255/0.5)]" />
    </div>
  )
})
