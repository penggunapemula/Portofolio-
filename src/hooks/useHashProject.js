import { useCallback, useEffect, useState } from 'react'
import projects from '../data/projects.js'

const read = () => {
  const match = location.hash.match(/^#project\/([\w-]+)$/)
  return match && projects.some((p) => p.id === match[1]) ? match[1] : null
}

// Setiap project punya URL sendiri; tombol Back menutup modal.
export function useHashProject() {
  const [id, setId] = useState(read)

  useEffect(() => {
    const sync = () => setId(read())
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [])

  const open = useCallback((next) => {
    const state = { modal: true }
    if (read()) history.replaceState(history.state, '', `#project/${next}`)
    else history.pushState(state, '', `#project/${next}`)
    setId(next)
  }, [])

  const close = useCallback(() => {
    if (history.state?.modal) history.back()
    else {
      history.replaceState(null, '', location.pathname + location.search)
      setId(null)
    }
  }, [])

  return { id, open, close }
}
