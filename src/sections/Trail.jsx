// Jejak karya: tumpukan gambar yang menyebar ke sekeliling layar saat di-scroll.
import Title from '../components/Title.jsx'
import { useRef, useState } from 'react'
import { motion } from 'motion/react'
import { X } from 'lucide-react'
import projects from '../data/projects.js'
import certificates from '../data/certificates.js'
import media from '../data/media.generated.js'
import { useLang } from '../hooks/useLang.jsx'
import { usePinned } from '../hooks/useMedia.js'
import { gsap, useGSAP } from '../lib/gsap.js'
import Dialog from '../components/Dialog.jsx'

// Posisi tetap (persen viewport dari tengah) dan rotasi.
const spots = [[-38, -30, -8], [-13, -34, 5], [13, -32, -4], [37, -28, 9], [-39, 2, 6], [39, 4, -7], [-36, 31, -5], [-12, 33, 8], [13, 32, -9], [36, 30, 4]]
const small = (src) => (src.startsWith('/images/galeri/') ? src : src.replace('.webp', '-800.webp'))

function items(t) {
  const photos = media.gallery.map((src, i) => ({ src, full: src, name: `${t.trail.photo} ${i + 1}` }))
  const shots = projects.map((p) => ({ src: small(p.images[0].src), full: p.images[0].src, name: p.title }))
  const certs = certificates.map((c) => ({ src: small(c.src), full: c.src, name: c.name }))
  const mixed = [...photos.slice(0, 4), ...shots.flatMap((s, i) => (certs[i] && i % 2 === 0 ? [s, certs[i]] : [s])), ...certs]
  return [...new Map(mixed.map((x) => [x.src, x])).values()].slice(0, spots.length)
}

export default function Trail() {
  const { t } = useLang()
  const pinned = usePinned()
  const root = useRef(null)
  const dragged = useRef(false)
  const [zoom, setZoom] = useState(null)
  const list = items(t)

  useGSAP(() => {
    if (!pinned) return
    const q = gsap.utils.selector(root)
    const cards = q('[data-card]')
    const at = (i, axis) => () => (spots[i][axis] / 100) * (axis ? window.innerHeight : document.documentElement.clientWidth)
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } })
    tl.from(cards, { scale: 0.5, opacity: 0, duration: 0.2, stagger: 0.005 }, 0)
    cards.forEach((card, i) => tl.fromTo(card, { x: 0, y: 0, rotate: (i - 5) * 2 }, { x: at(i, 0), y: at(i, 1), rotate: spots[i][2], duration: 0.5, ease: 'power2.inOut' }, 0.2))
    tl.fromTo(q('[data-heading]'), { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.3 }, 0.6).to({}, { duration: 0.1 }, 0.9)
  }, { scope: root, dependencies: [pinned], revertOnUpdate: true })

  const thumb = (item, i) => (
    <motion.button
      type="button"
      data-cursor="drag"
      drag={pinned}
      dragMomentum={false}
      onDragStart={() => { dragged.current = true }}
      onDragEnd={() => setTimeout(() => { dragged.current = false }, 50)}
      onClick={() => !dragged.current && setZoom(item)}
      whileHover={{ scale: 1.06 }}
      aria-label={t.trail.zoom(item.name)}
      className="solid pointer-events-auto block w-full rounded-xl border border-line p-1.5 shadow-2xl"
      style={pinned ? undefined : { rotate: `${spots[i][2] / 2}deg` }}
    >
      <img src={item.src} alt="" loading="lazy" draggable={false} className="aspect-[3/2] w-full rounded-lg object-cover object-top" />
    </motion.button>
  )

  const heading = (
    <>
      <Title id="trail-title" className="mx-auto max-w-[12ch]" text={t.trail.title} />
      <p className="mt-3 text-sm text-muted">{t.trail.text}</p>
    </>
  )

  return (
    <>
      {pinned ? (
        <div ref={root} className="relative h-[280vh]">
          <section aria-labelledby="trail-title" className="sticky top-0 h-[100svh] overflow-clip">
            <div data-heading className="absolute inset-0 grid place-content-center text-center">{heading}</div>
            <ul className="pointer-events-none absolute inset-0">
              {list.map((item, i) => (
                <li key={item.src} className="absolute top-1/2 left-1/2 w-0">
                  <div data-card className="absolute w-[min(15vw,25vh)] -translate-x-1/2 -translate-y-1/2">{thumb(item, i)}</div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : (
        <section ref={root} aria-labelledby="trail-title" className="section">
          <div className="wrap text-center">
            {heading}
            <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
              {list.map((item, i) => <li key={item.src}>{thumb(item, i)}</li>)}
            </ul>
          </div>
        </section>
      )}
      {zoom && (
        <Dialog label={zoom.name} onClose={() => setZoom(null)} overlay="bg-black/90" className="on-dark flex max-h-[100dvh] w-[min(1100px,96vw)] flex-col gap-3 text-white">
          <div className="flex items-center justify-between gap-3">
            <p className="truncate text-sm">{zoom.name}</p>
            <button type="button" data-autofocus className="round" onClick={() => setZoom(null)} aria-label={t.close}><X size={18} aria-hidden="true" /></button>
          </div>
          <img src={zoom.full} alt={zoom.name} className="max-h-[80dvh] w-full object-contain" />
        </Dialog>
      )}
    </>
  )
}
