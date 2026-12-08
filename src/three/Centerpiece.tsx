import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Float, Lightformer } from '@react-three/drei'
import * as THREE from 'three'

const shards = [
  { position: [2.1, 1.2, 0.3], rotation: [0.4, 0.2, 0.7], scale: 0.24, geometry: 'octa' },
  { position: [-1.9, 1.5, -0.4], rotation: [1.1, 0.4, 0.2], scale: 0.16, geometry: 'tetra' },
  { position: [1.7, -1.7, 0.9], rotation: [0.2, 1.2, 0.1], scale: 0.2, geometry: 'icosa' },
  { position: [-2.4, -0.8, 0.6], rotation: [0.8, 0.1, 0.9], scale: 0.12, geometry: 'octa' },
  { position: [0.3, 2.2, -1.2], rotation: [0.3, 1.7, 0.4], scale: 0.14, geometry: 'tetra' },
  { position: [-0.4, -2.3, -0.8], rotation: [1.3, 0.2, 0.3], scale: 0.1, geometry: 'icosa' },
  { position: [2.6, 0.2, -1.4], rotation: [0.9, 0.5, 0.2], scale: 0.09, geometry: 'octa' },
] as const

function ShardGeometry({ type }: { type: (typeof shards)[number]['geometry'] }) {
  if (type === 'tetra') return <tetrahedronGeometry args={[1, 0]} />
  if (type === 'icosa') return <icosahedronGeometry args={[1, 0]} />
  return <octahedronGeometry args={[1, 0]} />
}

interface CenterpieceProps {
  reducedMotion: boolean
  compact: boolean
}

export function Centerpiece({ reducedMotion, compact }: CenterpieceProps) {
  const sculpture = useRef<THREE.Group>(null)
  const shardGroup = useRef<THREE.Group>(null)
  const knot = useRef<THREE.Mesh>(null)
  const pulse = useRef(0)

  useFrame((state, delta) => {
    const safeDelta = Math.min(delta, 0.05)
    const time = state.clock.getElapsedTime()

    if (sculpture.current && !reducedMotion) {
      const targetY = 0.35 + state.pointer.x * 0.16
      const targetX = -0.08 + state.pointer.y * 0.1
      sculpture.current.rotation.y += (targetY - sculpture.current.rotation.y) * 0.035
      sculpture.current.rotation.x += (targetX - sculpture.current.rotation.x) * 0.035
      sculpture.current.position.y = Math.sin(time * 0.55) * 0.055
    }

    if (shardGroup.current && !reducedMotion) {
      shardGroup.current.rotation.y += safeDelta * 0.045
      shardGroup.current.rotation.z = Math.sin(time * 0.18) * 0.05
    }

    if (knot.current) {
      knot.current.rotation.z += safeDelta * (reducedMotion ? 0 : 0.035)
      pulse.current *= 0.94
      knot.current.scale.setScalar(1 + pulse.current * 0.035)
    }
  })

  return (
    <group ref={sculpture} position={[0, 0, 0]}>
      <Environment resolution={160} frames={1}>
        <Lightformer
          form="rect"
          intensity={4}
          color="#fff3dd"
          position={[4, 4, 3]}
          scale={[5, 7, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#2f4bff"
          position={[-5, 1, 2]}
          scale={[3, 6, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#ff4d2e"
          position={[0, -4, 3]}
          scale={[7, 2, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="circle"
          intensity={3}
          color="#ffffff"
          position={[0, 5, -3]}
          scale={[2, 2, 1]}
          target={[0, 0, 0]}
        />
      </Environment>

      <Float
        speed={reducedMotion ? 0 : 1.15}
        rotationIntensity={reducedMotion ? 0 : 0.22}
        floatIntensity={reducedMotion ? 0 : 0.32}
      >
        <mesh
          ref={knot}
          onPointerDown={(event) => {
            event.stopPropagation()
            pulse.current = 1
          }}
        >
          <torusKnotGeometry args={[1.16, 0.34, compact ? 160 : 240, compact ? 24 : 36]} />
          <meshPhysicalMaterial
            color="#5c3324"
            metalness={1}
            roughness={0.24}
            clearcoat={0.6}
            clearcoatRoughness={0.2}
            envMapIntensity={1.35}
            emissive="#2a0f08"
            emissiveIntensity={0.5}
          />
        </mesh>

        <mesh scale={1.16} rotation={[0.3, -0.2, 0.1]}>
          <icosahedronGeometry args={[1.02, 1]} />
          <meshBasicMaterial color="#2f4bff" wireframe transparent opacity={0.085} />
        </mesh>

        <mesh scale={0.42}>
          <icosahedronGeometry args={[1, 1]} />
          <meshBasicMaterial color="#ff4d2e" wireframe transparent opacity={0.32} />
        </mesh>

        <mesh rotation={[Math.PI / 2.4, 0.45, 0.25]}>
          <torusGeometry args={[1.98, 0.006, 6, 220]} />
          <meshBasicMaterial color="#2f4bff" transparent opacity={0.5} />
        </mesh>
        <mesh rotation={[1.02, -0.3, -0.5]}>
          <torusGeometry args={[2.14, 0.004, 6, 220]} />
          <meshBasicMaterial color="#ff4d2e" transparent opacity={0.34} />
        </mesh>
      </Float>

      <group ref={shardGroup}>
        {shards.map((shard, index) => (
          <Float
            key={index}
            speed={reducedMotion ? 0 : 1.4 + index * 0.08}
            rotationIntensity={reducedMotion ? 0 : 0.9}
            floatIntensity={reducedMotion ? 0 : 0.7}
          >
            <mesh position={shard.position as unknown as [number, number, number]} rotation={shard.rotation as unknown as [number, number, number]} scale={shard.scale}>
              <ShardGeometry type={shard.geometry} />
              <meshStandardMaterial
                color={index % 3 === 0 ? '#ff4d2e' : '#a87a63'}
                metalness={0.95}
                roughness={0.3}
                emissive={index % 3 === 0 ? '#4a1206' : '#000000'}
                emissiveIntensity={0.8}
              />
            </mesh>
          </Float>
        ))}
      </group>

      <pointLight position={[3.4, 2.2, 3.5]} intensity={26} color="#fff3dd" distance={13} decay={2} />
      <pointLight position={[-4, -1, 2]} intensity={18} color="#2f4bff" distance={12} decay={2} />
      <pointLight position={[1.8, -3, 1]} intensity={14} color="#ff4d2e" distance={10} decay={2} />
    </group>
  )
}
