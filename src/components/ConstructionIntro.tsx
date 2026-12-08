/**
 * CONSTRUCTION INTRO
 *
 * The real portfolio is mounted underneath, hidden element by element. This
 * overlay scrolls through the actual page, measures real DOM rectangles and
 * instructs the cursor engine to draw each element. As a task finishes, the
 * real element is revealed — the website is genuinely assembled on screen.
 */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useSmoothScroll } from '../hooks/useSmoothScroll'
import ConstructionCanvas from './ConstructionCanvas'
import type { BuildColor, BuildKind, BuildPoint, BuildTask } from './ConstructionCanvas'

interface ConstructionIntroProps {
  onDone: () => void
}

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

interface ScrollTarget {
  selector?: string
  offset?: number
  align?: 'top' | 'center'
}

interface TargetSpec {
  key: string
  kind: BuildKind
  color: BuildColor
  label: string
  selector?: string
  resolve?: () => Rect | null
  reveal?: string
  /** Type the element's real text as the cursor traces it. */
  type?: boolean
}

interface Shot {
  id: string
  label: string
  step: number
  duration: number
  scroll?: ScrollTarget
  targets: TargetSpec[]
}

const TOTAL_STEPS = 8

/**
 * Live typewriter reveal for headline text. Flip this to false to restore the
 * original outline-only build without touching anything else.
 */
const TYPE_LIVE_TEXT = true

/**
 * Pace multiplier per build slide. Values above 1 slow the scroll glide, the
 * pauses and the stroke drawing for that slide. The dense sections (Projects,
 * Learning, Skills) were moving too quickly to read, so they run slower.
 * Set a value back to 1 (or remove it) to restore the original speed.
 */
const SLIDE_PACE: Record<string, number> = {
  'projects-lead': 1.7,
  'project-2': 1.7,
  'project-3': 1.7,
  learning: 1.7,
  skills: 1.7,
}

/**
 * Every element that participates in the build. Hidden until its stage draws
 * it, then revealed with `.is-built`. Keep in sync with the shot targets below.
 */
const REVEAL_SELECTORS = [
  'header.nav',
  '.nav__mark',
  '.nav__links',
  '.nav__tail',
  '.hero__canvas',
  '.hero__static',
  '.hero__meta',
  '.hero__line',
  '.hero__limits',
  '.hero__lower',
  '.hero__bottom',
  '.hero__side-label',
  '#about .section-head',
  '.about__title',
  '.about__intro',
  '.about__facts',
  '.about__dial-wrap',
  '.about__statement',
  '.about__principles',
  '.about__toolkit',
  '#projects .section-head',
  '.work__title',
  '.work__intro-copy',
  '.project--1',
  '.project--2',
  '.project--3',
  '.work__outro',
  '#learning .section-head',
  '.learning__title',
  '.certificate',
  '.learning__courses',
  '.learning__process',
  '#skills .section-head',
  '.skills__title',
  '.skills__constellation-wrap',
  '.skills__detail-wrap',
  '#contact .section-head',
  '.contact__title',
  '.contact__lead-aside',
  '.contact__email-row',
  '.contact__socials',
  '.contact__foot',
  '.footer',
]

