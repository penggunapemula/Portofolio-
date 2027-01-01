import { useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import { ArrowRight, Check, Copy, Download, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import profile from '../data/profile.js'
import media from '../data/media.generated.js'
import { useLang } from '../hooks/useLang.jsx'
import { useReduced } from '../hooks/useMedia.js'
import { Treeline } from '../components/Landscape.jsx'
import { EASE, Magnetic, Reveal } from '../components/ui.jsx'

const KEY = import.meta.env.VITE_WEB3FORMS_KEY

function Field({ name, label, error, textarea, ...props }) {
  const Tag = textarea ? 'textarea' : 'input'
  return (
    <div>
      <div className="float">
        <Tag id={name} name={name} className="field" placeholder=" " aria-invalid={!!error} aria-describedby={error ? `${name}-error` : undefined} {...(textarea ? { rows: 4 } : {})} {...props} />
        <label htmlFor={name}>{label}</label>
      </div>
      {error && <p id={`${name}-error`} className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  )
}

function ContactForm() {
  const { t } = useLang()
  const c = t.cta
  const [values, setValues] = useState({ name: '', email: '', message: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const bot = useRef(null)

  const change = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }))
    setErrors((x) => ({ ...x, [e.target.name]: false }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const found = {
      name: !values.name.trim(),
      email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()),
      message: values.message.trim().length < 10,
    }
    setErrors(found)
    const firstBad = Object.keys(found).find((k) => found[k])
    if (firstBad) { e.target.elements[firstBad].focus(); return }
    if (bot.current.checked) return

    if (!KEY) {
      const body = `${values.message}\n\n${values.name} (${values.email})`
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(`Portfolio: ${values.name}`)}&body=${encodeURIComponent(body)}`
      setStatus('mailto')
      return
    }
    setStatus('sending')
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: KEY, subject: `Portfolio: ${values.name}`, ...values }),
        signal: AbortSignal.timeout(15000),
      })
      const result = await response.json()
      if (!response.ok || !result.success) throw new Error(result.message)
      setStatus('sent')
      setValues({ name: '', email: '', message: '' })
    } catch {
      setStatus('failed')
    }
  }

  if (status === 'sent') {
    return (
      <div role="status" className="grid place-items-center gap-4 py-8">
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
          <motion.circle cx="32" cy="32" r="29" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} />
          <motion.path d="M19 33l9 9 17-19" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.55 }} />
        </svg>
        <p className="font-medium">{c.sent}</p>
        <button type="button" className="btn btn-ghost" onClick={() => setStatus('idle')}>{c.again}</button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-md space-y-3 text-left">
      <input ref={bot} type="checkbox" name="botcheck" className="hidden" tabIndex={-1} aria-hidden="true" />
      <Field name="name" label={c.name} autoComplete="name" value={values.name} onChange={change} error={errors.name && c.errName} autoFocus />
      <Field name="email" type="email" label={c.email} autoComplete="email" value={values.email} onChange={change} error={errors.email && c.errEmail} />
      <Field name="message" textarea label={c.message} value={values.message} onChange={change} error={errors.message && c.errMessage} />
      <div role="status" className="text-sm">
        {status === 'failed' && <p className="text-red-700">{c.failed}</p>}
        {status === 'mailto' && <p className="text-muted">{c.mailto}</p>}
      </div>
      <button type="submit" className="btn w-full" disabled={status === 'sending'}>
        {status === 'sending' ? c.sending : status === 'failed' ? c.retry : c.send}
      </button>
    </form>
  )
}

export default function Contact({ onCopy }) {
  const { t } = useLang()
  const c = t.cta
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(null)
  const scene = useRef(null)
  const reduced = useReduced()
  const { scrollYProgress } = useScroll({ target: scene, offset: ['start end', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], reduced ? [1, 1] : [1.14, 1])

  const copy = async (key, text) => {
    if (await onCopy(text)) {
      setCopied(key)
      setTimeout(() => setCopied(null), 1800)
    }
  }

  const chip = 'inline-flex min-h-11 max-w-full items-center gap-2 rounded-full bg-white/65 px-4 text-xs shadow-[inset_0_1px_1px_#fff]'
  const contacts = [
    { key: 'email', icon: Mail, text: profile.email, href: `mailto:${profile.email}` },
    { key: 'phone', icon: Phone, text: profile.phone, href: `tel:${profile.phone.replace(/[^+\d]/g, '')}` },
  ]

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative pt-[calc(var(--space-section)/2)]">
      <div ref={scene} className="relative">
        {/* Kartu putih di atas foto */}
        <div className="wrap relative z-10">
          <Reveal>
            <motion.div layout="position" className="card mx-auto max-w-[760px] rounded-panel px-5 pt-10 pb-36 text-center md:px-10 md:pt-14 md:pb-44">
              <h2 id="contact-title" className="mx-auto max-w-[18ch] text-title font-medium tracking-tight">{c.title}</h2>
              <p className="mx-auto mt-4 max-w-[46ch] text-sm text-muted">{c.text}</p>
              <div className="mt-6">
                <AnimatePresence mode="wait" initial={false}>
                  {open ? (
                    <motion.div key="form" initial={{ clipPath: 'inset(0 0 100% 0)', opacity: 0 }} animate={{ clipPath: 'inset(0 0 0% 0)', opacity: 1 }} transition={{ duration: 0.7, ease: EASE }} className="p-1">
                      <ContactForm />
                    </motion.div>
                  ) : (
                    <motion.div key="button" exit={{ opacity: 0 }}>
                      <Magnetic>
                        <button type="button" className="btn" onClick={() => setOpen(true)} aria-expanded="false">
                          {c.button} <ArrowRight size={15} aria-hidden="true" className="nudge" />
                        </button>
                      </Magnetic>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <ul className="mt-8 flex flex-wrap justify-center gap-2">
                {contacts.map(({ key, icon: Icon, text, href }) => (
                  <li key={key} className={`${chip} pr-1!`}>
                    <Icon size={14} aria-hidden="true" className="shrink-0" />
                    <a href={href} className="min-w-0 truncate hover:underline">{text}</a>
                    <button type="button" className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-white" aria-label={`${c.copy} ${text}`} onClick={() => copy(key, text)}>
                      {copied === key ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                    </button>
                  </li>
                ))}
                <li><a className={`${chip} hover:bg-white`} href={profile.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={14} aria-hidden="true" /> {c.whatsapp}</a></li>
                <li className={chip}><MapPin size={14} aria-hidden="true" /> {profile.location}</li>
                {media.cv && <li><a className={`${chip} hover:bg-line`} href="/cv.pdf" download><Download size={14} aria-hidden="true" /> {c.cv}</a></li>}
              </ul>
            </motion.div>
          </Reveal>
        </div>

        {/* Lapisan foto yang sedikit menimpa kartu */}
        <div className="pointer-events-none relative z-20 -mt-32 h-[52vh] min-h-[340px] overflow-hidden md:-mt-40">
          <motion.div className="h-full w-full origin-bottom" style={{ scale }}>
            {media.ctaBg
              ? <img src="/images/cta-bg.jpg" alt="" loading="lazy" className="h-full w-full object-cover [mask-image:linear-gradient(transparent,black_22%)]" />
              : <Treeline className="h-full w-full" />}
          </motion.div>
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-paper to-transparent" />
        </div>
      </div>
    </section>
  )
}
