import { useState } from 'react'
import { motion } from 'motion/react'
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react'
import certificates from '../data/certificates.js'
import { useLang } from '../hooks/useLang.jsx'
import Dialog from './Dialog.jsx'
import { RolePill } from '../sections/Certificates.jsx'

export default function Lightbox({ index, onChange, onClose }) {
  const { t, lang } = useLang()
  const c = t.certs
  const [zoom, setZoom] = useState(false)
  const cert = certificates[index]
  const go = (d) => { setZoom(false); onChange((index + d + certificates.length) % certificates.length) }

  return (
    <Dialog
      label={cert.name}
      onClose={onClose}
      overlay="bg-black/90"
      onKey={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}
      className="on-dark flex h-[100dvh] w-full flex-col p-4 text-white"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 text-sm"><b className="block truncate font-medium">{cert.name}</b><span className="text-white/65">{cert.issuer}, {cert.date[lang]}</span><span className="mt-1 block"><RolePill role={cert.role} /></span></p>
        <div className="flex gap-2">
          <button type="button" className="round bg-white/15! text-white!" onClick={() => setZoom((z) => !z)} aria-label={zoom ? c.zoomOut : c.zoomIn} aria-pressed={zoom}>
            {zoom ? <ZoomOut size={18} aria-hidden="true" /> : <ZoomIn size={18} aria-hidden="true" />}
          </button>
          <button type="button" data-autofocus className="round bg-white! text-black!" onClick={onClose} aria-label={t.close}><X size={18} aria-hidden="true" /></button>
        </div>
      </div>
      <div data-lenis-prevent className="my-4 min-h-0 flex-1 overflow-auto" onClick={() => setZoom((z) => !z)}>
        <motion.img
          key={cert.id}
          src={cert.src}
          alt={cert.name}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className={zoom ? 'w-[220%] max-w-none cursor-zoom-out md:w-[160%]' : 'h-full w-full cursor-zoom-in object-contain'}
        />
      </div>
      <div className="flex justify-center gap-3">
        <button type="button" className="round bg-white/15! text-white!" onClick={() => go(-1)} aria-label={c.prev}><ChevronLeft size={18} aria-hidden="true" /></button>
        <button type="button" className="round bg-white/15! text-white!" onClick={() => go(1)} aria-label={c.next}><ChevronRight size={18} aria-hidden="true" /></button>
      </div>
    </Dialog>
  )
}
