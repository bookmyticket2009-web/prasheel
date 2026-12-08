import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface AtmosphereProps {
  reducedMotion: boolean
}

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uAcid;
  uniform vec3 uCyan;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float dist = length(p);
    float pulse = 0.94 + sin(uTime * 0.45) * 0.06;

    float core = exp(-dist * 3.6) * 0.18 * pulse;
    float ring = smoothstep(0.52, 0.56, dist) * (1.0 - smoothstep(0.56, 0.62, dist)) * 0.055;
    float grain = (hash(floor(vUv * 220.0)) - 0.5) * 0.012;

    vec3 tint = mix(uCyan, uAcid, smoothstep(-0.55, 0.55, p.y));
    float alpha = max(0.0, core + ring + grain) * (1.0 - smoothstep(0.8, 1.0, dist));
    gl_FragColor = vec4(tint, alpha);
  }
`

/**
 * A single hand-written shader plane supplies the atmospheric bloom and
 * horizon ring behind the sculpture without a post-processing pass.
 */
export function Atmosphere({ reducedMotion }: AtmosphereProps) {
  const material = useRef<THREE.ShaderMaterial>(null)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAcid: { value: new THREE.Color('#ff4d2e') },
      uCyan: { value: new THREE.Color('#2f4bff') },
    }),
    [],
  )

  useFrame(({ clock }) => {
    if (!reducedMotion && material.current) {
      material.current.uniforms.uTime.value = clock.getElapsedTime()
    }
  })

  return (
    <mesh position={[0.25, 0.1, -3.4]} scale={[10.5, 10.5, 1]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}
