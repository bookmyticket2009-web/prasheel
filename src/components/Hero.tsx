import { motion } from 'framer-motion'
import type { Profile } from '../data/profile'
import { Magnetic } from './Magnetic'
import { ArrowDown, ArrowUpRight } from './Icons'
import { HeroCanvas } from './HeroCanvas'
import { usePrefersReducedMotion } from '../hooks/useMediaQuery'

interface HeroProps {
  visible: boolean
  profile: Profile
  webgl: boolean
  onSceneReady: () => void
  onSceneError: (message: string) => void
  compact: boolean
  highQuality: boolean
  scrollTo: (target: string) => void
  sceneKey: number
}

export function Hero({
  visible,
  profile,
  webgl,
  onSceneReady,
  onSceneError,
  compact,
  highQuality,
  scrollTo,
  sceneKey,
}: HeroProps) {
  const reducedMotion = usePrefersReducedMotion()
  const animate = visible && !reducedMotion

  const line = {
    hidden: { y: '112%' },
    show: (delay: number) => ({
      y: '0%',
      transition: { duration: 1.05, delay, ease: [0.16, 1, 0.3, 1] as const },
    }),
  }

  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      {webgl ? (
        <HeroCanvas
          key={sceneKey}
          reducedMotion={reducedMotion}
          compact={compact}
          highQuality={highQuality}
          onReady={onSceneReady}
          onError={onSceneError}
        />
      ) : (
        <div className="hero__static" aria-hidden="true">
          <div className="hero__static-stars" />
          <div className="hero__static-orbit">
            <span className="hero__static-core" />
            <span className="hero__static-ring hero__static-ring--one" />
            <span className="hero__static-ring hero__static-ring--two" />
            <span className="hero__static-ring hero__static-ring--three" />
          </div>
        </div>
      )}

      <div className="hero__scrim" aria-hidden="true" />

      <div className="shell hero__shell">
        <div className="hero__meta">
          <span className="status">
            <span className="status__dot" aria-hidden="true" />
            {profile.availability}
          </span>
          <span className="hero__meta-right">
            Portfolio / {profile.year}
            {!webgl && <span className="hero__static-note">Static mode · WebGL unavailable</span>}
          </span>
        </div>

        <div className="hero__body">
          <h1
            className="hero__title"
            id="hero-title"
            aria-label="Hi, I'm Prasheel Shah. I build things that work."
          >
            <span className="hero__line">
              <motion.span
                className="hero__line-inner"
                variants={line}
                custom={0.12}
                initial={animate ? 'hidden' : false}
                animate={animate ? 'show' : false}
              >
                Hi, I&apos;m
              </motion.span>
            </span>
            <span className="hero__line hero__line--offset">
              <motion.span
                className="hero__line-inner"
                variants={line}
                custom={0.22}
                initial={animate ? 'hidden' : false}
                animate={animate ? 'show' : false}
              >
                Prasheel Shah<span className="hero__period">.</span>
              </motion.span>
            </span>
            <motion.span
              className="hero__limits"
              initial={animate ? { opacity: 0, y: 18 } : false}
              animate={animate ? { opacity: 1, y: 0 } : false}
              transition={{ duration: 0.9, delay: 0.62, ease: [0.16, 1, 0.3, 1] }}
            >
              {profile.tagline}
            </motion.span>
          </h1>

          <motion.div
            className="hero__lower"
            initial={animate ? { opacity: 0, y: 24 } : false}
            animate={animate ? { opacity: 1, y: 0 } : false}
            transition={{ duration: 0.9, delay: 0.74, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="hero__sub">
              Diploma CSE student at LJ Polytechnic.
              <br />
              I turn curiosity into shipped products.
            </p>

            <div className="hero__actions">
              <Magnetic>
                <button
                  type="button"
                  className="button button--acid"
                  onClick={() => scrollTo('#projects')}
                >
                  <span>See my projects</span>
                  <span className="button__icon" aria-hidden="true">
                    <ArrowUpRight />
                  </span>
                </button>
              </Magnetic>
              <Magnetic strength={0.2}>
                <button
                  type="button"
                  className="button button--glass"
                  onClick={() => scrollTo('#contact')}
                >
                  <span>Get in touch</span>
                  <span className="button__icon" aria-hidden="true">
                    <ArrowUpRight />
                  </span>
                </button>
              </Magnetic>
            </div>
          </motion.div>
        </div>

        <div className="hero__bottom">
          <button type="button" className="scroll-cue" onClick={() => scrollTo('#about')}>
            <span className="scroll-cue__track" aria-hidden="true">
              <span />
            </span>
            <span>Scroll to explore</span>
            <ArrowDown className="scroll-cue__arrow" />
          </button>

          <div className="hero__coords" aria-hidden="true">
            <span>Local AI</span>
            <span>Full-stack</span>
            <span>Real systems</span>
          </div>
        </div>
      </div>

      <div className="hero__side-label" aria-hidden="true">
        <span>Open to internships</span>
      </div>
    </section>
  )
}
