import { useRef } from 'react'
import { motion, useScroll } from 'motion/react'
import experiences from '../data/experiences.js'
import { useLang } from '../hooks/useLang.jsx'
import { useReduced } from '../hooks/useMedia.js'
import { Reveal, SectionHeader } from '../components/ui.jsx'

export default function Experience() {
  const { t, lang } = useLang()
  const ref = useRef(null)
  const reduced = useReduced()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.6'] })
  return (
    <section id="experience" aria-labelledby="experience-title" className="section">
      <div className="wrap">
        <SectionHeader id="experience-title" title={t.experience.title} />
        <div ref={ref} className="relative pl-8 md:pl-14">
          <div aria-hidden="true" className="absolute top-2 bottom-2 left-2 w-px bg-line">
            <motion.div className="h-full w-full origin-top bg-gradient-to-b from-violet via-coral to-amber" style={{ scaleY: reduced ? 1 : scrollYProgress }} />
          </div>
          <ol className="space-y-6">
            {experiences.map((x) => (
              <Reveal as="li" key={x.id} className="relative">
                <span aria-hidden="true" className="absolute top-8 -left-[30px] size-3 rounded-full bg-gradient-to-br from-violet to-coral ring-4 ring-white md:-left-[54px]" />
                <div className="card grid gap-3 p-6 md:grid-cols-[1fr_1.6fr] md:gap-10 md:p-8">
                  <div>
                    <h3 className="text-heading font-medium">{x.title}</h3>
                    <p className="mt-1 text-sm text-muted">{x.start} – {t.experience.now}</p>
                  </div>
                  <p className="text-sm text-muted">{x.description[lang]}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
