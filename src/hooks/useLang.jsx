import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import i18n from '../data/i18n.js'

const LangContext = createContext(null)

const stored = () => {
  try { return localStorage.getItem('lang') === 'en' ? 'en' : 'id' } catch { return 'id' }
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(stored)
  const [fading, setFading] = useState(false)

  useEffect(() => {
    document.documentElement.lang = lang
    try { localStorage.setItem('lang', lang) } catch { /* mode privat */ }
  }, [lang])

  // Crossfade singkat supaya pergantian teks tidak "loncat".
  const toggle = useCallback(() => {
    setFading(true)
    setTimeout(() => {
      setLang((l) => (l === 'id' ? 'en' : 'id'))
      setFading(false)
    }, 180)
  }, [])

  return <LangContext.Provider value={{ lang, t: i18n[lang], toggle, fading }}>{children}</LangContext.Provider>
}

export const useLang = () => useContext(LangContext)