const SHOTS: Shot[] = [
  {
    id: 'foundation',
    label: 'Foundation',
    step: 1,
    duration: 850,
    targets: [
      {
        key: 'frame',
        kind: 'brackets',
        color: 'white',
        label: 'FRAME',
        resolve: () => ({ x: 14, y: 14, w: window.innerWidth - 28, h: window.innerHeight - 28 }),
      },
      {
        key: 'datum',
        kind: 'line',
        color: 'acid',
        label: 'DATUM',
        resolve: () => ({ x: 0, y: 72, w: window.innerWidth, h: 1 }),
      },
      {
        key: 'axis',
        kind: 'vline',
        color: 'cyan',
        label: 'AXIS',
        resolve: () => ({ x: window.innerWidth / 2, y: 0, w: 1, h: window.innerHeight }),
      },
      {
        key: 'guide',
        kind: 'brackets',
        color: 'white',
        label: 'GUIDE',
        selector: '.hero__shell',
      },
    ],
  },
  {
    id: 'nav',
    label: 'Navigation',
    step: 2,
    duration: 750,
    scroll: { offset: 0 },
    targets: [
      {
        key: 'nav-frame',
        kind: 'line',
        color: 'white',
        label: 'NAV',
        selector: '.nav__inner',
        reveal: 'header.nav',
      },
      {
        key: 'nav-mark',
        kind: 'text',
        color: 'acid',
        label: 'MARK',
        selector: '.nav__mark',
        reveal: '.nav__mark',
      },
      {
        key: 'nav-links',
        kind: 'brackets',
        color: 'cyan',
        label: 'LINKS',
        selector: '.nav__links',
        reveal: '.nav__links',
      },
      {
        key: 'nav-tail',
        kind: 'brackets',
        color: 'acid',
        label: 'CTA',
        selector: '.nav__tail',
        reveal: '.nav__tail',
      },
    ],
  },
  {
    id: 'hero',
    label: 'Hero',
    step: 3,
    duration: 1850,
    scroll: { offset: 0 },
    targets: [
      {
        key: 'hero-meta',
        kind: 'brackets',
        color: 'white',
        label: 'META',
        selector: '.hero__meta',
        reveal: '.hero__meta',
      },
      {
        key: 'hero-line-1',
        kind: 'text',
        color: 'cyan',
        label: 'TYPE',
        selector: '.hero__line:nth-of-type(1)',
        reveal: '.hero__line:nth-of-type(1)',
        type: true,
      },
      {
        key: 'hero-line-2',
        kind: 'text',
        color: 'acid',
        label: 'TYPE',
        selector: '.hero__line:nth-of-type(2)',
        reveal: '.hero__line:nth-of-type(2)',
        type: true,
      },
      {
        key: 'hero-limits',
        kind: 'text',
        color: 'white',
        label: 'TYPE',
        selector: '.hero__limits',
        reveal: '.hero__limits',
        type: true,
      },
      {
        key: 'hero-lower',
        kind: 'brackets',
        color: 'cyan',
        label: 'LAYOUT',
        selector: '.hero__lower',
        reveal: '.hero__lower',
      },
      {
        key: 'hero-scene',
        kind: 'orbit',
        color: 'acid',
        label: 'SCENE',
        resolve: () => {
          const element = document.querySelector<HTMLElement>('.hero__canvas, .hero__static')
          const rect = element?.getBoundingClientRect()
          if (!rect) return null
          const size = Math.min(window.innerWidth * 0.62, window.innerHeight * 0.82)
          const cx = rect.left + rect.width * 0.68
          const cy = rect.top + rect.height * 0.48
          return { x: cx - size / 2, y: cy - size / 2, w: size, h: size }
        },
        reveal: '.hero__canvas, .hero__static',
      },
    ],
  },
  {
    id: 'about-lead',
    label: 'About',
    step: 4,
    duration: 900,
    scroll: { selector: '#about', offset: -16 },
    targets: [
      {
        key: 'about-head',
        kind: 'line',
        color: 'acid',
        label: 'SECTION',
        selector: '#about .section-head',
        reveal: '#about .section-head',
      },
      {
        key: 'about-title',
        kind: 'brackets',
        color: 'white',
        label: 'TYPE',
        selector: '.about__title',
        reveal: '.about__title',
        type: true,
      },
      {
        key: 'about-intro',
        kind: 'text',
        color: 'cyan',
        label: 'COPY',
        selector: '.about__intro',
        reveal: '.about__intro',
      },
      {
        key: 'about-dial',
        kind: 'orbit',
        color: 'acid',
        label: 'DIAL',
        selector: '.about__dial-wrap',
        reveal: '.about__dial-wrap',
      },
    ],
  },
  {
    id: 'about-body',
    label: 'About · details',
    step: 4,
    duration: 900,
    scroll: { selector: '.about__body', offset: -110 },
    targets: [
      {
        key: 'facts',
        kind: 'brackets',
        color: 'cyan',
        label: 'FACTS',
        selector: '.about__facts',
        reveal: '.about__facts',
      },
      {
        key: 'statement',
        kind: 'brackets',
        color: 'white',
        label: 'QUOTE',
        selector: '.about__statement',
        reveal: '.about__statement',
      },
      {
        key: 'principles',
        kind: 'brackets',
        color: 'acid',
        label: 'RULES',
        selector: '.about__principles',
        reveal: '.about__principles',
      },
      {
        key: 'toolkit',
        kind: 'line',
        color: 'cyan',
        label: 'STACK',
        selector: '.about__toolkit',
        reveal: '.about__toolkit',
      },
    ],
  },
  {
    id: 'projects-lead',
    label: 'Projects',
    step: 5,
    duration: 950,
    scroll: { selector: '#projects', offset: -16 },
    targets: [
      {
        key: 'projects-head',
        kind: 'line',
        color: 'acid',
        label: 'SECTION',
        selector: '#projects .section-head',
        reveal: '#projects .section-head',
      },
      {
        key: 'projects-title',
        kind: 'brackets',
        color: 'white',
        label: 'TYPE',
        selector: '.work__title',
        reveal: '.work__title',
        type: true,
      },
      {
        key: 'projects-copy',
        kind: 'text',
        color: 'cyan',
        label: 'COPY',
        selector: '.work__intro-copy',
        reveal: '.work__intro-copy',
      },
      {
        key: 'project-1',
        kind: 'brackets',
        color: 'acid',
        label: 'EDITH',
        selector: '.project--1',
        reveal: '.project--1',
      },
    ],
  },
  {
    id: 'project-2',
    label: 'Projects · Little Hearthe',
    step: 5,
    duration: 700,
    scroll: { selector: '.project--2', align: 'center' },
    targets: [
      {
        key: 'project-2-frame',
        kind: 'brackets',
        color: 'amber',
        label: 'HEARTHE',
        selector: '.project--2',
        reveal: '.project--2',
      },
    ],
  },
  {
    id: 'project-3',
    label: 'Projects · Steam Squad',
    step: 5,
    duration: 750,
    scroll: { selector: '.project--3', align: 'center' },
    targets: [
      {
        key: 'project-3-frame',
        kind: 'brackets',
        color: 'acid',
        label: 'STEAM',
        selector: '.project--3',
        reveal: '.project--3',
      },
      {
        key: 'projects-outro',
        kind: 'brackets',
        color: 'cyan',
        label: 'LOG',
        selector: '.work__outro',
        reveal: '.work__outro',
      },
    ],
  },
  {
    id: 'learning',
    label: 'Learning',
    step: 6,
    duration: 1000,
    scroll: { selector: '#learning', offset: -16 },
    targets: [
      {
        key: 'learning-head',
        kind: 'line',
        color: 'acid',
        label: 'SECTION',
        selector: '#learning .section-head',
        reveal: '#learning .section-head',
      },
      {
        key: 'learning-title',
        kind: 'brackets',
        color: 'white',
        label: 'TYPE',
        selector: '.learning__title',
        reveal: '.learning__title',
        type: true,
      },
      {
        key: 'certificate',
        kind: 'brackets',
        color: 'acid',
        label: 'CERT',
        selector: '.certificate',
        reveal: '.certificate',
      },
      {
        key: 'courses',
        kind: 'brackets',
        color: 'cyan',
        label: 'TRACKS',
        selector: '.learning__courses',
        reveal: '.learning__courses',
      },
      {
        key: 'learning-process',
        kind: 'line',
        color: 'white',
        label: 'FLOW',
        selector: '.learning__process',
        reveal: '.learning__process',
      },
    ],
  },
  {
    id: 'skills',
    label: 'Skills',
    step: 7,
    duration: 950,
    scroll: { selector: '#skills', offset: -16 },
    targets: [
      {
        key: 'skills-head',
        kind: 'line',
        color: 'acid',
        label: 'SECTION',
        selector: '#skills .section-head',
        reveal: '#skills .section-head',
      },
      {
        key: 'skills-title',
        kind: 'brackets',
        color: 'white',
        label: 'TYPE',
        selector: '.skills__title',
        reveal: '.skills__title',
        type: true,
      },
      {
        key: 'constellation',
        kind: 'orbit',
        color: 'cyan',
        label: 'NODES',
        selector: '.skills__constellation-wrap',
        reveal: '.skills__constellation-wrap',
      },
      {
        key: 'skills-detail',
        kind: 'brackets',
        color: 'acid',
        label: 'PANEL',
        selector: '.skills__detail-wrap',
        reveal: '.skills__detail-wrap',
      },
    ],
  },
  {
    id: 'contact',
    label: 'Contact',
    step: 8,
    duration: 1100,
    scroll: { selector: '#contact', offset: -16 },
    targets: [
      {
        key: 'contact-head',
        kind: 'line',
        color: 'acid',
        label: 'SECTION',
        selector: '#contact .section-head',
        reveal: '#contact .section-head',
      },
      {
        key: 'contact-title',
        kind: 'brackets',
        color: 'white',
        label: 'TYPE',
        selector: '.contact__title',
        reveal: '.contact__title',
        type: true,
      },
      {
        key: 'contact-aside',
        kind: 'text',
        color: 'cyan',
        label: 'COPY',
        selector: '.contact__lead-aside',
        reveal: '.contact__lead-aside',
      },
      {
        key: 'contact-email',
        kind: 'brackets',
        color: 'acid',
        label: 'MAIL',
        selector: '.contact__email-row',
        reveal: '.contact__email-row',
      },
      {
        key: 'contact-socials',
        kind: 'brackets',
        color: 'white',
        label: 'LINKS',
        selector: '.contact__socials',
        reveal: '.contact__socials',
      },
    ],
  },
]

