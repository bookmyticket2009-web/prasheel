import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Points as ThreePoints } from 'three'

interface StarfieldProps {
  count: number
  reducedMotion: boolean
}

function mulberry32(seed: number) {
  return function random() {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function makePositions(count: number, spread: number, depth: number, seed: number) {
  const random = mulberry32(seed)
  const positions = new Float32Array(count * 3)
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (random() - 0.5) * spread
    positions[i * 3 + 1] = (random() - 0.5) * spread * 0.72
    positions[i * 3 + 2] = (random() - 0.5) * depth - 5
  }
  return positions
}

/**
 * Two parallax layers of procedural stars. Counts are quality-scaled,
 * and the whole field stops moving when reduced motion is requested.
 */
export function Starfield({ count, reducedMotion }: StarfieldProps) {
  const nearRef = useRef<ThreePoints>(null)
  const farRef = useRef<ThreePoints>(null)

  const near = useMemo(
    () => makePositions(Math.max(220, Math.round(count * 0.28)), 26, 22, 11),
    [count],
  )
  const far = useMemo(() => makePositions(count, 46, 34, 29), [count])

  useFrame((state, delta) => {
    if (reducedMotion) return
    const time = state.clock.getElapsedTime()
    if (nearRef.current) {
      nearRef.current.rotation.y += delta * 0.008
      nearRef.current.rotation.x = Math.sin(time * 0.035) * 0.02
    }
    if (farRef.current) {
      farRef.current.rotation.y -= delta * 0.003
    }
  })

  return (
    <group>
      <points ref={farRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[far, 3]} />
        </bufferGeometry>
        <pointsMaterial
          transparent
          color="#b09b83"
          size={0.035}
          sizeAttenuation
          depthWrite={false}
          opacity={0.42}
        />
      </points>
      <points ref={nearRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[near, 3]} />
        </bufferGeometry>
        <pointsMaterial
          transparent
          color="#7b6e5f"
          size={0.055}
          sizeAttenuation
          depthWrite={false}
          opacity={0.6}
        />
      </points>
    </group>
  )
}
