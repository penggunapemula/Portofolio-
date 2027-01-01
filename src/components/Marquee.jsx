import { useRef } from 'react'
import { useAnimationFrame, useInView } from 'motion/react'
import { techCounts } from '../data/skills.js'
import { useReduced } from '../hooks/useMedia.js'

function Row({ items, direction, visible }) {
  const ref = useRef(null)
  const offset = useRef(0)
  const speed = useRef(1)
  const hover = useRef(false)
  const reduced = useReduced()

  useAnimationFrame((_, delta) => {
    if (reduced || !visible || !ref.current) return
    speed.current += ((hover.current ? 0.2 : 1) - speed.current) * 0.06
    const half = ref.current.scrollWidth / 2
    offset.current = (offset.current + (Math.min(delta, 50) / 1000) * 40 * speed.current) % half
    const x = direction > 0 ? -offset.current : offset.current - half
    ref.current.style.transform = `translate3d(${x}px,0,0)`
  })

  return (
    <div className="overflow-hidden py-2" onPointerEnter={() => (hover.current = true)} onPointerLeave={() => (hover.current = false)}>
      <div ref={ref} className={reduced ? 'flex flex-wrap justify-center' : 'marquee'}>
        {(reduced ? [0] : [0, 1]).map((copy) => (
          <ul key={copy} aria-hidden={copy === 1 || undefined} className={reduced ? 'flex flex-wrap justify-center' : ''}>
            {items.map((name) => (
              <li key={name} className="px-5 text-[clamp(1.25rem,2.6vw,2.25rem)] font-medium whitespace-nowrap text-muted/70 transition-colors hover:text-accent md:px-8">{name}</li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}

export default function Marquee() {
  const ref = useRef(null)
  const visible = useInView(ref)
  const names = techCounts().map((t) => t.name)
  const half = Math.ceil(names.length / 2)
  return (
    <div ref={ref} className="py-4 md:py-8">
      <Row items={names.slice(0, half)} direction={1} visible={visible} />
      <Row items={names.slice(half)} direction={-1} visible={visible} />
    </div>
  )
}