/* ---------- Geometry ---------- */

function rectOf(selector: string): Rect | null {
  const element = document.querySelector<HTMLElement>(selector)
  if (!element) return null
  const rect = element.getBoundingClientRect()
  if (rect.width < 8 || rect.height < 8) return null
  return { x: rect.left, y: rect.top, w: rect.width, h: rect.height }
}

function framePaths(rect: Rect): BuildPoint[][] {
  const inset = 2
  const x1 = rect.x + inset
  const y1 = rect.y + inset
  const x2 = rect.x + rect.w - inset
  const y2 = rect.y + rect.h - inset
  return [
    [
      { x: x1, y: y1 },
      { x: x2, y: y1 },
      { x: x2, y: y2 },
      { x: x1, y: y2 },
      { x: x1, y: y1 },
    ],
  ]
}

function bracketPaths(rect: Rect): BuildPoint[][] {
  const size = Math.max(10, Math.min(30, rect.w * 0.18, rect.h * 0.35))
  const x1 = rect.x + 2
  const y1 = rect.y + 2
  const x2 = rect.x + rect.w - 2
  const y2 = rect.y + rect.h - 2
  return [
    [
      { x: x1, y: y1 + size },
      { x: x1, y: y1 },
      { x: x1 + size, y: y1 },
    ],
    [
      { x: x2 - size, y: y1 },
      { x: x2, y: y1 },
      { x: x2, y: y1 + size },
    ],
    [
      { x: x2, y: y2 - size },
      { x: x2, y: y2 },
      { x: x2 - size, y: y2 },
    ],
    [
      { x: x1 + size, y: y2 },
      { x: x1, y: y2 },
      { x: x1, y: y2 - size },
    ],
  ]
}

