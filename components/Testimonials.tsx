'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'

const testimonials = [
  {
    id: 't1',
    name: 'A. Mokoena',
    role: 'VP Growth',
    org: 'Saseka Holdings',
    quote:
      'OmniCreva delivered a premium brand experience that feels intentional in every pixel. The site converts better and loads faster than our previous setup.',
    metric: '+38% lead quality',
    color: '#C77DFF',
  },
  {
    id: 't2',
    name: 'K. Williams',
    role: 'Product Lead',
    org: 'Health Tech Team',
    quote:
      'Their UI/UX work is surgical. Micro-interactions feel expensive, and the final build is incredibly stable for real users.',
    metric: '-26% drop-off',
    color: '#38BDF8',
  },
  {
    id: 't3',
    name: 'S. Ndlovu',
    role: 'Founder',
    org: 'Kings Barber',
    quote:
      'We got a modern, luxurious look without sacrificing speed. Customers book more often now because the flow is obvious and elegant.',
    metric: '+22% bookings',
    color: '#FFB347',
  },
  {
    id: 't4',
    name: 'D. Pereira',
    role: 'Creative Director',
    org: 'Media Co.',
    quote:
      'They brought motion and clarity together. The result feels like a flagship brand, not a template.',
    metric: '+2.1x engagement',
    color: '#00FF00',
  },
]

export default function Testimonials() {
  const reducedMotion = useReducedMotion()
  const [index, setIndex] = useState(0)

  const items = useMemo(() => testimonials, [])

  useEffect(() => {
    if (reducedMotion) return
    if (items.length <= 1) return
    const id = window.setInterval(() => setIndex((i) => (i + 1) % items.length), 6500)
    return () => window.clearInterval(id)
  }, [reducedMotion, items.length])

  const t = items[index]

  return (
    <section aria-label="Testimonials" className="relative py-16 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
          className="mb-10"
        >
          <span className="font-mono text-xs text-neon tracking-widest uppercase" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            // Proof
          </span>
          <h2 className="mt-4 text-4xl lg:text-5xl font-display text-white" style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800 }}>
            Results in
            <br />
            <span className="gradient-text-neon">real metrics.</span>
          </h2>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-6 items-stretch">
          <div className="relative rounded-sm border border-dark-border bg-dark-card/30 overflow-hidden">
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `radial-gradient(circle at 30% 20%, ${t.color}22 0%, transparent 55%), radial-gradient(circle at 80% 60%, #00FF0030 0%, transparent 52%)`,
                filter: 'blur(0px)',
              }}
            />
            <div className="p-8 relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={t.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs font-mono text-gray-500 uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        {t.role} · {t.org}
                      </div>
                      <div className="text-xl font-display text-white mt-2" style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800 }}>
                        {t.name}
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className="text-xs font-mono uppercase tracking-widest"
                        style={{ fontFamily: 'JetBrains Mono, monospace', color: t.color }}
                      >
                        Metric
                      </div>
                      <div className="text-3xl font-display text-white mt-2" style={{ fontFamily: 'Syne, sans-serif', fontWeight: 900 }}>
                        {t.metric}
                      </div>
                    </div>
                  </div>

                  <p className="text-gray-400 mt-6 text-lg leading-relaxed" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                    “{t.quote}”
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="rounded-sm border border-dark-border bg-dark-card/30 p-8">
            <div className="text-xs font-mono text-gray-500 uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              What clients feel
            </div>
            <ul className="mt-4 space-y-3 text-sm text-gray-300" style={{ fontFamily: 'DM Sans, sans-serif' }}>
              <li>• “Expensive” motion that never hurts performance</li>
              <li>• Clear conversion paths built into the layout</li>
              <li>• Stable engineering for real-world usage</li>
              <li>• Design systems that scale with your growth</li>
            </ul>

            <div className="mt-8 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(0,255,0,0.35), transparent)' }} />

            <div className="mt-6 text-xs font-mono text-gray-500 uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              Want a tailored plan?
            </div>
            <div className="mt-3 text-white text-sm" style={{ fontFamily: 'DM Sans, sans-serif' }}>
              Use the concierge or estimator modules to generate a premium proposal instantly.
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

