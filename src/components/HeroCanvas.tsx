import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { Scene } from '../three/Scene'

interface HeroCanvasProps {
  reducedMotion: boolean
  compact: boolean
  highQuality: boolean
  onReady: () => void
  onError: (message: string) => void
}

export function HeroCanvas({
  reducedMotion,
  compact,
  highQuality,
  onReady,
  onError,
}: HeroCanvasProps) {
  return (
    <div className="hero__canvas" aria-hidden="true">
      <ErrorBoundary
        onError={(error) => onError(error.message || 'The 3D scene failed to render.')}
        fallback={<div className="hero__canvas-fallback" />}
      >
        <Canvas
          className="hero__canvas-inner"
          camera={{ position: [0, 0, compact ? 8.9 : 7.8], fov: 42, near: 0.1, far: 60 }}
          dpr={highQuality ? [1, 1.7] : [1, 1.3]}
          frameloop={reducedMotion ? 'demand' : 'always'}
          gl={{
            antialias: highQuality,
            alpha: false,
            stencil: false,
            powerPreference: 'high-performance',
          }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping
            gl.toneMappingExposure = 1.08
            onReady()
          }}
        >
          <Suspense fallback={null}>
            <Scene
              reducedMotion={reducedMotion}
              compact={compact}
              highQuality={highQuality}
              onContextLost={onError}
            />
          </Suspense>
        </Canvas>
      </ErrorBoundary>
    </div>
  )
}
