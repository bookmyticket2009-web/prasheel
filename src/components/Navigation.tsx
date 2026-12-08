import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { Profile } from '../data/profile'
import { useActiveSection } from '../hooks/useActiveSection'
import { useSmoothScroll } from '../hooks/useSmoothScroll'
import { Magnetic } from './Magnetic'
import { CloseIcon, GithubIcon, MailIcon } from './Icons'

const SECTIONS = [
  { id: 'home', label: 'Home', index: '01' },
  { id: 'about', label: 'About', index: '02' },
  { id: 'projects', label: 'Projects', index: '03' },
  { id: 'learning', label: 'Learning', index: '04' },
  { id: 'skills', label: 'Skills', index: '05' },
  { id: 'contact', label: 'Contact', index: '06' },
]

const SECTION_IDS = SECTIONS.map((section) => section.id)

interface NavigationProps {
  profile: Profile
  mobile: boolean
}

export function Navigation({ profile, mobile }: NavigationProps) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const active = useActiveSection(SECTION_IDS, !menuOpen)
  const { scrollTo, setLocked } = useSmoothScroll()
  const progressRef = useRef<HTMLSpanElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      setScrolled(window.scrollY > 24)
      const max = document.documentElement.scrollHeight - window.innerHeight
      const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`
    }
    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => {
    if (!mobile) setMenuOpen(false)
  }, [mobile])

  useEffect(() => {
    setLocked(menuOpen)
    if (!menuOpen) return

    const previous = document.activeElement as HTMLElement | null
    const timer = window.setTimeout(() => closeButtonRef.current?.focus(), 80)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        return
      }
      if (event.key !== 'Tab') return
      const panel = panelRef.current
      if (!panel) return
      const focusable = panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)

    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('keydown', onKeyDown)
      setLocked(false)
      previous?.focus?.()
    }
  }, [menuOpen, setLocked])

  const navigate = (id: string) => {
    setMenuOpen(false)
    window.setTimeout(() => scrollTo(`#${id}`), 60)
  }

  return (
    <>
      <header className={['nav', scrolled ? 'is-scrolled' : ''].filter(Boolean).join(' ')}>
        <div className="nav__progress" aria-hidden="true">
          <span ref={progressRef} />
        </div>

        <div className="nav__inner">
          <button type="button" className="nav__mark" onClick={() => navigate('home')}>
            <span className="nav__mark-dot" aria-hidden="true" />
            {profile.mark}
          </button>

          <nav className="nav__links" aria-label="Primary">
            {SECTIONS.map((section) => (
              <button
                key={section.id}
                type="button"
                className={['nav__link', active === section.id ? 'is-active' : ''].filter(Boolean).join(' ')}
                onClick={() => navigate(section.id)}
                aria-current={active === section.id ? 'page' : undefined}
              >
                <span className="nav__link-index">{section.index}</span>
                <span className="nav__link-label">{section.label}</span>
              </button>
            ))}
          </nav>

          <div className="nav__tail">
            <Magnetic strength={0.18}>
              <button
                type="button"
                className="nav__cta"
                onClick={() => navigate('contact')}
              >
                <span className="status__dot status__dot--small" aria-hidden="true" />
                Let&apos;s talk
              </button>
            </Magnetic>
            <button
              ref={menuButtonRef}
              type="button"
              className="nav__menu-button"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="mobile-menu"
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            data-lenis-prevent
            initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
            exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
            ref={panelRef}
          >
            <div className="mobile-menu__top">
              <span className="mobile-menu__mark">{profile.mark}</span>
              <button
                type="button"
                className="mobile-menu__close"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                ref={closeButtonRef}
              >
                <CloseIcon />
              </button>
            </div>

            <nav className="mobile-menu__links" aria-label="Mobile primary">
              {SECTIONS.map((section, index) => (
                <motion.button
                  key={section.id}
                  type="button"
                  className={['mobile-menu__link', active === section.id ? 'is-active' : ''].filter(Boolean).join(' ')}
                  onClick={() => navigate(section.id)}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 + index * 0.055, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  <span className="mobile-menu__index">{section.index}</span>
                  <span>{section.label}</span>
                </motion.button>
              ))}
            </nav>

            <div className="mobile-menu__foot">
              <a href={`mailto:${profile.email}`} className="mobile-menu__email">
                {profile.email}
              </a>
              <div className="mobile-menu__socials">
                {profile.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target={social.href.startsWith('http') ? '_blank' : undefined}
                    rel={social.href.startsWith('http') ? 'noreferrer noopener' : undefined}
                    aria-label={social.label}
                  >
                    {social.label === 'GitHub' ? <GithubIcon /> : <MailIcon />}
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
