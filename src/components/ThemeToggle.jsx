import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { Moon, Sun } from 'lucide-react'
import { useLang } from '../hooks/useLang.jsx'

const initial = () => {
  try {
    const saved = localStorage.getItem('theme')
    if (saved) return saved === 'dark'
  } catch { /* mode privat */ }
  return matchMedia('(prefers-color-scheme: dark)').matches
}

export default function ThemeToggle() {
  const { lang } = useLang()
  const [dark, setDark] = useState(initial)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#0e0b22' : '#f3f1fc')
  }, [dark])

  const toggle = (e) => {
    const next = !dark
    try { localStorage.setItem('theme', next ? 'dark' : 'light') } catch { /* mode privat */ }
    const apply = () => {
      flushSync(() => setDark(next))
      document.documentElement.classList.toggle('dark', next)
    }
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply()
    // Tema baru menyebar melingkar dari tombol.
    const r = e.currentTarget.getBoundingClientRect()
    document.documentElement.style.setProperty('--tx', `${r.left + r.width / 2}px`)
    document.documentElement.style.setProperty('--ty', `${r.top + r.height / 2}px`)
    document.startViewTransition(apply)
  }

  const label = lang === 'id' ? (dark ? 'Mode terang' : 'Mode gelap') : dark ? 'Light mode' : 'Dark mode'
  return (
    <button type="button" onClick={toggle} aria-label={label} className="grid size-11 place-items-center rounded-full text-ink hover:text-violet">
      {dark ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
    </button>
  )
}
