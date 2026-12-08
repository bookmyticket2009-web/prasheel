import { certificate, courses, learningSteps } from '../data/learning'
import { SectionHeader } from './SectionHeader'
import { Reveal } from './Reveal'
import { ArrowUpRight } from './Icons'

export function Learning() {
  return (
    <section className="learning section" id="learning" aria-labelledby="learning-title">
      <div className="shell">
        <SectionHeader index="04" label="Learning" aside="Always levelling up" />

        <div className="learning__intro">
          <Reveal>
            <h2 className="display learning__title" id="learning-title">
              Always
              <br />
              levelling up<span className="accent-dot">.</span>
            </h2>
          </Reveal>
          <Reveal className="learning__intro-copy" delay={90}>
            <p>
              Courses that back up what I build. If a project needs a new skill, the course
              comes first — then the build proves it stuck.
            </p>
          </Reveal>
        </div>

        <div className="learning__grid">
          <Reveal className="certificate" delay={80}>
            <div className="certificate__top">
              <span className="certificate__badge">Google AI</span>
              <span className="certificate__status">
                <span className="status__dot status__dot--small" aria-hidden="true" />
                {certificate.status}
              </span>
            </div>

            <div className="certificate__mark" aria-hidden="true">
              <span className="certificate__ring" />
              <span className="certificate__ring certificate__ring--two" />
              <span className="certificate__glyph">AI</span>
            </div>

            <div className="certificate__body">
              <span className="certificate__type">{certificate.type}</span>
              <h3 className="certificate__title">{certificate.title}</h3>
              <span className="certificate__provider">Completed on {certificate.provider}</span>
              <ul className="certificate__topics">
                {certificate.topics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
            </div>

            <div className="certificate__foot">
              <span>Verified course track</span>
              <a
                href={certificate.verifyUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="text-link"
                aria-label="Verify certificate on Coursera"
              >
                <span>Verify on Coursera</span>
                <ArrowUpRight />
              </a>
            </div>
          </Reveal>

          <Reveal className="learning__courses" delay={140}>
            <div className="learning__courses-head">
              <span>Courses</span>
              <span>{String(courses.length).padStart(2, '0')} total</span>
            </div>
            <ul>
              {courses.map((course, index) => (
                <li key={course.title} className="course-row">
                  <span className="course-row__index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="course-row__main">
                    <strong>{course.title}</strong>
                    <span>{course.provider}</span>
                  </span>
                  {course.verifyUrl ? (
                    <a
                      href={course.verifyUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="course-row__status course-row__link"
                      aria-label={`Verify ${course.title} certificate`}
                    >
                      {course.status} · Verify
                    </a>
                  ) : (
                    <span className="course-row__status">{course.status}</span>
                  )}
                </li>
              ))}
            </ul>
            <p className="learning__note">Multi-course mode · in progress</p>
          </Reveal>
        </div>

        <Reveal className="learning__process" delay={80}>
          {learningSteps.map((step, index) => (
            <div className="learning-step" key={step.index}>
              <span className="learning-step__index">{step.index}</span>
              <span className="learning-step__label">{step.label}</span>
              <span className="learning-step__detail">{step.detail}</span>
              {index < learningSteps.length - 1 && (
                <span className="learning-step__arrow" aria-hidden="true">
                  →
                </span>
              )}
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  )
}