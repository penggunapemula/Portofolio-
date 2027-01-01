import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUp, Sparkles, X } from 'lucide-react'
import profile from '../data/profile.js'
import { useLang } from '../hooks/useLang.jsx'
import Dialog from './Dialog.jsx'
import { useReduced } from '../hooks/useMedia.js'
import { SPRING } from './ui.jsx'

// Jawaban muncul per kata, selesai paling lama 1,5 detik.
function Typed({ text, onGrow }) {
  const reduced = useReduced()
  const words = text.split(/(\s+)/)
  const [shown, setShown] = useState(reduced ? words.length : 0)
  useEffect(() => {
    if (shown >= words.length) return
    const step = Math.min(70, 1500 / words.length)
    const started = performance.now() - shown * step
    const timer = setTimeout(() => { setShown(Math.max(shown + 1, Math.floor((performance.now() - started) / step))); onGrow() }, step)
    return () => clearTimeout(timer)
  }, [shown])
  return <><span aria-hidden="true">{words.slice(0, shown).join('')}</span><span className="sr-only">{text}</span></>
}

const text = {
  id: {
    open: 'Tanya AI tentang Andhika', title: 'Asisten Andhika', hello: 'Halo! Tanyakan apa saja tentang project, keahlian, atau sertifikat Andhika.',
    ask: ['Project apa saja yang pakai Python?', 'Apa keahlian utamanya?', 'Bagaimana cara menghubunginya?'],
    input: 'Tulis pertanyaan…', send: 'Kirim', typing: 'Sedang mengetik',
    note: 'Jawaban AI bisa keliru. Pesan diproses oleh Groq, jadi jangan tulis data pribadi.',
    errors: { not_configured: 'Asisten AI belum diaktifkan.', busy: 'Kuota asisten sedang penuh. Coba lagi sebentar.', failed: 'Asisten gagal menjawab. Coba lagi.' },
    wa: 'Tanya langsung lewat WhatsApp',
  },
  en: {
    open: 'Ask AI about Andhika', title: 'Andhika’s assistant', hello: 'Hi! Ask me anything about Andhika’s projects, skills, or certificates.',
    ask: ['Which projects use Python?', 'What are his main skills?', 'How can I contact him?'],
    input: 'Type a question…', send: 'Send', typing: 'Typing',
    note: 'AI answers can be wrong. Messages are processed by Groq, so don’t share personal data.',
    errors: { not_configured: 'The AI assistant is not enabled yet.', busy: 'The assistant is at its limit. Try again shortly.', failed: 'The assistant could not answer. Try again.' },
    wa: 'Ask directly on WhatsApp',
  },
}

export default function Assistant() {
  const { lang } = useLang()
  const t = text[lang]
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const end = useRef(null)

  useEffect(() => {
    const show = () => setOpen(true)
    window.addEventListener('open-assistant', show)
    return () => window.removeEventListener('open-assistant', show)
  }, [])
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [messages, busy, error, open])

  const send = async (question) => {
    const content = question.trim()
    if (!content || busy) return
    const next = [...messages, { role: 'user', content }]
    setMessages(next)
    setDraft('')
    setError('')
    setBusy(true)
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang, messages: next }),
        signal: AbortSignal.timeout(20000),
      })
      const data = await response.json()
      if (!data.reply) throw new Error(data.error)
      setMessages([...next, { role: 'assistant', content: data.reply }])
    } catch (e) {
      // Pertanyaan dikembalikan ke kolom input supaya bisa dikirim ulang.
      setMessages(messages)
      setDraft(content)
      setError(t.errors[e.message] ? e.message : 'failed')
    } finally {
      setBusy(false)
    }
  }

  const bubble = 'max-w-[85%] rounded-3xl px-4 py-2.5 text-[0.8125rem] whitespace-pre-wrap break-words'
  return (
    <>
      <motion.button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t.open}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ ...SPRING, delay: 1.4 }}
        whileTap={{ scale: 0.92 }}
        className="orb fixed right-3 bottom-24 z-40 grid size-12 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#b3aaff,#7c6cff_40%,#ff6b5e)] text-white shadow-[0_0_30px_6px_rgb(124_108_255/0.45)] lg:right-5 lg:bottom-5 lg:size-14"
      >
        <Sparkles size={21} aria-hidden="true" />
      </motion.button>
      <AnimatePresence>
        {open && (
          <Dialog label={t.title} onClose={() => setOpen(false)} overlay="bg-black/30 items-end! justify-end! p-3" className="w-full sm:w-[400px]">
            <motion.div initial={{ scale: 0.15, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={SPRING} style={{ originX: 1, originY: 1 }} className="card solid flex h-[min(600px,82dvh)] flex-col overflow-hidden text-ink">
              <div className="flex items-center gap-3 border-b border-line p-3 pl-5">
                <Sparkles size={18} aria-hidden="true" className="text-violet" />
                <h2 className="flex-1 text-sm font-medium">{t.title}</h2>
                <button type="button" className="round" onClick={() => setOpen(false)} aria-label={lang === 'id' ? 'Tutup' : 'Close'}><X size={17} aria-hidden="true" /></button>
              </div>
              <div data-lenis-prevent className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4">
                <p className={`${bubble} w-fit bg-violet/15`}>{t.hello}</p>
                <div role="log" className="space-y-3">
                  {messages.map((m, i) => (
                    <motion.p key={i} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className={`${bubble} w-fit ${m.role === 'user' ? 'ml-auto bg-gradient-to-r from-[#5b46e0] to-[#a83f8f] text-white' : 'bg-violet/15'}`}>
                      {m.role === 'user' ? m.content : <Typed text={m.content} onGrow={() => end.current?.scrollIntoView({ block: 'nearest' })} />}
                    </motion.p>
                  ))}
                </div>
                {!messages.length && (
                  <div className="flex flex-col items-start gap-2">
                    {t.ask.map((q) => <button key={q} type="button" disabled={busy} onClick={() => send(q)} className="btn btn-ghost h-auto px-4! text-left text-xs whitespace-normal">{q}</button>)}
                  </div>
                )}
                {busy && (
                  <p role="status" aria-label={t.typing} className={`${bubble} flex w-fit gap-1.5 bg-violet/15 py-4!`}>
                    {[0, 1, 2].map((i) => <motion.span key={i} className="size-1.5 rounded-full bg-violet" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.7, delay: i * 0.12 }} />)}
                  </p>
                )}
                {error && (
                  <div role="alert" className="text-xs text-coral">
                    <p>{t.errors[error]}</p>
                    <a className="mt-1 inline-block text-accent underline" href={profile.whatsapp} target="_blank" rel="noopener noreferrer">{t.wa}</a>
                  </div>
                )}
                <span ref={end} />
              </div>
              <form className="flex gap-2 px-3" onSubmit={(e) => { e.preventDefault(); send(draft) }}>
                <input data-autofocus className="field rounded-full!" value={draft} maxLength={500} placeholder={t.input} aria-label={t.input} onChange={(e) => setDraft(e.target.value)} />
                <button type="submit" className="round size-12! bg-[#5b46e0]! text-white!" disabled={busy || !draft.trim()} aria-label={t.send}><ArrowUp size={18} aria-hidden="true" /></button>
              </form>
              <p className="px-5 py-2.5 text-[0.6875rem] leading-snug text-muted">{t.note}</p>
            </motion.div>
          </Dialog>
        )}
      </AnimatePresence>
    </>
  )
}
