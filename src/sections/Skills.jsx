import { useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll } from 'motion/react'
import projects from '../data/projects.js'
import { backendCounts, backendLevel, frontend, projectsUsing, techCounts, workflow, workflowEn } from '../data/skills.js'
import { useLang } from '../hooks/useLang.jsx'
import { useReduced } from '../hooks/useMedia.js'
import { EASE, Reveal, SectionHeader } from '../components/ui.jsx'

// Batang tipis bertutup hitam seperti referensi.
function Bars({ bars, onPick, color }) {
  const { t } = useLang()
  const [tip, setTip] = useState(null)
  return (
    <div className="relative mt-auto" onPointerLeave={() => setTip(null)}>
      {tip && (
        <div role="status" className="pointer-events-none absolute inset-x-0 bottom-full z-10 mb-2 rounded-field bg-[#2a2064] p-3 text-[0.6875rem] leading-snug text-white">
          <b className="font-medium">{tip.name}: {tip.value}</b>
          <span className="block text-white/70">{tip.used.length ? `${t.skills.usedIn} ${tip.used.join(', ')}` : t.skills.none}</span>
        </div>
      )}
      <ul className="flex h-32 items-end gap-1.5">
        {bars.map((bar, i) => {
          const used = projectsUsing(bar.match).map((p) => p.title)
          const show = () => setTip({ name: bar.name, value: bar.value, used })
          return (
            <li key={bar.name} className="flex h-full flex-1">
              <button
                type="button"
                className="group flex h-full w-full items-end justify-center"
                aria-label={`${bar.name}: ${bar.value}. ${used.length ? `${t.skills.usedIn} ${used.join(', ')}` : t.skills.none}`}
                onPointerEnter={show}
                onFocus={show}
                onBlur={() => setTip(null)}
                onClick={() => (used.length ? onPick(bar.match) : show())}
              >
                <motion.span
                  className={`relative block w-full max-w-4 origin-bottom rounded-t-[3px] transition-colors group-hover:brightness-90 ${bar.strong ? 'bg-gradient-to-t from-amber/25 to-coral' : color}`}
                  style={{ height: `${Math.max(bar.ratio * 100, 6)}%` }}
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, ease: EASE, delay: 0.15 + i * 0.06 }}
                >
                  <span className="absolute inset-x-0 top-0 h-[3px] rounded-full bg-ink" />
                </motion.span>
              </button>
            </li>
          )
        })}
      </ul>
      <ul aria-hidden="true" className="mt-2 flex gap-1.5">
        {bars.map((bar) => <li key={bar.name} className="flex-1 text-center text-[0.625rem] text-muted">{bar.short}</li>)}
      </ul>
    </div>
  )
}

const short = (name) => ({ HTML5: 'HTML', 'CSS3 / Tailwind': 'CSS', 'JavaScript (ES6+)': 'JS', React: 'React', 'Git & GitHub': 'Git', 'PHP & Laravel': 'PHP', JavaScript: 'JS', Python: 'Py', MySQL: 'SQL', Laravel: 'Lrv', 'Scikit-learn': 'SkL', 'Spring Boot 3': 'SB3', 'Hugging Face': 'HF', 'REST API': 'API', Flask: 'Flsk', FastAPI: 'Fast', LightGBM: 'LGB', PyTorch: 'Torch', XGBoost: 'XGB', 'Design System': 'DS', 'Landing Page': 'LP', Dashboard: 'Dash', 'UI/UX': 'UX', 'Tailwind CSS': 'TW', LocalStorage: 'LS', 'Lucide React': 'Luc', 'React Router': 'RR' }[name] ?? name.slice(0, 4))

function Flow() {
  const { t, lang } = useLang()
  const steps = lang === 'id' ? workflow : workflowEn
  const ref = useRef(null)
  const reduced = useReduced()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'start 0.45'] })
  const [lit, setLit] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', (v) => setLit(Math.round(v * (steps.length - 1) + 0.25)))
  const current = reduced ? steps.length : lit

  return (
    <div ref={ref} className="mt-14 md:mt-20">
      <h3 className="sr-only">{t.skills.flow}</h3>
      <div className="relative">
        <div aria-hidden="true" className="absolute top-[7px] right-[10%] left-[10%] hidden h-px bg-line md:block">
          <motion.div className="h-full origin-left bg-ink" style={{ scaleX: reduced ? 1 : scrollYProgress }} />
        </div>
        <ol className="relative grid gap-4 md:grid-cols-5">
          {steps.map((step, i) => (
            <li key={step} className="flex items-center gap-3 md:flex-col md:text-center">
              <span aria-hidden="true" className={`size-[15px] shrink-0 rounded-full border-[3px] transition-colors duration-300 ${i <= current ? 'border-ink bg-ink' : 'border-line bg-paper'}`} />
              <span className={`text-sm font-medium transition-opacity duration-300 ${i <= current ? 'opacity-100' : 'opacity-55'}`}>{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

export default function Skills({ onPick }) {
  const { t } = useLang()
  const s = t.skills
  const counts = techCounts().slice(0, 9)
  const back = backendCounts().slice(0, 8)
  const cards = [
    {
      color: 'bg-gradient-to-t from-violet/15 to-violet/75', title: s.frontend, big: frontend.length, unit: s.unitFront, legend: `${s.legendLevel} 1–5`,
      bars: frontend.map((x) => ({ name: x.name, short: short(x.name), value: `${s.level} ${x.level}/5`, ratio: x.level / 5, match: x.match })),
    },
    {
      color: 'bg-gradient-to-t from-coral/15 to-coral/80', title: s.project, big: projects.length, unit: s.unitProject, legend: s.legendUse,
      bars: counts.map((x) => ({ name: x.name, short: short(x.name), value: `${x.count} ${s.uses}`, ratio: x.count / counts[0].count, match: [x.name] })),
    },
    {
      color: 'bg-gradient-to-t from-teal/15 to-teal/75', title: s.backend, big: `${backendLevel.level}/5`, unit: s.unitBack, legend: `PHP: ${s.legendLevel}. ${s.legendUse}`,
      bars: [
        { name: backendLevel.name, short: 'PHP', value: `${s.level} ${backendLevel.level}/5`, ratio: backendLevel.level / 5, match: backendLevel.match, strong: true },
        ...back.map((x) => ({ name: x.name, short: short(x.name), value: `${x.count} ${s.uses}`, ratio: x.count / counts[0].count, match: [x.name] })),
      ],
    },
  ]
  return (
    <section id="skills" aria-labelledby="skills-title" className="section">
      <div className="wrap">
        <SectionHeader id="skills-title" title={s.title} text={s.text} />
        <div className="grid items-end gap-6 md:grid-cols-3">
          {cards.map((card, i) => (
            <Reveal key={card.title} delay={i * 0.1}>
              <div className={`card flex flex-col p-5 lg:p-6 ${i === 1 ? 'min-h-[380px]' : 'min-h-[320px]'}`}>
                <h3 className="text-xs text-muted">{card.title}</h3>
                <p className="mt-3 text-sunset w-fit font-display text-5xl font-bold tracking-tighter">{card.big}</p>
                <p className="mt-1 text-xs text-muted">{card.unit}</p>
                <p className="mt-1 mb-6 text-[0.6875rem] text-muted">{card.legend}</p>
                <Bars bars={card.bars} onPick={onPick} color={card.color} />
              </div>
            </Reveal>
          ))}
        </div>
        <Flow />
      </div>
    </section>
  )
}
