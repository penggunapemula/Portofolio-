import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Check, Copy, Download, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react'
import profile from '../data/profile.js'
import media from '../data/media.generated.js'
import { useLang } from '../hooks/useLang.jsx'
import { useReduced } from '../hooks/useMedia.js'
import { gsap, useGSAP } from '../lib/gsap.js'
import { EASE, Magnetic } from '../components/ui.jsx'

const KEY = import.meta.env.VITE_WEB3FORMS_KEY

function Field({ name, label, error, textarea, ...props }) {
  const Tag = textarea ? 'textarea' : 'input'
  return (
    <div>
      <div className="float">
        <Tag id={name} name={name} className="field" placeholder=" " aria-invalid={!!error} aria-describedby={error ? `${name}-error` : undefined} {...(textarea ? { rows: 4 } : {})} {...props} />
        <label htmlFor={name}>{label}</label>
      </div>
      {error && <p id={`${name}-error`} className="mt-1 text-xs text-coral">{error}</p>}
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
        <motion.span aria-hidden="true" className="text-accent" initial={{ x: -80, y: 30, opacity: 0, rotate: 0 }} animate={{ x: [-80, 0, 220], y: [30, 0, -90], opacity: [0, 1, 0], rotate: [0, 0, -12] }} transition={{ duration: 1.2, ease: 'easeInOut' }}>
          <Send size={40} />
        </motion.span>
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
          <motion.circle cx="32" cy="32" r="29" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.8 }} />
          <motion.path d="M19 33l9 9 17-19" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 1.35 }} />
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
        {status === 'failed' && <p className="text-coral">{c.failed}</p>}
        {status === 'mailto' && <p className="text-muted">{c.mailto}</p>}
      </div>
      <button type="submit" className="btn w-full" disabled={status === 'sending'}>
        {status === 'sending' ? c.sending : status === 'failed' ? c.retry : c.send}
      </button>
    </form>
  )
}

export default function Contact({ onCopy }) {
  const { t, lang } = useLang()
  const c = t.cta
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(null)
  const root = useRef(null)
  const reduced = useReduced()

  // Judul terisi gradasi mengikuti scroll.
  useGSAP(() => {
    if (reduced) return
    const fill = root.current.querySelector('[data-fill]')
    gsap.fromTo(fill, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none', scrollTrigger: { trigger: fill, start: 'top 90%', end: 'top 35%', scrub: 0.6 } })
  }, { scope: root, dependencies: [reduced, lang], revertOnUpdate: true })

  const copy = async (key, text) => {
    if (await onCopy(text)) {
      setCopied(key)
      setTimeout(() => setCopied(null), 1800)
    }
  }

  const chip = 'glass inline-flex min-h-11 max-w-full items-center gap-2 rounded-full px-4 text-xs'
  const contacts = [
    { key: 'email', icon: Mail, text: profile.email, href: `mailto:${profile.email}` },
    { key: 'phone', icon: Phone, text: profile.phone, href: `tel:${profile.phone.replace(/[^+\d]/g, '')}` },
  ]
  const giant = 'block font-display text-[clamp(3rem,11vw,11rem)] leading-[0.98] font-extrabold tracking-[-0.055em]'

  return (
    <section ref={root} id="contact" aria-labelledby="contact-title" className="section">
      <div className="wrap text-center">
        <h2 id="contact-title" className="relative mx-auto max-w-[9em] text-[clamp(3rem,11vw,11rem)]">
          <span className={`${giant} text-ink/15`}>{c.title}</span>
          <span data-fill aria-hidden="true" className={`${giant} text-sunset absolute inset-0`}>{c.title}</span>
        </h2>
        <p className="mx-auto mt-6 max-w-[46ch] text-sm text-muted">{c.text}</p>
        <div className="mt-8">
          <AnimatePresence mode="wait" initial={false}>
            {open ? (
              <motion.div key="form" initial={{ clipPath: 'inset(0 0 100% 0)', opacity: 0 }} animate={{ clipPath: 'inset(0 0 0% 0)', opacity: 1 }} transition={{ duration: 0.7, ease: EASE }} className="card mx-auto max-w-lg p-5">
                <ContactForm />
              </motion.div>
            ) : (
              <motion.div key="button" exit={{ opacity: 0 }}>
                <Magnetic>
                  <button type="button" className="btn min-h-16! px-10! text-base!" onClick={() => setOpen(true)} aria-expanded="false">
                    {c.button} <ArrowRight size={18} aria-hidden="true" />
                  </button>
                </Magnetic>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <ul className="mt-10 flex flex-wrap justify-center gap-2">
          {contacts.map(({ key, icon: Icon, text, href }) => (
            <li key={key} className={`${chip} pr-1!`}>
              <Icon size={14} aria-hidden="true" className="shrink-0" />
              <a href={href} className="min-w-0 truncate hover:underline">{text}</a>
              <button type="button" className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-violet/20" aria-label={`${c.copy} ${text}`} onClick={() => copy(key, text)}>
                {copied === key ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
              </button>
            </li>
          ))}
          <li><a className={chip} href={profile.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={14} aria-hidden="true" /> {c.whatsapp}</a></li>
          <li className={chip}><MapPin size={14} aria-hidden="true" /> {profile.location}</li>
          {media.cv && <li><a className={chip} href="/cv.pdf" download="CV-I-Gede-Andhika-Pratama.pdf"><Download size={14} aria-hidden="true" /> {c.cv}</a></li>}
        </ul>
      </div>
    </section>
  )
}
