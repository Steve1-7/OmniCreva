'use client'

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const serviceTracks = [
  'Web Development',
  'Full-Stack App',
  'UI/UX Design',
  'AI Automation',
  'Data Analytics',
  'Digital Strategy',
  'Other',
]

const deliverables = [
  'Design System',
  'Responsive UI',
  'Landing Page',
  'Marketing Website',
  'Dashboard',
  'LLM Features',
  'Integrations',
  'Analytics & Tracking',
  'Automation Workflows',
  'QA & Performance Pass',
]

const complexityOptions = ['Essential', 'Growth', 'Premium'] as const
const timelineOptions = ['2-4 weeks', '4-6 weeks', '6-8 weeks', '8+ weeks', 'Not sure']

type EstimateResponse = {
  ok: boolean
  estimate: {
    range: { min: number; max: number }
    recommended: { name: string; bullets: string[] }
    nextSteps: string[]
    breakdown: any
  }
}

export default function PricingEstimator() {
  const [step, setStep] = useState<0 | 1 | 2 | 3 | 4 | 5>(0)
  const [selectedServices, setSelectedServices] = useState<string[]>(['Web Development'])
  const [complexity, setComplexity] = useState<(typeof complexityOptions)[number]>('Growth')
  const [timeline, setTimeline] = useState<string>('6-8 weeks')
  const [selectedDeliverables, setSelectedDeliverables] = useState<string[]>(['Design System', 'Responsive UI'])

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')

  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [estimate, setEstimate] = useState<EstimateResponse['estimate'] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const subtitle = useMemo(() => {
    if (step === 0) return 'Choose what you want us to build.'
    if (step === 1) return 'Pick the level of polish and depth.'
    if (step === 2) return 'Set your realistic delivery window.'
    if (step === 3) return 'Select deliverables so we can price accurately.'
    if (step === 4) return 'Computing premium estimate…'
    return 'Review and send.'
  }, [step])

  const toggleMulti = (current: string[], value: string, set: (v: string[]) => void) => {
    set(
      current.includes(value)
        ? current.filter((x) => x !== value)
        : [...current, value]
    )
  }

  const canEstimate =
    selectedServices.length > 0 &&
    selectedDeliverables.length > 0

  const onEstimate = async () => {
    setError(null)
    setLoading(true)
    setSent(false)
    setStep(4)
    try {
      const res = await fetch('/api/estimate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          services: selectedServices,
          complexity,
          timeline,
          deliverables: selectedDeliverables,
        }),
      })

      const data = (await res.json()) as EstimateResponse
      if (!data?.ok) throw new Error('Estimator failed.')
      setEstimate(data.estimate)
      setStep(5)
    } catch (e: any) {
      setError(e?.message ? String(e.message) : 'Something went wrong.')
      setStep(0)
    } finally {
      setLoading(false)
    }
  }

  const onSend = async () => {
    if (!estimate) return
    setError(null)
    setLoading(true)
    try {
      const message =
        `Pricing estimate request\n\n` +
        `Services: ${selectedServices.join(', ')}\n` +
        `Complexity: ${complexity}\n` +
        `Timeline: ${timeline}\n` +
        `Deliverables: ${selectedDeliverables.join(', ')}\n\n` +
        `Estimated range: ${estimate.range.min.toLocaleString()} - ${estimate.range.max.toLocaleString()}\n` +
        `Recommended package: ${estimate.recommended.name}\n` +
        `Recommended bullets:\n- ${estimate.recommended.bullets.join('\n- ')}\n\n` +
        `Next steps:\n- ${estimate.nextSteps.join('\n- ')}\n`

      const leadRes = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: name.trim() || undefined,
          email: email.trim() || undefined,
          projectType: 'Pricing Estimator',
          message,
          source: 'pricing_estimator',
          meta: {
            selectedServices,
            complexity,
            timeline,
            selectedDeliverables,
          },
        }),
      })

      const leadData = await leadRes.json()
      if (!leadRes.ok || leadData?.ok !== true) throw new Error('Lead forwarding failed.')
      setSent(true)
    } catch (e: any) {
      setError(e?.message ? String(e.message) : 'Could not send estimate.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section aria-label="Pricing Estimator" className="relative">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="relative glass-card rounded-sm border border-dark-border overflow-hidden"
        style={{
          boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
        }}
      >
        <div className="p-8">
          <div className="flex items-start justify-between gap-6 flex-wrap">
            <div>
              <span className="font-mono text-xs text-purple-light tracking-widest uppercase" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                // Estimator
              </span>
              <h2 className="mt-4 text-3xl font-display text-white" style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800 }}>
                Premium Pricing Estimator.
              </h2>
              <p className="text-gray-400 mt-3" style={{ fontFamily: 'DM Sans, sans-serif' }}>{subtitle}</p>
            </div>

            <div className="min-w-[180px]">
              <div className="text-xs font-mono text-gray-600 uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                Step {Math.min(step + 1, 6)} / 6
              </div>
              <div className="mt-2 h-1 w-full bg-white/5 rounded-sm overflow-hidden">
                <motion.div
                  className="h-full bg-purple-prime"
                  initial={{ width: '0%' }}
                  animate={{ width: `${(step / 5) * 100}%` }}
                  transition={{ duration: 0.4 }}
                />
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div key="e0" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }}>
                <div className="mt-8">
                  <div className="text-xs font-mono text-gray-500 uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    Service Tracks
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {serviceTracks.map((s) => {
                      const active = selectedServices.includes(s)
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => toggleMulti(selectedServices, s, setSelectedServices)}
                          className="px-3.5 py-2 text-xs font-mono rounded-sm border transition-all duration-200"
                          style={{
                            fontFamily: 'JetBrains Mono, monospace',
                            borderColor: active ? '#9D4EDD' : 'rgba(255,255,255,0.12)',
                            color: active ? '#9D4EDD' : '#666',
                            background: active ? 'rgba(123,47,190,0.10)' : 'transparent',
                          }}
                        >
                          {s}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="mt-8 flex gap-3">
                  <button
                    className="px-6 py-3 bg-purple-prime text-white text-xs font-semibold rounded-sm hover:shadow-purple transition-all duration-300 disabled:opacity-50"
                    type="button"
                    disabled={!canEstimate}
                    onClick={() => setStep(1)}
                  >
                    Continue
                  </button>
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="e1" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }}>
                <div className="mt-8">
                  <div className="text-xs font-mono text-gray-500 uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    Complexity
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {complexityOptions.map((c) => {
                      const active = complexity === c
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setComplexity(c)}
                          className="px-3.5 py-2 text-xs font-mono rounded-sm border transition-all duration-200"
                          style={{
                            fontFamily: 'JetBrains Mono, monospace',
                            borderColor: active ? '#9D4EDD' : 'rgba(255,255,255,0.12)',
                            color: active ? '#9D4EDD' : '#666',
                            background: active ? 'rgba(123,47,190,0.10)' : 'transparent',
                          }}
                        >
                          {c}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="mt-8 flex gap-3">
                  <button
                    className="px-6 py-3 border border-dark-border text-gray-300 text-xs font-semibold rounded-sm hover:border-white/20 transition-all duration-300"
                    type="button"
                    onClick={() => setStep(0)}
                  >
                    Back
                  </button>
                  <button
                    className="px-6 py-3 bg-purple-prime text-white text-xs font-semibold rounded-sm hover:shadow-purple transition-all duration-300"
                    type="button"
                    onClick={() => setStep(2)}
                  >
                    Continue
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="e2" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }}>
                <div className="mt-8">
                  <div className="text-xs font-mono text-gray-500 uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    Timeline
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {timelineOptions.map((t) => {
                      const active = timeline === t
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTimeline(t)}
                          className="px-3.5 py-2 text-xs font-mono rounded-sm border transition-all duration-200"
                          style={{
                            fontFamily: 'JetBrains Mono, monospace',
                            borderColor: active ? '#9D4EDD' : 'rgba(255,255,255,0.12)',
                            color: active ? '#9D4EDD' : '#666',
                            background: active ? 'rgba(123,47,190,0.10)' : 'transparent',
                          }}
                        >
                          {t}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="mt-8 flex gap-3">
                  <button
                    className="px-6 py-3 border border-dark-border text-gray-300 text-xs font-semibold rounded-sm hover:border-white/20 transition-all duration-300"
                    type="button"
                    onClick={() => setStep(1)}
                  >
                    Back
                  </button>
                  <button
                    className="px-6 py-3 bg-purple-prime text-white text-xs font-semibold rounded-sm hover:shadow-purple transition-all duration-300"
                    type="button"
                    onClick={() => setStep(3)}
                  >
                    Continue
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="e3" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }}>
                <div className="mt-8">
                  <div className="text-xs font-mono text-gray-500 uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    Deliverables
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {deliverables.map((d) => {
                      const active = selectedDeliverables.includes(d)
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => toggleMulti(selectedDeliverables, d, setSelectedDeliverables)}
                          className="px-3.5 py-2 text-xs font-mono rounded-sm border transition-all duration-200"
                          style={{
                            fontFamily: 'JetBrains Mono, monospace',
                            borderColor: active ? '#9D4EDD' : 'rgba(255,255,255,0.12)',
                            color: active ? '#9D4EDD' : '#666',
                            background: active ? 'rgba(123,47,190,0.10)' : 'transparent',
                          }}
                        >
                          {d}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="mt-8 flex gap-3">
                  <button
                    className="px-6 py-3 border border-dark-border text-gray-300 text-xs font-semibold rounded-sm hover:border-white/20 transition-all duration-300"
                    type="button"
                    onClick={() => setStep(2)}
                  >
                    Back
                  </button>
                  <button
                    className="px-6 py-3 bg-neon text-black text-xs font-semibold rounded-sm hover:shadow-neon transition-all duration-300 disabled:opacity-50"
                    type="button"
                    disabled={!canEstimate || loading}
                    onClick={onEstimate}
                  >
                    Get Premium Estimate
                  </button>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="e4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="mt-10 flex items-center justify-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'rgba(123,47,190,0.7)' }} />
                    <div className="text-xs font-mono text-gray-500" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                      Calculating… premium edition.
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 5 && estimate && (
              <motion.div key="e5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="mt-8 space-y-6">
                  <div className="p-6 rounded-sm border border-dark-border bg-dark-card/40">
                    <div className="text-xs font-mono text-gray-500 uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                      Estimated range
                    </div>
                    <div className="text-3xl font-display text-white mt-2" style={{ fontFamily: 'Syne, sans-serif', fontWeight: 900 }}>
                      ${estimate.range.min.toLocaleString()} - ${estimate.range.max.toLocaleString()}
                    </div>
                    <div className="text-gray-400 mt-2 text-sm" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                      Recommended: <span className="text-neon" style={{ color: '#00FF00' }}>{estimate.recommended.name}</span>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-6 rounded-sm border border-dark-border bg-dark-card/30">
                      <div className="text-xs font-mono text-purple-light uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        Includes
                      </div>
                      <ul className="mt-4 space-y-2 text-sm text-gray-300" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                        {estimate.recommended.bullets.map((b, i) => (
                          <li key={i}>• {b}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-6 rounded-sm border border-dark-border bg-dark-card/30">
                      <div className="text-xs font-mono text-gray-500 uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        Next steps
                      </div>
                      <ul className="mt-4 space-y-2 text-sm text-gray-300" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                        {estimate.nextSteps.map((n, i) => (
                          <li key={i}>• {n}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4 items-end">
                    <div>
                      <label className="block text-xs font-mono text-gray-500 mb-2 uppercase tracking-wider" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        Name (optional)
                      </label>
                      <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full bg-transparent border border-dark-border rounded-sm px-4 py-3.5 text-white text-sm placeholder-gray-600 outline-none focus:border-neon/60 transition-all duration-300"
                        style={{ fontFamily: 'DM Sans, sans-serif' }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-gray-500 mb-2 uppercase tracking-wider" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        Email (required)
                      </label>
                      <input
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@email.com"
                        required
                        className="w-full bg-transparent border border-dark-border rounded-sm px-4 py-3.5 text-white text-sm placeholder-gray-600 outline-none focus:border-neon/60 transition-all duration-300"
                        style={{ fontFamily: 'DM Sans, sans-serif' }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                    <button
                      className="px-6 py-3 bg-neon text-black text-xs font-semibold rounded-sm hover:shadow-neon transition-all duration-300 disabled:opacity-50"
                      type="button"
                      onClick={onSend}
                      disabled={loading || !email.trim()}
                    >
                      {sent ? 'Sent!' : loading ? 'Sending…' : 'Send My Estimate'}
                    </button>

                    <button
                      className="px-6 py-3 border border-dark-border text-gray-300 text-xs font-semibold rounded-sm hover:border-white/20 transition-all duration-300"
                      type="button"
                      onClick={() => {
                        setStep(3)
                        setEstimate(null)
                      }}
                      disabled={loading}
                    >
                      Edit Deliverables
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-4 rounded-sm border border-red-500/30 bg-red-500/10 text-red-200"
              style={{ fontFamily: 'DM Sans, sans-serif' }}
            >
              {error}
            </motion.div>
          )}
        </div>
      </motion.div>
    </section>
  )
}

