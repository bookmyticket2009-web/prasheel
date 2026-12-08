import { useState } from 'react'
import { skills } from '../data/skills'
import { SectionHeader } from './SectionHeader'
import { Reveal } from './Reveal'

export function Skills() {
  const [selectedIndex, setSelectedIndex] = useState(4)
  const [previewIndex, setPreviewIndex] = useState<number | null>(null)
  const displayedIndex = previewIndex ?? selectedIndex
  const displayed = skills[displayedIndex]
  const total = String(skills.length).padStart(2, '0')

  const select = (index: number) => {
    setSelectedIndex(index)
    setPreviewIndex(null)
  }

  return (
    <section className="skills section" id="skills" aria-labelledby="skills-title">
      <div className="shell">
        <SectionHeader index="05" label="Skills" aside="10 disciplines" />

        <div className="skills__intro">
          <Reveal>
            <h2 className="display skills__title" id="skills-title">
              Tools
              <br />
              of the craft<span className="accent-dot">.</span>
            </h2>
          </Reveal>
          <Reveal className="skills__intro-copy" delay={90}>
            <p>
              A connected toolkit, not a checklist. Select a node to see where each technology
              fits into the work.
            </p>
          </Reveal>
        </div>

        <div className="skills__stage">
          <Reveal className="skills__constellation-wrap">
            <div className="skills__constellation">
              <div className="skills__ambient" aria-hidden="true" />
              <svg
                className="skills__wires"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <circle cx="50" cy="50" r="21" />
                <circle cx="50" cy="50" r="33" />
                <circle cx="50" cy="50" r="43" />
                {skills.map((skill, index) => (
                  <line
                    key={skill.name}
                    x1="50"
                    y1="50"
                    x2={skill.x}
                    y2={skill.y}
                    className={index === displayedIndex ? 'is-active' : ''}
                  />
                ))}
              </svg>

              <span className="skills__core" aria-hidden="true">
                <span className="skills__core-pulse" />
                <span className="skills__core-abbr">{displayed.short}</span>
                <span className="skills__core-label">Core</span>
              </span>

              {skills.map((skill, index) => (
                <button
                  key={skill.name}
                  type="button"
                  className={[
                    'skill-node',
                    index === selectedIndex ? 'is-selected' : '',
                    index === displayedIndex ? 'is-previewed' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  style={{ left: `${skill.x}%`, top: `${skill.y}%` }}
                  onClick={() => select(index)}
                  onMouseEnter={() => setPreviewIndex(index)}
                  onMouseLeave={() => setPreviewIndex(null)}
                  onFocus={() => setPreviewIndex(index)}
                  onBlur={() => setPreviewIndex(null)}
                  aria-pressed={index === selectedIndex}
                  aria-label={`${skill.name} — ${skill.category}`}
                >
                  <span className="skill-node__dot" aria-hidden="true" />
                  <span className="skill-node__label">{skill.name}</span>
                </button>
              ))}

              <span className="skills__axis skills__axis--top" aria-hidden="true">Creative</span>
              <span className="skills__axis skills__axis--bottom" aria-hidden="true">Interface</span>
            </div>
            <p className="skills__hint">
              <span aria-hidden="true">＋</span> Hover to preview, click to pin
            </p>
          </Reveal>

          <Reveal className="skills__detail-wrap" delay={110}>
            <div className="skills__detail" aria-live="polite">
              <div className="skills__detail-top">
                <span className="skills__detail-category">{displayed.category}</span>
                <span className="skills__detail-index">
                  {String(displayedIndex + 1).padStart(2, '0')} / {total}
                </span>
              </div>
              <h3 key={displayed.name} className="skills__detail-name">
                {displayed.name}
              </h3>
              <p key={displayed.description} className="skills__detail-copy">
                {displayed.description}
              </p>
              <div className="skills__detail-rule" aria-hidden="true">
                <span style={{ width: `${((displayedIndex + 1) / skills.length) * 100}%` }} />
              </div>
              <div className="skills__detail-foot">
                <span>Selected discipline</span>
                <span>{displayed.short}</span>
              </div>
            </div>

            <div className="skills__grid" aria-label="All skills">
              {skills.map((skill, index) => (
                <button
                  key={skill.name}
                  type="button"
                  className={[
                    'skills__grid-item',
                    index === selectedIndex ? 'is-selected' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => select(index)}
                  aria-pressed={index === selectedIndex}
                >
                  <span className="skills__grid-dot" aria-hidden="true" />
                  <span>{skill.name}</span>
                </button>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
