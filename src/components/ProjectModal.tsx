import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import type { Project } from '../data/projects'
import { ProjectVisual } from './ProjectVisual'
import { useSmoothScroll } from '../hooks/useSmoothScroll'
import { ArrowRight, ArrowUpRight, CloseIcon, GithubIcon } from './Icons'

interface ProjectModalProps {
  project: Project
  position: number
  total: number
  onClose: () => void
  onNext: () => void
  onPrevious: () => void
}

export default function ProjectModal({
  project,
  position,
  total,
  onClose,
  onNext,
  onPrevious,
}: ProjectModalProps) {
  const { setLocked } = useSmoothScroll()
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setLocked(true)
    const previous = document.activeElement as HTMLElement | null
    const timer = window.setTimeout(() => closeRef.current?.focus(), 80)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key === 'ArrowRight') onNext()
      if (event.key === 'ArrowLeft') onPrevious()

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
  }, [onClose, onNext, onPrevious, setLocked])

  return createPortal(
    <div
      className="modal"
      role="presentation"
      data-lenis-prevent
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <motion.div
        className="modal__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        ref={panelRef}
        initial={{ opacity: 0, y: 36 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="modal__top">
          <span className="modal__eyebrow">
            Project {project.index} / {project.category}
          </span>
          <button
            type="button"
            className="modal__close"
            onClick={onClose}
            aria-label="Close project"
            ref={closeRef}
          >
            <CloseIcon />
          </button>
        </div>

        <div className="modal__visual">
          <ProjectVisual visual={project.visual} title={project.title} projectId={project.id} />
        </div>

        <div className="modal__content">
          <div className="modal__heading">
            <div>
              <span className="modal__sample">Built by Prasheel Shah</span>
              <h2 id="project-modal-title">{project.title}</h2>
            </div>
            <span className="modal__year">{project.year}</span>
          </div>

          <div className="modal__copy">
            <p className="modal__summary">{project.summary}</p>
            <p>{project.description}</p>
          </div>

          <div className="modal__meta">
            <div>
              <span className="modal__meta-label">Stack</span>
              <ul className="tech-list">
                {project.tech.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
              <span className="modal__meta-label modal__meta-label--spaced">Role</span>
              <p>Solo build · Design, code and shipping</p>
            </div>
            <div>
              <span className="modal__meta-label">What it does</span>
              <ul className="feature-list">
                {project.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="modal__actions">
            {project.demoUrl && (
              <a
                className="button button--glass"
                href={project.demoUrl}
                target="_blank"
                rel="noreferrer noopener"
              >
                <span>View live site</span>
                <span className="button__icon" aria-hidden="true">
                  <ArrowUpRight />
                </span>
              </a>
            )}
            <a
              className="button button--acid"
              href={project.codeUrl}
              target="_blank"
              rel="noreferrer noopener"
            >
              <GithubIcon className="button__glyph" />
              <span>View on GitHub</span>
              <span className="button__icon" aria-hidden="true">
                <ArrowUpRight />
              </span>
            </a>
            <button type="button" className="text-link" onClick={onClose}>
              <span>Back to projects</span>
              <ArrowRight />
            </button>
          </div>
        </div>

        <div className="modal__footer">
          <button type="button" className="modal__step" onClick={onPrevious}>
            <span aria-hidden="true">←</span>
            <span>Previous</span>
          </button>
          <span className="modal__count">
            {String(position + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
          <button type="button" className="modal__step" onClick={onNext}>
            <span>Next</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </motion.div>
    </div>,
    document.body,
  )
}
