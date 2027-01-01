import { useEffect, useState } from 'react'
import { ArrowUpRight, MapPin } from 'lucide-react'
import profile from '../data/profile.js'
import projects from '../data/projects.js'
import { useLang } from '../hooks/useLang.jsx'
import { BrandIcon, Img, Reveal } from './ui.jsx'

function BaliTime() {
  const format = () => new Intl.DateTimeFormat('en-GB', { timeZone: profile.timeZone, hour: '2-digit', minute: '2-digit' }).format(new Date())
  const [time, setTime] = useState(format)
  useEffect(() => {
    const timer = setInterval(() => setTime(format()), 5000)
    return () => clearInterval(timer)
  }, [])
  return <time className="font-display text-6xl font-bold tracking-tighter tabular-nums">{time}</time>
}

export default function Bento({ onOpen }) {
  const { t, lang } = useLang()
  const featured = projects.find((p) => p.featured)
  return (
    <div className="mb-6 grid gap-4 md:grid-cols-6 md:gap-6">
      <Reveal className="md:col-span-4 md:row-span-2">
        <div className="card flex h-full flex-col justify-between gap-8 p-6 md:p-10">
          <p className="text-sunset max-w-[22ch] font-display text-[clamp(1.6rem,3vw,2.6rem)] leading-[1.15] font-semibold tracking-tight">{profile.headline[lang]}</p>
          <div className="max-w-[62ch] space-y-3 text-sm text-muted">
            {profile.about[lang].map((p) => <p key={p}>{p}</p>)}
          </div>
        </div>
      </Reveal>
      <Reveal className="md:col-span-2" delay={0.08}>
        <div className="card flex h-full flex-col justify-between gap-4 p-6">
          <p className="flex items-center gap-2 text-xs text-muted"><MapPin size={14} aria-hidden="true" /> {profile.location}</p>
          <p className="text-sunset w-fit"><BaliTime /></p>
          <p className="text-xs text-muted">{t.footer.time} (WITA)</p>
        </div>
      </Reveal>
      <Reveal className="md:col-span-2" delay={0.16}>
        <button type="button" onClick={() => onOpen(featured.id)} className="card group block h-full w-full p-3 text-left">
          <span className="block aspect-[16/9] overflow-hidden rounded-[18px]">
            <Img src={featured.images[0].src} alt="" name={featured.title} className="h-full w-full" imgClass="object-cover object-top transition-[opacity,scale] duration-700 group-hover:scale-105" />
          </span>
          <span className="flex items-center justify-between gap-3 px-2 pt-3 pb-1 text-sm font-medium">{featured.title}<ArrowUpRight size={18} aria-hidden="true" className="shrink-0" /></span>
        </button>
      </Reveal>
      <Reveal className="md:col-span-6">
        <ul className="grid grid-cols-3 gap-3 md:gap-6">
          {profile.socials.map((s) => (
            <li key={s.id}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="card flex min-h-16 flex-col items-center justify-center gap-2 p-3 text-xs font-medium transition-transform hover:-translate-y-1 md:flex-row md:text-sm">
                <BrandIcon id={s.id} size={20} /> {s.label}
              </a>
            </li>
          ))}
        </ul>
      </Reveal>
    </div>
  )
}
