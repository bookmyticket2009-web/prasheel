import { useEffect, useRef } from 'react'
import { useMediaQuery, usePrefersReducedMotion } from '../hooks/useMediaQuery'

type CursorState = 'default' | 'link' | 'view' | 'hidden'

/** Must match the ring sizes in base.css so the circle never clips at an edge. */
const RING_DIAMETER: Record<CursorState, number> = {
  default: 30,
  link: 40,
  view: 54,
  hidden: 30,
}

/**
 * Desktop-only custom cursor. Touch devices keep the native cursor,
 * and reduced-motion users are not given a lagging ring.
 */
export function Cursor() {
  const finePointer = useMediaQuery('(pointer: fine)')
  const reducedMotion = usePrefersReducedMotion()
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)

  const enabled = finePointer && !reducedMotion

  useEffect(() => {
    if (!enabled) return

    document.documentElement.classList.add('has-custom-cursor')
    const dot = dotRef.current
    const ring = ringRef.current
    const label = labelRef.current
    if (!dot || !ring || !label) return

    const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    const ringPosition = { x: pointer.x, y: pointer.y }
    let frame = 0
    let visible = false
    let ringSize = RING_DIAMETER.default

    const setState = (state: CursorState) => {
      ring.dataset.state = state
      ringSize = RING_DIAMETER[state]
      label.textContent = state === 'view' ? 'View' : ''
      ring.classList.toggle('is-label', state === 'view')
    }

    const render = () => {
      ringPosition.x += (pointer.x - ringPosition.x) * 0.14
      ringPosition.y += (pointer.y - ringPosition.y) * 0.14

      // Keep the whole ring on screen so it never gets cut off at an edge.
      const half = ringSize / 2
      const x = Math.min(Math.max(ringPosition.x, half), window.innerWidth - half)
      const y = Math.min(Math.max(ringPosition.y, half), window.innerHeight - half)

      dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0) translate(-50%, -50%)`
      ring.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
      frame = requestAnimationFrame(render)
    }

    const onMove = (event: PointerEvent) => {
      pointer.x = event.clientX
      pointer.y = event.clientY
      if (!visible) {
        visible = true
        dot.classList.add('is-visible')
        ring.classList.add('is-visible')
      }
    }

    const onOver = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      if (!target) return
      const tagged = target.closest<HTMLElement>('[data-cursor]')
      if (tagged?.dataset.cursor === 'view') {
        setState('view')
        return
      }
      if (target.closest('a, button, [role="button"], input, textarea, select, [data-cursor="link"]')) {
        setState('link')
        return
      }
      setState('default')
    }

    const onLeave = () => {
      visible = false
      dot.classList.remove('is-visible')
      ring.classList.remove('is-visible')
      setState('hidden')
    }

    const onDown = () => ring.classList.add('is-down')
    const onUp = () => ring.classList.remove('is-down')

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('mouseover', onOver, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    frame = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(frame)
      document.documentElement.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('mouseover', onOver)
      document.removeEventListener('mouseleave', onLeave)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div className="cursor" aria-hidden="true">
      <div className="cursor__dot" ref={dotRef} />
      <div className="cursor__ring" ref={ringRef} data-state="default">
        <span className="cursor__label" ref={labelRef} />
      </div>
    </div>
  )
}
