import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { Centerpiece } from './Centerpiece'
import { Starfield } from './Starfield'
import { Atmosphere } from './Atmosphere'
import { CameraRig } from './CameraRig'

interface SceneProps {
  reducedMotion: boolean
  compact: boolean
  highQuality: boolean
  onContextLost: (message: string) => void
}

function WebGLEvents({ onContextLost }: Pick<SceneProps, 'onContextLost'>) {
  const gl = useThree((state) => state.gl)

  useEffect(() => {
    const canvas = gl.domElement
    const handleLost = (event: Event) => {
      event.preventDefault()
      onContextLost('The WebGL context was lost. Retrying will rebuild the scene.')
    }
    canvas.addEventListener('webglcontextlost', handleLost, false)
    return () => canvas.removeEventListener('webglcontextlost', handleLost)
  }, [gl, onContextLost])

  return null
}

export function Scene({ reducedMotion, compact, highQuality, onContextLost }: SceneProps) {
  return (
    <>
      <color attach="background" args={['#f7f1e6']} />
      <fog attach="fog" args={['#f7f1e6', 8, 25]} />
      <WebGLEvents onContextLost={onContextLost} />

      <ambientLight intensity={0.22} />
      <directionalLight position={[5, 6, 4]} intensity={2.3} color="#fff3dd" />
      <directionalLight position={[-6, -2, -4]} intensity={0.7} color="#2f4bff" />

      <CameraRig enabled={!reducedMotion} compact={compact} />
      <Starfield count={highQuality ? 2400 : 750} reducedMotion={reducedMotion} />

      <group position={[compact ? 0.1 : 2.25, compact ? 0.2 : 0, 0]} scale={compact ? 0.7 : 1.06}>
        <Atmosphere reducedMotion={reducedMotion} />
        <Centerpiece reducedMotion={reducedMotion} compact={compact} />

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.65, 0]}>
          <ringGeometry args={[2.7, 2.725, 180]} />
          <meshBasicMaterial color="#a87a63" transparent opacity={0.22} side={2} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.66, 0]}>
          <ringGeometry args={[4.4, 4.415, 180]} />
          <meshBasicMaterial color="#c9b7a2" transparent opacity={0.24} side={2} />
        </mesh>
      </group>
    </>
  )
}
