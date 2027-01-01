import { useState } from 'react'
import { motion } from 'motion/react'
import projects from '../data/projects.js'
import { useLang } from '../hooks/useLang.jsx'
import { scrollToId } from '../hooks/scroll.js'
import Dialog from './Dialog.jsx'
import { EASE } from './ui.jsx'

export default function CommandPalette({ onClose, onOpen, onCopyEmail }) {
  const { t, toggle } = useLang()
  const p = t.palette
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)

  const commands = [
    ...Object.entries(t.nav).map(([id, label]) => ({ key: id, label: `${p.go} ${label}`, run: () => setTimeout(() => scrollToId(id), 340) })),
    ...projects.map((x) => ({ key: x.id, label: `${p.open}: ${x.title}`, run: () => setTimeout(() => onOpen(x.id), 340) })),
    { key: 'ai', label: 'AI: Chat', run: () => setTimeout(() => window.dispatchEvent(new Event('open-assistant')), 340) },
    { key: 'copy', label: p.copy, run: onCopyEmail },
    { key: 'lang', label: p.lang, run: toggle },
  ]
  const list = commands.filter((c) => c.label.toLowerCase().includes(query.trim().toLowerCase()))
  const current = Math.min(selected, list.length - 1)
  const run = (command) => { onClose(); command.run() }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const next = (current + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % (list.length || 1)
      setSelected(next)
      document.getElementById(`command-${list[next]?.key}`)?.scrollIntoView({ block: 'nearest' })
    }
    if (e.key === 'Enter' && list[current]) { e.preventDefault(); run(list[current]) }
  }

  return (
    <Dialog label={p.label} onClose={onClose} overlay="bg-black/40 items-start! pt-[12vh]" className="w-[min(560px,92vw)]">
      <motion.div initial={{ y: -12, scale: 0.98 }} animate={{ y: 0, scale: 1 }} transition={{ ease: EASE }} className="card solid overflow-hidden">
        <input
          data-autofocus
          value={query}
          onChange={(e) => { setQuery(e.target.value); setSelected(0) }}
          onKeyDown={onKeyDown}
          placeholder={p.placeholder}
          aria-label={p.label}
          role="combobox"
          aria-expanded="true"
          aria-controls="command-list"
          aria-activedescendant={list[current] ? `command-${list[current].key}` : undefined}
          className="w-full border-b border-line px-5 py-4 text-sm"
        />
        <ul id="command-list" role="listbox" data-lenis-prevent className="max-h-[50vh] overflow-y-auto p-2">
          {list.map((c, i) => (
            <li key={c.key} id={`command-${c.key}`} role="option" aria-selected={i === current} onPointerMove={() => setSelected(i)} onClick={() => run(c)} className={`cursor-pointer rounded-field px-3 py-3 text-sm ${i === current ? 'bg-violet/25' : ''}`}>
              {c.label}
            </li>
          ))}
          {!list.length && <li className="px-3 py-3 text-sm text-muted">{p.none}</li>}
        </ul>
      </motion.div>
    </Dialog>
  )
}
