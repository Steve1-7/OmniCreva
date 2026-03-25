'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'

const chapters = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'insights', label: 'Insights' },
  { id: 'contact', label: 'Contact' },
]

export default function ScrollCinematics() {
  const reducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 24 })
  const [active, setActive] = useState<string>('home')
  const [percent, setPercent] = useState(0)

  const chapterLabel = useMemo(() => chapters.find(c => c.id === active)?.label ?? 'Home', [active])

  useEffect(() => {
    const elements = chapters
      .map(c => document.getElementById(c.id))
      .filter(Boolean) as HTMLElement[]
    if (!elements.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => (b.intersectionRatio ?? 0) - (a.intersectionRatio ?? 0))[0]

        if (!visible?.target) return
        setActive((visible.target as HTMLElement).id)
      },
      { threshold: [0.15, 0.3, 0.45] }
    )

    chapters.forEach(c => {
      const el = document.getElementById(c.id)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (reducedMotion) return
    const unsubscribe = scrollYProgress.on('change', (v) => setPercent(Math.round(v * 100)))
    return unsubscribe
  }, [reducedMotion, scrollYProgress])

  return (
    <div className="pointer-events-none fixed top-0 left-0 right-0 z-[70]">
      {/* Progress line */}
      <motion.div
        className="h-[2px] bg-neon"
        style={{ transformOrigin: '0% 50%', scaleX: reducedMotion ? 0 : progress }}
      />

      {/* HUD */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 px-3">
        <motion.div
          className="glass-card rounded-sm border border-dark-border px-4 py-2.5"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          style={{ background: 'rgba(0,0,0,0.25)' }}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="text-xs font-mono text-gray-600 uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              Chapter
            </div>
            <div className="text-sm font-display text-white" style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800 }}>
              {chapterLabel}
            </div>
            <div className="text-xs font-mono text-neon uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              {percent}%
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

