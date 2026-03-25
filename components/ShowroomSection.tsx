'use client'

import { useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment } from '@react-three/drei'
import { useReducedMotion } from 'framer-motion'
import { projects } from '@/lib/projects'
import * as THREE from 'three'

function ShowroomScene({
  onSelect,
  hoveredId,
  setHoveredId,
}: {
  onSelect: (id: number) => void
  hoveredId: number | null
  setHoveredId: (id: number | null) => void
}) {
  const groupRef = useRef<THREE.Group | null>(null)
  const reducedMotion = useReducedMotion()

  // Precompute ring positions so it doesn't re-render unnecessarily.
  const nodes = useMemo(() => {
    const count = projects.length
    const radius = 6.2
    return projects.map((p, i) => {
      const angle = (i / count) * Math.PI * 2
      return {
        project: p,
        position: [Math.cos(angle) * radius, 0, Math.sin(angle) * radius] as const,
      }
    })
  }, [])

  useFrame((state) => {
    if (reducedMotion) return
    const g = groupRef.current
    if (!g) return
    g.rotation.y += 0.0025
    g.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.05
  })

  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[8, 12, 10]} intensity={1.25} color="#ffffff" />
      <Environment preset="city" />

      <group ref={groupRef} position={[0, -0.2, 0]}>
        {nodes.map(({ project, position }) => {
          const isHovered = hoveredId === project.id
          return (
            <group
              key={project.id}
              position={position}
              onPointerOver={(e) => {
                e.stopPropagation()
                setHoveredId(project.id)
              }}
              onPointerOut={() => setHoveredId(null)}
              onClick={(e) => {
                e.stopPropagation()
                onSelect(project.id)
              }}
            >
              <mesh>
                <sphereGeometry args={[isHovered ? 0.88 : 0.74, 48, 48]} />
                <meshStandardMaterial
                  color={project.color}
                  emissive={project.color}
                  emissiveIntensity={isHovered ? 1.6 : 0.9}
                  roughness={0.25}
                  metalness={0.55}
                />
              </mesh>
            </group>
          )
        })}
      </group>
    </>
  )
}

export default function ShowroomSection() {
  const router = useRouter()
  const [hoveredId, setHoveredId] = useState<number | null>(null)

  const hoveredProject = useMemo(
    () => projects.find(p => p.id === hoveredId) ?? null,
    [hoveredId]
  )

  return (
    <section className="relative py-32 overflow-hidden">
      {/* Ambient glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(199,125,255,0.06) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative">
        <div className="flex items-end justify-between flex-wrap gap-6 mb-12">
          <div>
            <span className="font-mono text-xs text-neon tracking-widest uppercase" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              // 04 Creative Showroom
            </span>
            <h2 className="mt-4 text-4xl lg:text-5xl font-display text-white" style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800 }}>
              Luxury
              <br />
              <span className="gradient-text-neon">Showroom.</span>
            </h2>
          </div>

          <p className="text-gray-400 max-w-md leading-relaxed" style={{ fontFamily: 'DM Sans, sans-serif' }}>
            Select a project node to open its case study. Crafted in real-time WebGL for a premium “brand in motion” feel.
          </p>
        </div>

        <div className="relative w-full h-[520px] rounded-sm border border-dark-border overflow-hidden bg-dark-card">
          {/* HUD */}
          <div className="absolute left-4 top-4 z-10">
            <div
              className="px-3 py-2 rounded-sm border bg-black/40 backdrop-blur-xl"
              style={{
                borderColor: hoveredProject ? `${hoveredProject.color}55` : 'rgba(255,255,255,0.08)',
              }}
            >
              <div className="text-[11px] font-mono text-gray-500 uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {hoveredProject ? `Selected: ${hoveredProject.category}` : 'Hover nodes'}
              </div>
              <div className="text-sm font-display text-white mt-1" style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700 }}>
                {hoveredProject ? hoveredProject.title : 'Click to open'}
              </div>
            </div>
          </div>

          <Canvas
            camera={{ position: [0, 4, 14], fov: 45 }}
            style={{ width: '100%', height: '100%' }}
            dpr={[1, 2]}
          >
            <ShowroomScene
              onSelect={(id) => router.push(`/projects/${id}`)}
              hoveredId={hoveredId}
              setHoveredId={setHoveredId}
            />
          </Canvas>

          {/* Bottom gradient fade */}
          <div className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none" style={{ background: 'linear-gradient(to bottom, transparent, #0A0A0A)' }} />
        </div>
      </div>
    </section>
  )
}

