import { useState } from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'
import { useFinePointer, useReduced } from '../hooks/useMedia.js'
import { useLang } from '../hooks/useLang.jsx'

export const EASE = [0.22, 1, 0.36, 1]
export const SPRING = { type: 'spring', stiffness: 260, damping: 28 }

export function Reveal({ children, delay = 0, className, as = 'div' }) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.7, ease: EASE, delay }}
    >
      {children}
    </Tag>
  )
}

// Judul dua baris di kiri, paragraf kecil di kanan.
export function SectionHeader({ title, text, middle, id }) {
  return (
    <Reveal className="mb-10 flex flex-col gap-4 md:mb-14 md:flex-row md:items-center md:justify-between md:gap-8">
      <h2 id={id} className="max-w-[17ch] text-title font-normal tracking-tight">{title}</h2>
      {middle}
      {text && <p className="max-w-[34ch] text-sm text-muted">{text}</p>}
    </Reveal>
  )
}

// Tombol yang sedikit "tertarik" kursor (maks. 6 px).
export function Magnetic({ children, className }) {
  const enabled = useFinePointer() && !useReduced()
  const x = useSpring(useMotionValue(0), SPRING)
  const y = useSpring(useMotionValue(0), SPRING)
  const move = (e) => {
    if (!enabled) return
    const r = e.currentTarget.getBoundingClientRect()
    x.set(((e.clientX - r.left) / r.width - 0.5) * 12)
    y.set(((e.clientY - r.top) / r.height - 0.5) * 12)
  }
  const leave = () => { x.set(0); y.set(0) }
  return (
    <motion.span className={`inline-block ${className ?? ''}`} style={{ x, y }} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </motion.span>
  )
}

const small = (src) => src.replace('.webp', '-800.webp')

// Gambar dengan skeleton saat memuat dan placeholder bernama saat gagal.
export function Img({ src, alt, name, sizes = '(min-width: 1024px) 33vw, 100vw', className = '', imgClass = 'object-cover object-top', eager = false }) {
  const { t } = useLang()
  const [state, setState] = useState({ src, status: 'loading' })
  const status = state.src === src ? state.status : 'loading'
  return (
    <div className={`relative overflow-hidden ${status === 'loading' ? 'skeleton' : 'bg-paper'} ${className}`}>
      {status === 'error' ? (
        <div role="img" aria-label={alt} className="absolute inset-0 grid place-items-center p-4 text-center text-sm text-muted">
          <span><b className="block font-medium text-ink">{name}</b>{t.imageFail}</span>
        </div>
      ) : (
        <img
          src={src}
          srcSet={`${small(src)} 800w, ${src} 1600w`}
          sizes={sizes}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          onLoad={() => setState({ src, status: 'ok' })}
          onError={() => setState({ src, status: 'error' })}
          className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${status === 'ok' ? 'opacity-100' : 'opacity-0'} ${imgClass}`}
        />
      )}
    </div>
  )
}

const brand = {
  github: 'M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.800 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.700-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.200 0 0 1-.3 3.300 1.2a11.5 11.5 0 0 1 6 0c2.300-1.5 3.300-1.2 3.300-1.2.6 1.7.2 2.900.1 3.2.8.8 1.2 1.9 1.2 3.200 0 4.600-2.800 5.600-5.500 5.900.4.4.8 1.1.8 2.2v3.300c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z',
  linkedin: 'M4.98 3.5a2.5 2.500 0 1 1-.02 5 2.5 2.500 0 0 1 .02-5ZM3 9.500h4V21H3V9.500Zm6.5 0h3.800v1.6h.05c.53-1 1.83-2 3.770-2 4 0 4.780 2.600 4.780 6V21h-4v-5.2c0-1.25-.02-2.850-1.75-2.850s-2 1.36-2 2.76V21h-4.65V9.500Z',
}

export function BrandIcon({ id, size = 18 }) {
  if (id === 'instagram') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r="1.3" fill="currentColor" stroke="none" />
      </svg>
    )
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={brand[id]} /></svg>
}
