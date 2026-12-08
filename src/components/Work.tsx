import { lazy, Suspense, useCallback, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { projects } from '../data/projects'
import { profile } from '../data/profile'
import { SectionHeader } from './SectionHeader'
import { Reveal } from './Reveal'
import { ProjectVisual } from './ProjectVisual'
import { ArrowUpRight } from './Icons'

const ProjectModal = lazy(() => import('./ProjectModal'))

export function Work() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const close = useCallback(() => setActiveIndex(null), [])
  const next = useCallback(
    () => setActiveIndex((current) => (current === null ? 0 : (current + 1) % projects.length)),
    [],
  )
  const previous = useCallback(
    () =>
      setActiveIndex((current) =>
        current === null ? projects.length - 1 : (current - 1 + projects.length) % projects.length,
      ),
    [],
  )

  return (
    <section className="work section" id="projects" aria-labelledby="work-title">
      <div className="shell">
        <SectionHeader index="03" label="Projects" aside="Three real builds" />

        <div className="work__intro">
          <Reveal>
            <h2 className="display work__title" id="work-title">
              Things
              <br />
              I&apos;ve built<span className="accent-dot">.</span>
            </h2>
          </Reveal>
          <Reveal className="work__intro-copy" delay={90}>
            <p>
              Three projects, three different problems. An on-device AI assistant, a bakery
              storefront, and a live ordering system for a real street-food business.
            </p>
            <p className="work__disclaimer">
              Every build below solves a real problem — two for actual businesses, one for everyday
              use on a phone.
            </p>
          </Reveal>
        </div>

        <div className="work__list">
          {projects.map((project, index) => (
            <Reveal
              as="article"
              key={project.id}
              className={`project project--${index + 1}`}
            >
              <button
                type="button"
                className="project__visual-button"
                onClick={() => setActiveIndex(index)}
                aria-label={`View ${project.title} case study`}
                data-cursor="view"
              >
                <ProjectVisual visual={project.visual} title={project.title} projectId={project.id} />
                <span className="project__hover-label">View case</span>
              </button>

              <div className="project__info">
                <div className="project__meta">
                  <span className="project__index">{project.index}</span>
                  <span>{project.category}</span>
                  <span className="project__year">{project.year}</span>
                </div>

                <div className="project__title-row">
                  <h3 className="project__title">{project.title}</h3>
                  {project.demoUrl && (
                    <span className="project__sample">Live</span>
                  )}
                </div>

                <p className="project__summary">{project.summary}</p>

                <ul className="tech-list" aria-label={`${project.title} technologies`}>
                  {project.tech.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>

                <button type="button" className="text-link" onClick={() => setActiveIndex(index)}>
                  <span>View project</span>
                  <ArrowUpRight />
                </button>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="work__outro">
          <span>More experiments live on GitHub.</span>
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer noopener"
            className="text-link"
          >
            <span>Follow the build log</span>
            <ArrowUpRight />
          </a>
        </Reveal>
      </div>

      <AnimatePresence>
        {activeIndex !== null && (
          <Suspense
            fallback={
              <div className="modal-shell" role="status">
                Loading case study…
              </div>
            }
          >
            <ProjectModal
              project={projects[activeIndex]}
              position={activeIndex}
              total={projects.length}
              onClose={close}
              onNext={next}
              onPrevious={previous}
            />
          </Suspense>
        )}
      </AnimatePresence>
    </section>
  )
}
