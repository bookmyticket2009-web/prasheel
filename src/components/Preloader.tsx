import { AnimatePresence, motion } from 'framer-motion'

type Phase = 'loading' | 'ready' | 'error'

interface PreloaderProps {
  phase: Phase
  progress: number
  error: string | null
  onRetry: () => void
  reducedMotion: boolean
}

function bootMessage(progress: number): string {
  if (progress < 28) return 'Reading the profile'
  if (progress < 58) return 'Assembling the scene'
  if (progress < 88) return 'Plotting the build'
  return 'Entering'
}

export function Preloader({ phase, progress, error, onRetry, reducedMotion }: PreloaderProps) {
  const transition = reducedMotion
    ? { duration: 0 }
    : { duration: 0.9, ease: [0.76, 0, 0.24, 1] as const }

  return (
    <AnimatePresence>
      {phase !== 'ready' && (
        <motion.div
          className="preloader"
          role="status"
          aria-live="polite"
          initial={false}
          exit={{ y: '-100%' }}
          transition={transition}
        >
          <div className="preloader__grain" aria-hidden="true" />
          <div className="preloader__top">
            <span className="preloader__mark">PRASHEEL.SHAH</span>
            <span className="preloader__code">BOOT / 001</span>
          </div>

          {phase === 'error' ? (
            <div className="preloader__error">
              <p className="kicker">Initialization failed</p>
              <h1>The 3D environment did not start.</h1>
              <p>{error ?? 'WebGL may be disabled in this browser.'}</p>
              <div className="preloader__actions">
                <button type="button" className="button button--acid" onClick={onRetry}>
                  <span>Retry experience</span>
                </button>
                <button
                  type="button"
                  className="button button--ghost"
                  onClick={() => window.location.reload()}
                >
                  <span>Reload page</span>
                </button>
              </div>
              <p className="preloader__hint">
                Still seeing this? Enable hardware acceleration or try a current version of Chrome,
                Edge, Firefox or Safari.
              </p>
            </div>
          ) : (
            <div className="preloader__center">
              <span className="preloader__percent">
                {String(Math.round(progress)).padStart(3, '0')}
                <sup>%</sup>
              </span>
              <div className="preloader__rail" aria-hidden="true">
                <span style={{ transform: `scaleX(${Math.max(0.02, progress / 100)})` }} />
              </div>
              <span className="preloader__message">{bootMessage(progress)}</span>
            </div>
          )}

          <div className="preloader__bottom">
            <span>Student developer / {new Date().getFullYear()}</span>
            <span>WebGL · React · Three.js</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
