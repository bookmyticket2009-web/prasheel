import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { Profile } from '../data/profile'
import { principles } from '../data/principles'
import { SectionHeader } from './SectionHeader'
import { Reveal } from './Reveal'
import { usePrefersReducedMotion } from '../hooks/useMediaQuery'

interface AboutProps {
  profile: Profile
}

export function About({ profile }: AboutProps) {
  const [openCard, setOpenCard] = useState<string | null>(null)
  const reducedMotion = usePrefersReducedMotion()

  return (
    <section className="about section" id="about" aria-labelledby="about-title">
      <div className="shell">
        <SectionHeader
          index="02"
          label="About"
          aside="Student / Builder / Learner"
        />

        <div className="about__lead">
          <div>
            <Reveal>
              <h2 className="display about__title" id="about-title">
                A student
                <br />
                who learns
                <br />
                by building<span className="accent-dot">.</span>
              </h2>
            </Reveal>
            <Reveal delay={90}>
              <p className="about__intro">{profile.bio}</p>
            </Reveal>
            <Reveal className="about__facts" delay={140}>
              <div className="about__education">
                <span className="about__facts-label">Education</span>
                <strong>{profile.education.institution}</strong>
                <span>{profile.education.program}</span>
                <span className="about__education-year">{profile.education.year}</span>
              </div>
              <ul className="about__stats">
                {profile.stats.map((stat) => (
                  <li key={stat.label}>
                    <strong>{stat.value}</strong>
                    <span>{stat.label}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal className="about__dial-wrap" delay={140}>
            <div className="about__dial" aria-hidden="true">
              <span className="about__dial-cross about__dial-cross--x" />
              <span className="about__dial-cross about__dial-cross--y" />
              <span className="about__dial-ring about__dial-ring--one" />
              <span className="about__dial-ring about__dial-ring--two" />
              <span className="about__dial-ring about__dial-ring--three" />
              <span className="about__dial-satellite" />
              <span className="about__dial-axis about__dial-axis--top">Learn</span>
              <span className="about__dial-axis about__dial-axis--right">Build</span>
              <span className="about__dial-axis about__dial-axis--bottom">Ship</span>
              <span className="about__dial-axis about__dial-axis--left">Explore</span>
              <span className="about__dial-core">
                <span>PS</span>
                <span className="about__dial-core-label">Building</span>
              </span>
            </div>
            <p className="about__dial-caption">Learning in public, shipping in the open.</p>
          </Reveal>
        </div>

        <div className="about__body">
          <Reveal className="about__statement">
            <p className="about__quote">“{profile.philosophy}”</p>
            <div className="about__interests">
              <span className="about__interests-label">Currently exploring</span>
              <ul>
                {profile.interests.map((interest) => (
                  <li key={interest}>{interest}</li>
                ))}
              </ul>
            </div>
          </Reveal>

          <div className="about__principles">
            {principles.map((principle, index) => {
              const isOpen = openCard === principle.index
              return (
                <Reveal key={principle.index} delay={index * 80}>
                  <article className={['principle', isOpen ? 'is-open' : ''].filter(Boolean).join(' ')}>
                    <button
                      type="button"
                      className="principle__trigger"
                      onClick={() => setOpenCard(isOpen ? null : principle.index)}
                      aria-expanded={isOpen}
                      aria-controls={`principle-${principle.index}`}
                    >
                      <span className="principle__index">{principle.index}</span>
                      <span className="principle__main">
                        <span className="principle__title">{principle.title}</span>
                        <span className="principle__summary">{principle.summary}</span>
                      </span>
                      <span className="principle__toggle" aria-hidden="true">
                        <span />
                        <span />
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          className="principle__detail"
                          id={`principle-${principle.index}`}
                          initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                        >
                          <p>{principle.detail}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </article>
                </Reveal>
              )
            })}
          </div>
        </div>

        <Reveal className="about__toolkit">
          <span className="about__toolkit-label">Working toolkit</span>
          <ul>
            <li>Python</li>
            <li>Flask</li>
            <li>HTML &amp; CSS</li>
            <li>JavaScript</li>
            <li>Local LLMs</li>
            <li>Git &amp; GitHub</li>
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
