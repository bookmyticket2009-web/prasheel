import { useCallback, useEffect, useRef, useState } from 'react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { profile } from './data/profile'
import { SmoothScrollProvider, useSmoothScroll } from './hooks/useSmoothScroll'
import { useMediaQuery, usePrefersReducedMotion } from './hooks/useMediaQuery'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Preloader } from './components/Preloader'
import { Cursor } from './components/Cursor'
import ConstructionIntro from './components/ConstructionIntro'
import { Navigation } from './components/Navigation'
import { Hero } from './components/Hero'
import { About } from './components/About'
import { Work } from './components/Work'
import { Learning } from './components/Learning'
import { Skills } from './components/Skills'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'

type Phase = 'loading' | 'ready' | 'error'

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    const context =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')
    if (!context) return false
    const lose = (context as WebGLRenderingContext).getExtension('WEBGL_lose_context')
    lose?.loseContext()
    return true
  } catch {
    return false
  }
}

function FatalError({ message }: { message: string }) {
  return (
    <div className="fatal" role="alert">
      <span className="fatal__mark">PRASHEEL.SHAH</span>
      <h1>The experience failed to render.</h1>
      <p>
        A client-side error stopped the page. Reloading usually resolves it. If it repeats,
        the technical details below will help identify the cause.
      </p>
      <button type="button" className="button button--acid" onClick={() => window.location.reload()}>
        <span>Reload experience</span>
      </button>
      <details className="fatal__details">
        <summary>Technical details</summary>
        <pre>{message}</pre>
      </details>
    </div>
  )
}

interface PortfolioProps {
  reducedMotion: boolean
  compact: boolean
  mobileNav: boolean
}

function Portfolio({ reducedMotion, compact, mobileNav }: PortfolioProps) {
  const { scrollTo } = useSmoothScroll()
  const [phase, setPhase] = useState<Phase>('loading')
  const [progress, setProgress] = useState(9)
  const [error, setError] = useState<string | null>(null)
  const [fontsReady, setFontsReady] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const [webgl, setWebgl] = useState(detectWebGL)
  const [sceneKey, setSceneKey] = useState(0)
  const [introDone, setIntroDone] = useState(false)
  const startedAt = useRef(performance.now())

  useEffect(() => {
    let mounted = true
    if ('fonts' in document && document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          if (mounted) setFontsReady(true)
        })
        .catch(() => {
          if (mounted) setFontsReady(true)
        })
    } else {
      setFontsReady(true)
    }
    return () => {
      mounted = false
    }
  }, [sceneKey])

  useEffect(() => {
    if (webgl) return
    setSceneReady(true)
    setProgress((value) => Math.max(value, 88))
  }, [webgl, sceneKey])

  useEffect(() => {
    if (fontsReady) setProgress((value) => Math.max(value, 56))
  }, [fontsReady])

  useEffect(() => {
    if (sceneReady) setProgress((value) => Math.max(value, 92))
  }, [sceneReady])

  useEffect(() => {
    if (phase !== 'loading' || !fontsReady || !sceneReady) return
    setProgress(100)
    const elapsed = performance.now() - startedAt.current
    const remaining = Math.max(0, 1250 - elapsed)
    const timer = window.setTimeout(() => setPhase('ready'), remaining)
    return () => window.clearTimeout(timer)
  }, [phase, fontsReady, sceneReady])

  useEffect(() => {
    if (phase !== 'loading') return
    const timer = window.setTimeout(() => {
      setError(
        'The 3D scene did not finish initializing within 15 seconds. WebGL may be blocked, or the browser may be under heavy load.',
      )
      setPhase('error')
    }, 15000)
    return () => window.clearTimeout(timer)
  }, [phase, sceneKey])

  const introActive = phase === 'ready' && !introDone && !reducedMotion

  useEffect(() => {
    if (phase !== 'ready' || introActive) return
    if (!window.location.hash) return
    const timer = window.setTimeout(() => scrollTo(window.location.hash), 450)
    return () => window.clearTimeout(timer)
  }, [phase, scrollTo, introActive])

  const handleSceneReady = useCallback(() => {
    setSceneReady(true)
  }, [])

  const handleSceneError = useCallback((message: string) => {
    setError(message)
    setPhase('error')
  }, [])

  const retry = useCallback(() => {
    startedAt.current = performance.now()
    setError(null)
    setPhase('loading')
    setProgress(9)
    setFontsReady(false)
    setSceneReady(false)
    setWebgl(detectWebGL())
    setSceneKey((key) => key + 1)
  }, [])

  return (
    <>
      <Preloader
        phase={phase}
        progress={progress}
        error={error}
        onRetry={retry}
        reducedMotion={reducedMotion}
      />
      <Cursor />

      <div className="site">
        <Navigation profile={profile} mobile={mobileNav} />

        <main id="main">
          <Hero
            visible={phase === 'ready'}
            profile={profile}
            webgl={webgl}
            onSceneReady={handleSceneReady}
            onSceneError={handleSceneError}
            compact={compact}
            highQuality={!compact && !reducedMotion}
            scrollTo={scrollTo}
            sceneKey={sceneKey}
          />

          <About profile={profile} />
          <Work />
          <Learning />
          <Skills />
          <Contact profile={profile} />
        </main>

        <Footer profile={profile} />
      </div>

      {introActive && <ConstructionIntro onDone={() => setIntroDone(true)} />}
    </>
  )
}

export default function App() {
  const reducedMotion = usePrefersReducedMotion()
  const compact = useMediaQuery('(max-width: 900px)')
  const mobileNav = useMediaQuery('(max-width: 1020px)')

  return (
    <SmoothScrollProvider reducedMotion={reducedMotion}>
      <ErrorBoundary
        fallback={
          <FatalError message="The root React tree threw an unrecoverable error. Check the browser console for the full stack trace." />
        }
        onError={(error) => console.error('[portfolio] fatal error', error)}
      >
        <Portfolio reducedMotion={reducedMotion} compact={compact} mobileNav={mobileNav} />
      </ErrorBoundary>
      <SpeedInsights />
    </SmoothScrollProvider>
  )
}
