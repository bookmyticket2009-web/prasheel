import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

interface CameraRigProps {
  enabled: boolean
  compact: boolean
}

/**
 * Mouse-led camera drift. This lives inside <Canvas> so all R3F hooks
 * run in the correct context; the page-level component never calls useThree.
 */
export function CameraRig({ enabled, compact }: CameraRigProps) {
  const camera = useThree((state) => state.camera)
  const target = useRef(new THREE.Vector3(0, 0, compact ? 8.9 : 7.8))

  useEffect(() => {
    camera.position.set(0, 0, compact ? 8.9 : 7.8)
    camera.lookAt(compact ? 0 : 0.9, 0, 0)
  }, [camera, compact])

  useFrame((state, delta) => {
    if (!enabled) return

    const x = state.pointer.x * (compact ? 0.25 : 0.55)
    const y = state.pointer.y * (compact ? 0.16 : 0.38)
    target.current.set(x, y, compact ? 8.9 : 7.8)

    const smoothing = 1 - Math.exp(-2.4 * Math.min(delta, 0.08))
    camera.position.lerp(target.current, smoothing)
    camera.lookAt(compact ? 0 : 0.9, 0, 0)
  })

  return null
}
