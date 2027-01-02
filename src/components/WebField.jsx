// Jaring hidup: titik melayang yang saling tersambung dan tertarik ke kursor, plus percikan saat klik.
import { useEffect, useRef } from 'react'
import { useFinePointer, useReduced } from '../hooks/useMedia.js'

export default function WebField() {
  const enabled = useFinePointer() && !useReduced()
  const ref = useRef(null)

  useEffect(() => {
    if (!enabled) return
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const mouse = { x: -999, y: -999 }
    let dots = []
    let frame = 0
    let w = 0
    let h = 0
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2)
      w = innerWidth
      h = innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      dots = Array.from({ length: Math.min(90, Math.round((w * h) / 18000)) }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35 }))
    }
    const line = (a, b, alpha, rgb) => {
      ctx.strokeStyle = `rgb(${rgb} / ${alpha})`
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
      ctx.stroke()
    }
    const draw = () => {
      frame = requestAnimationFrame(draw)
      ctx.clearRect(0, 0, w, h)
      const dark = document.documentElement.classList.contains('dark')
      const rgb = dark ? '179 170 255' : '83 65 214'
      ctx.fillStyle = `rgb(${rgb} / 0.55)`
      dots.forEach((d, i) => {
        d.x = (d.x + d.vx + w) % w
        d.y = (d.y + d.vy + h) % h
        ctx.fillRect(d.x - 1, d.y - 1, 2, 2)
        for (let j = i + 1; j < dots.length; j++) {
          const dist = Math.hypot(d.x - dots[j].x, d.y - dots[j].y)
          if (dist < 120) line(d, dots[j], 0.16 * (1 - dist / 120), rgb)
        }
        const near = Math.hypot(d.x - mouse.x, d.y - mouse.y)
        if (near < 200) line(d, mouse, 0.5 * (1 - near / 200), '255 107 94')
      })
    }
    const move = (e) => { mouse.x = e.clientX; mouse.y = e.clientY }
    const burst = (e) => {
      for (let i = 0; i < 10; i++) {
        const spark = document.createElement('span')
        spark.setAttribute('aria-hidden', 'true')
        spark.style.cssText = `position:fixed;left:${e.clientX}px;top:${e.clientY}px;width:14px;height:2px;border-radius:2px;background:${['#7c6cff', '#ff6b5e', '#ffb547'][i % 3]};pointer-events:none;z-index:75`
        document.body.append(spark)
        const turn = `rotate(${i * 36}deg)`
        spark.animate([{ transform: `${turn} translateX(6px) scaleX(1)`, opacity: 1 }, { transform: `${turn} translateX(46px) scaleX(0)`, opacity: 0 }], { duration: 500, easing: 'cubic-bezier(.16,1,.3,1)' }).onfinish = () => spark.remove()
      }
    }
    const sync = () => {
      cancelAnimationFrame(frame)
      if (!document.hidden) draw()
    }
    size()
    sync()
    addEventListener('resize', size)
    addEventListener('pointermove', move, { passive: true })
    addEventListener('pointerdown', burst, { passive: true })
    document.addEventListener('visibilitychange', sync)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('resize', size)
      removeEventListener('pointermove', move)
      removeEventListener('pointerdown', burst)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [enabled])

  return enabled ? <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-[1] h-full w-full" /> : null
}