function textPaths(rect: Rect): BuildPoint[][] {
  if (rect.h > rect.w * 0.9) {
    // Tall blocks read better with a frame.
    return framePaths(rect)
  }
  const baseline = rect.y + rect.h * 0.96
  return [
    [
      { x: rect.x, y: baseline - 2 },
      { x: rect.x + rect.w * 0.34, y: baseline },
      { x: rect.x + rect.w * 0.68, y: baseline - 3 },
      { x: rect.x + rect.w, y: baseline },
    ],
  ]
}

function linePaths(rect: Rect): BuildPoint[][] {
  const y = rect.y + rect.h
  return [
    [
      { x: rect.x, y },
      { x: rect.x + rect.w, y },
    ],
  ]
}

function vlinePaths(rect: Rect): BuildPoint[][] {
  const x = rect.x + rect.w / 2
  return [
    [
      { x, y: rect.y },
      { x, y: rect.y + rect.h },
    ],
  ]
}

function orbitPaths(rect: Rect): BuildPoint[][] {
  const cx = rect.x + rect.w / 2
  const cy = rect.y + rect.h / 2
  const radiusX = rect.w / 2 - 2
  const radiusY = rect.h / 2 - 2
  const steps = 42
  const points: BuildPoint[] = []
  for (let index = 0; index <= steps; index += 1) {
    const angle = -Math.PI / 2 + (index / steps) * Math.PI * 2
    points.push({
      x: cx + Math.cos(angle) * radiusX,
      y: cy + Math.sin(angle) * radiusY,
    })
  }
  return [points]
}

