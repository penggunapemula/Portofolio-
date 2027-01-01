import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import media from '../../data/media.generated.js'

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
export default forwardRef(function CodePortrait({ alt, className = '' }, ref) {
  const box = useRef(null)
  const img = useRef(null)
  const canvas = useRef(null)
  const ring = useRef(null)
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

  const lens = (on) => {
    const s = state.current
    if (s.failed || !img.current) return
    s.lens = on
    box.current.dataset.lens = on ? 'on' : 'off'
    const mask = (inside) => `radial-gradient(circle 110px at var(--x) var(--y), ${inside ? '#000 99%, transparent' : 'transparent 99%, #000'} 100%)`
    for (const [el, inside] of [[canvas.current, true], [img.current, false]]) {
      el.style.maskImage = on ? mask(inside) : ''
      el.style.webkitMaskImage = on ? mask(inside) : ''
    }
    if (on) { canvas.current.style.visibility = 'visible'; canvas.current.style.clipPath = 'none' }
    ring.current.style.opacity = on ? '1' : '0'
    if (!on) scan(s.p)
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

    // Lensa: mengikuti kursor/jari, bergerak sendiri saat diam.
    const pos = { x: 0, y: 0, tx: 0, ty: 0, last: -1e9 }
    let frame = 0
    let visible = false
    const loop = (now) => {
      frame = requestAnimationFrame(loop)
      if (!s.lens) return
      if (now - pos.last > 2500) {
        pos.tx = s.w * (0.5 + 0.16 * Math.sin(now / 2100))
        pos.ty = s.h * (0.68 + 0.12 * Math.sin(now / 3300))
      }
      pos.x += (pos.tx - pos.x) * 0.18
      pos.y += (pos.ty - pos.y) * 0.18
      box.current.style.setProperty('--x', `${pos.x}px`)
      box.current.style.setProperty('--y', `${pos.y}px`)
    }
    const sync = () => {
      cancelAnimationFrame(frame)
      if (visible && !document.hidden) frame = requestAnimationFrame(loop)
    }
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
    seen.observe(box.current)
    document.addEventListener('visibilitychange', sync)
    const move = (e) => {
      const r = img.current.getBoundingClientRect()
      const x = ((e.clientX - r.left) / r.width) * s.w
      const y = ((e.clientY - r.top) / r.height) * s.h
      if (x < -60 || y < -60 || x > s.w + 60 || y > s.h + 60) return
      Object.assign(pos, { tx: x, ty: y, last: performance.now() })
    }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', move, { passive: true })
    return () => {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      el.removeEventListener('load', build)
      size.disconnect()
      theme.disconnect()
      seen.disconnect()
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', move)
    }
  }, [])

  return (
    <div ref={box} className={`relative touch-pan-y ${className}`} style={{ '--x': '50%', '--y': '34%' }}>
      <img
        ref={img}
        src="/images/profile.webp"
        alt={alt}
        width={media.profile.width}
        height={media.profile.height}
        fetchPriority="high"
        draggable={false}
        className="block h-full w-auto max-w-none"
        onError={() => { state.current.failed = true }}
      />
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none invisible absolute inset-0 h-full w-full" />
      <span data-scan aria-hidden="true" className="pointer-events-none absolute -inset-x-6 h-0.5 bg-amber opacity-0 shadow-[0_0_18px_4px_rgb(255_181_71/0.7)]" />
      <span ref={ring} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 size-[220px] rounded-full border border-violet/60 opacity-0" style={{ transform: 'translate(calc(var(--x) - 110px), calc(var(--y) - 110px))' }} />
    </div>
  )
})
