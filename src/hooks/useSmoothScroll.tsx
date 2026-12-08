import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from 'react'
import Lenis from 'lenis'

export interface ScrollOptions {
  /** Pixels above the element. Defaults to the fixed nav offset. */
  offset?: number
  /** Seconds. Ignored when immediate is true. */
  duration?: number
  /** Jump without animation. Used by the construction intro. */
  immediate?: boolean
}

interface SmoothScrollValue {
  scrollTo: (target: string, options?: ScrollOptions) => void
  setLocked: (locked: boolean) => void
  /** Pause/resume Lenis without toggling document overflow. */
  setPaused: (paused: boolean) => void
}

const SmoothScrollContext = createContext<SmoothScrollValue | null>(null)

export function SmoothScrollProvider({
  children,
  reducedMotion,
}: {
  children: ReactNode
  reducedMotion: boolean
}) {
  const lenisRef = useRef<Lenis | null>(null)
  // ConstructionIntro can pause scrolling in a layout effect before this
  // provider's passive effect creates Lenis. Keep the requested state.
  const pausedRef = useRef(false)

  useEffect(() => {
    if (reducedMotion) return

    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.15,
      smoothWheel: true,
      syncTouch: false,
    })
    lenisRef.current = lenis
    if (pausedRef.current) lenis.stop()

    let frame = 0
    const raf = (time: number) => {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    }
    frame = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(frame)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [reducedMotion])

  const scrollTo = useCallback(
    (target: string, options: ScrollOptions = {}) => {
      const element = document.querySelector<HTMLElement>(target)
      if (!element) return

      const offset = options.offset ?? -72
      const immediate = options.immediate ?? false
      const duration = options.duration ?? (reducedMotion ? 0 : 1.25)

      if (lenisRef.current) {
        lenisRef.current.scrollTo(element, {
          offset,
          duration: immediate ? 0 : duration,
          immediate,
        })
        return
      }

      const top = element.getBoundingClientRect().top + window.scrollY + offset
      window.scrollTo({
        top,
        behavior: immediate || reducedMotion ? 'auto' : 'smooth',
      })
    },
    [reducedMotion],
  )

  const setLocked = useCallback((locked: boolean) => {
    document.documentElement.classList.toggle('is-locked', locked)
    if (!lenisRef.current) return
    if (locked) lenisRef.current.stop()
    else lenisRef.current.start()
  }, [])

  const setPaused = useCallback((paused: boolean) => {
    pausedRef.current = paused
    const lenis = lenisRef.current
    if (!lenis) return
    if (paused) lenis.stop()
    else lenis.start()
  }, [])

  const value = useMemo(
    () => ({ scrollTo, setLocked, setPaused }),
    [scrollTo, setLocked, setPaused],
  )

  return <SmoothScrollContext.Provider value={value}>{children}</SmoothScrollContext.Provider>
}

export function useSmoothScroll(): SmoothScrollValue {
  const context = useContext(SmoothScrollContext)
  if (!context) throw new Error('useSmoothScroll must be used inside SmoothScrollProvider')
  return context
}