function pathsFor(kind: BuildKind, rect: Rect): BuildPoint[][] {
  switch (kind) {
    case 'frame':
      return framePaths(rect)
    case 'brackets':
      return bracketPaths(rect)
    case 'text':
      return textPaths(rect)
    case 'line':
      return linePaths(rect)
    case 'vline':
      return vlinePaths(rect)
    case 'orbit':
      return orbitPaths(rect)
    default:
      return framePaths(rect)
  }
}

/* ---------- Component ---------- */

interface Typer {
  element: HTMLElement
  original: string
  text: string
  startAt: number
  duration: number
  frame: number
  done: boolean
  started: boolean
}

export default function ConstructionIntro({ onDone }: ConstructionIntroProps) {
  const { setPaused } = useSmoothScroll()
  const [tasks, setTasks] = useState<BuildTask[]>([])
  const [stage, setStage] = useState({ step: 1, label: 'Foundation' })
  const [complete, setComplete] = useState(false)
  const [veiled, setVeiled] = useState(false)
  const [finishing, setFinishing] = useState(false)
  const [drawing, setDrawing] = useState(false)
  const [slide, setSlide] = useState(1)
  const [totalSlides, setTotalSlides] = useState(1)

  const progressRef = useRef<HTMLSpanElement>(null)
  const timersRef = useRef<number[]>([])
  const doneRef = useRef(false)
  const onDoneRef = useRef(onDone)

  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  const scheduleTimer = useCallback((callback: () => void, delay: number) => {
    const timer = window.setTimeout(callback, delay)
    timersRef.current.push(timer)
    return timer
  }, [])

  useLayoutEffect(() => {
    const html = document.documentElement
    const site = document.querySelector<HTMLElement>('.site')
    const hidden = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTORS.join(',')))

    html.classList.add('intro-active')
    site?.setAttribute('inert', '')
    hidden.forEach((element) => element.classList.add('build-item'))

    // The build owns its own reveal timing. Mark every scroll-reveal wrapper so
    // nothing disappears when the intro classes are removed at the end.
    document.querySelectorAll<HTMLElement>('.site .reveal').forEach((element) => {
      element.classList.add('is-visible')
    })

    const previousBehavior = html.style.scrollBehavior
    html.style.scrollBehavior = 'auto'
    setPaused(true)

    let cancelled = false
    let surfaceFrame = 0
    let slideFrame = 0
    const pendingWaits = new Map<number, () => void>()

    const wait = (delay: number) =>
      new Promise<void>((resolve) => {
        const timer = window.setTimeout(() => {
          pendingWaits.delete(timer)
          resolve()
        }, delay)
        pendingWaits.set(timer, resolve)
      })

    const flushWaits = () => {
      pendingWaits.forEach((resolve, timer) => {
        window.clearTimeout(timer)
        resolve()
      })
      pendingWaits.clear()
    }

    const targetScroll = (target: ScrollTarget = {}, shots?: Shot[]) => {
      let y = 0

      // Frame the complete set of elements being built, not merely the section
      // wrapper. Section padding can otherwise leave the actual targets split
      // across the viewport (or partly below it) during the construction pass.
      const targetRects = shots?.flatMap((shot) =>
        shot.targets.flatMap((item) => {
          const rect = item.resolve
            ? item.resolve()
            : item.selector
              ? rectOf(item.selector)
              : null
          return rect && rect.h > 0 ? [rect] : []
        }),
      ) ?? []

      if (targetRects.length) {
        const top = Math.min(...targetRects.map((rect) => rect.y))
        const bottom = Math.max(...targetRects.map((rect) => rect.y + rect.h))
        const groupHeight = bottom - top

        // Keep the group clear of the HUD band at the top and the footer row at
        // the bottom. Previously the group was only centred, so tall sections
        // (Learning, Projects) rode up under the HUD and their headings were
        // cut off. Measure the real HUD/footer so mobile's wrapped HUD is handled.
        const hud = document.querySelector<HTMLElement>('.construction__hud')
        const foot = document.querySelector<HTMLElement>('.construction__foot')
        const topSafe = (hud?.getBoundingClientRect().bottom ?? 0) + 28
        const bottomSafe = foot
          ? window.innerHeight - foot.getBoundingClientRect().top + 16
          : 96
        const safeHeight = Math.max(0, window.innerHeight - topSafe - bottomSafe)

        // Where the group's top should land in the viewport: centred within the
        // safe band when it fits, otherwise pinned just under the HUD.
        const viewportTop =
          groupHeight <= safeHeight ? topSafe + (safeHeight - groupHeight) / 2 : topSafe
        y = window.scrollY + top - viewportTop
      } else if (target.selector) {
        const element = document.querySelector<HTMLElement>(target.selector)
        if (element) {
          const rect = element.getBoundingClientRect()
          const top = rect.top + window.scrollY
          y =
            target.align === 'center'
              ? top + rect.height / 2 - window.innerHeight / 2
              : top + (target.offset ?? -16)
        }
      }

      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      return Math.min(Math.max(0, y), max)
    }

    const jump = (target: ScrollTarget = {}) => {
      window.scrollTo(0, targetScroll(target))
    }

    // A slow, visible glide between sections. This is the "slide" beat of the
    // intro: finish one section, travel, then begin drawing the next.
    const glideTo = (
      target: ScrollTarget = {},
      shots?: Shot[],
      durationHint?: number,
      pace = 1,
    ) =>
      new Promise<void>((resolve) => {
        const from = window.scrollY
        const to = targetScroll(target, shots)
        const distance = to - from
        if (Math.abs(distance) < 2) {
          resolve()
          return
        }

        const duration =
          (durationHint ?? Math.min(900, Math.max(520, 380 + Math.abs(distance) * 0.16))) *
          pace
        const startedAt = performance.now()
        const step = (now: number) => {
          if (cancelled) {
            resolve()
            return
          }
          const t = Math.min(1, (now - startedAt) / duration)
          const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
          window.scrollTo(0, from + distance * eased)
          if (t < 1) {
            slideFrame = window.requestAnimationFrame(step)
          } else {
            slideFrame = 0
            resolve()
          }
        }

        slideFrame = window.requestAnimationFrame(step)
      })

    const blockScroll = (event: Event) => {
      if (event.cancelable) event.preventDefault()
    }

    const blockKeys = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        skipIntro()
        return
      }
      const scrollKeys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']
      if (scrollKeys.includes(event.key)) event.preventDefault()
    }

    window.addEventListener('wheel', blockScroll, { passive: false })
    window.addEventListener('touchmove', blockScroll, { passive: false })
    window.addEventListener('keydown', blockKeys)

    const markAllBuilt = () => {
      document.querySelectorAll<HTMLElement>('.build-item').forEach((element) => {
        element.classList.add('is-built')
      })
      document.querySelectorAll<HTMLElement>('.site .reveal').forEach((element) => {
        element.classList.add('is-visible')
      })
    }

    const markShotBuilt = (shot: Shot) => {
      shot.targets.forEach((target) => {
        if (!target.reveal) return
        document.querySelectorAll<HTMLElement>(target.reveal).forEach((element) => {
          element.classList.add('is-built')
        })
      })
    }

    const measureShot = (shot: Shot) => {
      return shot.targets.flatMap((target) => {
        const rect = target.resolve ? target.resolve() : target.selector ? rectOf(target.selector) : null
        if (!rect) return []
        if (rect.w < 6 || rect.h < 6) return []
        if (rect.y > window.innerHeight - 4 || rect.y + rect.h < 4) return []
        const paths = pathsFor(target.kind, rect)
        if (!paths.length) return []
        return [{ target, paths }]
      })
    }

    /* ---------- Live typewriter ---------- */

    const typers: Typer[] = []

    const typingTextOf = (element: HTMLElement) => {
      const raw = element.innerText || element.textContent || ''
      return raw
        .replace(/\r/g, '')
        .split('\n')
        .map((line) => line.replace(/\s+/g, ' ').trim())
        .filter((line) => line.length > 0)
        .join('\n')
    }

    const restoreTyper = (typer: Typer, markBuilt: boolean) => {
      if (typer.done) return
      typer.done = true
      if (typer.frame) window.cancelAnimationFrame(typer.frame)
      typer.element.innerHTML = typer.original
      typer.element.classList.remove('is-typing')
      typer.element.style.removeProperty('min-height')
      if (markBuilt) typer.element.classList.add('is-built')
      const at = typers.indexOf(typer)
      if (at >= 0) typers.splice(at, 1)
    }

    const restoreAllTypers = () => {
      typers.slice().forEach((typer) => restoreTyper(typer, false))
    }

    const startTyper = (element: HTMLElement, startAt: number, duration: number) => {
      if (!TYPE_LIVE_TEXT) return
      const text = typingTextOf(element)
      if (!text) return

      const typer: Typer = {
        element,
        original: element.innerHTML,
        text,
        startAt,
        duration,
        frame: 0,
        done: false,
        started: false,
      }
      typers.push(typer)

      const tick = () => {
        if (cancelled || typer.done) return
        const now = performance.now()
        if (now < typer.startAt) {
          typer.frame = window.requestAnimationFrame(tick)
          return
        }

        if (!typer.started) {
          typer.started = true
          // Lock the line box so removing the text does not collapse layout.
          const height = element.getBoundingClientRect().height
          if (height > 0) element.style.minHeight = `${Math.ceil(height)}px`
          element.textContent = ''
          element.classList.add('is-typing')
        }

        const progress = Math.min(1, (now - typer.startAt) / Math.max(1, typer.duration))
        const count = Math.floor(progress * typer.text.length)
        if (count >= typer.text.length) {
          restoreTyper(typer, true)
          return
        }
        element.textContent = typer.text.slice(0, count)
        typer.frame = window.requestAnimationFrame(tick)
      }

      typer.frame = window.requestAnimationFrame(tick)
    }

    const setRail = (value: number) => {
      if (!progressRef.current) return
      progressRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, value))})`
    }

    const finish = () => {
      if (doneRef.current) return
      doneRef.current = true
      if (import.meta.env.DEV) {
        console.info('[intro] finish')
      }

      setComplete(true)
      setRail(1)
      restoreAllTypers()
      markAllBuilt()

      scheduleTimer(() => setVeiled(true), 520)
      scheduleTimer(() => jump({ offset: 0 }), 900)
      scheduleTimer(() => {
        html.classList.remove('intro-active')
        setFinishing(true)
      }, 1060)
      scheduleTimer(() => onDoneRef.current(), 1950)
    }

    const skipIntro = () => {
      if (doneRef.current) return
      doneRef.current = true
      if (import.meta.env.DEV) {
        console.info('[intro] skip')
      }

      cancelled = true
      flushWaits()
      if (surfaceFrame) window.cancelAnimationFrame(surfaceFrame)
      if (slideFrame) window.cancelAnimationFrame(slideFrame)
      timersRef.current.forEach((timer) => window.clearTimeout(timer))
      timersRef.current = []

      setRail(1)
      restoreAllTypers()
      markAllBuilt()
      html.classList.remove('intro-active')
      jump({ offset: 0 })
      setFinishing(true)
      scheduleTimer(() => onDoneRef.current(), 440)
    }

    // Expose skip to the key handler above (hoisted via closure).
    ;(window as unknown as { __skipConstruction?: () => void }).__skipConstruction = skipIntro

    // Consecutive shots that live in the same viewport are built as one slide,
    // so the page does not jump between things the visitor can already see.
    const scrollKey = (target?: ScrollTarget) => target?.selector ?? 'top'
    const groups: Shot[][] = []
    SHOTS.forEach((shot) => {
      const previous = groups[groups.length - 1]
      if (previous && scrollKey(previous[0].scroll) === scrollKey(shot.scroll)) {
        previous.push(shot)
      } else {
        groups.push([shot])
      }
    })

    const run = async () => {
      setTotalSlides(groups.length)
      jump({ offset: 0 })
      await wait(800)
      if (cancelled || doneRef.current) return
      setDrawing(true)
      await wait(600)

      for (let index = 0; index < groups.length; index += 1) {
        if (cancelled || doneRef.current) return
        const group = groups[index]
        const lead = group[0]
        const last = group[group.length - 1]

        setStage({ step: last.step, label: last.label })
        setSlide(index + 1)
        setRail(index / groups.length)

        // Arrive slowly, then pause long enough to read the empty section
        // before the cursors begin drawing it.
        const pace = SLIDE_PACE[lead.id] ?? 1

        if (lead.scroll) {
          await glideTo(lead.scroll, group, undefined, pace)
          if (cancelled || doneRef.current) return
          await wait(320 * pace)
          if (cancelled || doneRef.current) return
        } else {
          await wait(380 * pace)
        }

        const measured = group.flatMap((shot) => measureShot(shot))

        if (!measured.length) {
          group.forEach(markShotBuilt)
          setRail((index + 1) / groups.length)
          await wait(850)
          continue
        }

        // A calm, readable pace: every stroke takes over a second and the
        // elements enter one after another instead of snapping in together.
        const taskDuration = Math.round(
          Math.min(1600, Math.max(1250, 1040 + measured.length * 26)) * pace,
        )
        const stagger =
          (measured.length > 1
            ? Math.min(190, Math.max(130, 1550 / (measured.length - 1)))
            : 0) * pace
        const startAt = performance.now() + 300

        const next: BuildTask[] = measured.map(({ target, paths }, taskIndex) => {
          const taskStart = startAt + Math.round(taskIndex * stagger)

          if (target.type && target.selector) {
            const element = document.querySelector<HTMLElement>(target.selector)
            if (element) {
              const chars = typingTextOf(element).length
              const typeDuration = Math.min(
                taskDuration,
                Math.max(700, chars * 44 * pace),
              )
              startTyper(element, taskStart, typeDuration)
            }
          }

          return {
            id: `${lead.id}-${target.key}`,
            paths,
            startAt: taskStart,
            duration: taskDuration,
            color: target.color,
            label: target.label,
            kind: target.kind,
            reveal: target.reveal,
          }
        })

        setTasks((current) => [...current, ...next])
        if (import.meta.env.DEV) {
          console.info('[intro] slide', lead.id, measured.length, taskDuration, Math.round(stagger))
        }

        const buildDuration = 300 + (measured.length - 1) * stagger + taskDuration
        if (progressRef.current) {
          progressRef.current.style.transition = `transform ${Math.round(buildDuration)}ms linear`
        }
        scheduleTimer(() => setRail((index + 1) / groups.length), 300)

        await wait(buildDuration + 160)
        if (cancelled || doneRef.current) return

        group.forEach(markShotBuilt)
        // Hold the finished slide so the work can actually be seen before
        // the page travels to the next section.
        await wait(750 * pace)
      }

      if (!cancelled && !doneRef.current) finish()
    }

    void run()

    return () => {
      cancelled = true
      flushWaits()
      restoreAllTypers()
      if (surfaceFrame) window.cancelAnimationFrame(surfaceFrame)
      if (slideFrame) window.cancelAnimationFrame(slideFrame)
      timersRef.current.forEach((timer) => window.clearTimeout(timer))
      timersRef.current = []
      window.removeEventListener('wheel', blockScroll)
      window.removeEventListener('touchmove', blockScroll)
      window.removeEventListener('keydown', blockKeys)
      html.classList.remove('intro-active')
      html.style.scrollBehavior = previousBehavior
      site?.removeAttribute('inert')
      hidden.forEach((element) => element.classList.remove('build-item', 'is-built'))
      delete (window as unknown as { __skipConstruction?: () => void }).__skipConstruction
      setPaused(false)
    }
    // The intro owns its timeline for the life of a single mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const skip = () => {
    if (doneRef.current) return
    const api = (window as unknown as { __skipConstruction?: () => void }).__skipConstruction
    if (api) api()
    else onDoneRef.current()
  }

  return (
    <div
      className={[
        'construction-intro',
        drawing ? 'is-drawing' : '',
        complete ? 'is-complete' : '',
        veiled ? 'is-veiled' : '',
        finishing ? 'is-finishing' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      role="region"
      aria-label="Website construction intro"
    >
      <div className="construction__veil" aria-hidden="true" />
      <ConstructionCanvas tasks={tasks} complete={complete} />

      <div className="construction__hud" aria-live="polite">
        <span className="construction__brand">
          <span className="construction__brand-dot" aria-hidden="true" />
          PRASHEEL.SHAH <span>/ LIVE BUILD</span>
        </span>
        <span className="construction__step">
          STEP {String(stage.step).padStart(2, '0')} / {String(TOTAL_STEPS).padStart(2, '0')}
        </span>
        <span className="construction__label">{complete ? 'Build complete' : stage.label}</span>
      </div>

      <div className="construction__rail" aria-hidden="true">
        <span ref={progressRef} />
      </div>

      <div className="construction__foot">
        <span className="construction__status">
          {complete ? 'Interface online' : `Slide ${slide} / ${totalSlides} · Assembling live`}
        </span>
        <button type="button" className="construction__skip" onClick={skip}>
          <span>Skip intro</span>
          <span className="construction__skip-arrow" aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  )
}
