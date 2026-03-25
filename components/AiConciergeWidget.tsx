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

const budgets = ['25k-50k', '50k-100k', '100k+', 'Not sure']
const timelines = ['2-4 weeks', '4-6 weeks', '6-8 weeks', '8+ weeks', 'Not sure']

type ConciergeResponse = {
  ok: boolean
  proposal: {
    headline: string
    summary: string
    budgetRange: { min: number; max: number }
    timeline: string
    approach: string[]
    deliverables: string[]
    nextSteps: string[]
  }
}

export default function AiConciergeWidget() {
  const [step, setStep] = useState<0 | 1 | 2 | 3 | 4 | 5>(0)
  const [goals, setGoals] = useState('')
  const [selectedServices, setSelectedServices] = useState<string[]>(['Web Development'])
  const [budget, setBudget] = useState(budgets[1])
  const [timeline, setTimeline] = useState(timelines[1])

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')

  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [proposal, setProposal] = useState<ConciergeResponse['proposal'] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const subtitle = useMemo(() => {
    if (step === 0) return 'Tell us what you’re building. We’ll translate it into a premium plan.'
    if (step === 1) return 'Select the capabilities you want included.'
    if (step === 2) return 'Choose a budget posture. We’ll refine scope after kickoff.'
    if (step === 3) return 'Pick a timeline. We’ll propose a realistic milestone plan.'
    if (step === 4) return 'Generating a luxury proposal…'
    return 'Review and send your request.'
  }, [step])

  const toggleService = (s: string) => {
    setSelectedServices((prev) => {
      const exists = prev.includes(s)
      if (exists) return prev.filter((x) => x !== s)
      return [...prev, s]
    })
  }

  const canGenerate = goals.trim().length >= 10 && selectedServices.length > 0

  const onGenerate = async () => {
    setError(null)
    setLoading(true)
    setSent(false)
    setStep(4)

    try {
      const res = await fetch('/api/concierge', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          goals,
          services: selectedServices,
          budget,
          timeline,
        }),
      })

      const data = (await res.json()) as ConciergeResponse
      if (!data?.ok) throw new Error('Concierge failed.')
      setProposal(data.proposal)
      setStep(5)
    } catch (e: any) {
      setError(e?.message ? String(e.message) : 'Something went wrong.')
      setStep(0)
    } finally {
      setLoading(false)
    }
  }

  const onSend = async () => {
    if (!proposal) return
    setError(null)
    setLoading(true)
    try {
      const message =
        `Concierge proposal\n\n${proposal.headline}\n\n${proposal.summary}\n\n` +
        `Approach:\n- ${proposal.approach.join('\n- ')}\n\n` +
        `Deliverables:\n- ${proposal.deliverables.join('\n- ')}\n\n` +
        `Next steps:\n- ${proposal.nextSteps.join('\n- ')}\n`

      const leadRes = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: name.trim() || undefined,
          email: email.trim() || undefined,
          projectType: 'AI Concierge',
          message,
          source: 'concierge_widget',
          meta: {
            selectedServices,
            budget,
            timeline,
          },
        }),
      })

      const leadData = await leadRes.json()
      if (!leadRes.ok || leadData?.ok !== true) throw new Error('Lead forwarding failed.')
      setSent(true)
    } catch (e: any) {
      setError(e?.message ? String(e.message) : 'Could not send request.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section aria-label="AI Concierge" className="relative">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(135deg, rgba(0,255,0,0.05), rgba(123,47,190,0.05), rgba(199,125,255,0.05))',
          filter: 'blur(18px)',
          opacity: 0.8,
        }}
      />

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
              <span className="font-mono text-xs text-neon tracking-widest uppercase" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                // Concierge
              </span>
              <h2 className="mt-4 text-3xl font-display text-white" style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800 }}>
                Luxury AI Concierge.
              </h2>
              <p className="text-gray-400 mt-3" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                {subtitle}
              </p>
            </div>

            <div className="min-w-[180px]">
              <div className="text-xs font-mono text-gray-600 uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                Step {Math.min(step + 1, 6)} / 6
              </div>
              <div className="mt-2 h-1 w-full bg-white/5 rounded-sm overflow-hidden">
                <motion.div
                  className="h-full bg-neon"
                  initial={{ width: '0%' }}
                  animate={{ width: `${(step / 5) * 100}%` }}
                  transition={{ duration: 0.4 }}
                />
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div
                key="s0"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
              >
                <div className="mt-8 space-y-5">
                  <div>
                    <label className="block text-xs font-mono text-gray-500 mb-2 uppercase tracking-wider" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                      Project Goals
                    </label>
                    <textarea
                      required
                      rows={5}
                      placeholder="What outcome do you want? What would make this feel premium?"
                      value={goals}
                      onChange={(e) => setGoals(e.target.value)}
                      className="w-full bg-transparent border border-dark-border rounded-sm px-4 py-3.5 text-white text-sm placeholder-gray-600 outline-none focus:border-neon/60 transition-all duration-300 resize-none"
                      style={{ fontFamily: 'DM Sans, sans-serif' }}
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="h-1.5 w-1.5 rounded-full bg-neon" />
                    <p className="text-xs text-gray-500" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                      Tip: include your audience + what you want to feel.
                    </p>
                  </div>
                </div>

                <div className="mt-8 flex gap-3">
                  <button
                    className="px-6 py-3 bg-neon text-black text-xs font-semibold rounded-sm hover:shadow-neon transition-all duration-300 disabled:opacity-50"
                    disabled={!canGenerate}
                    onClick={() => setStep(1)}
                    type="button"
                  >
                    Continue
                  </button>
                  <button
                    className="px-6 py-3 border border-dark-border text-gray-300 text-xs font-semibold rounded-sm hover:border-white/20 transition-all duration-300"
                    type="button"
                    onClick={() => {
                      setGoals('A premium platform that feels high-end, loads fast, and converts with confidence.')
                    }}
                  >
                    Use Example
                  </button>
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="s1" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }}>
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
                          onClick={() => toggleService(s)}
                          className="px-3.5 py-2 text-xs font-mono rounded-sm border transition-all duration-200"
                          style={{
                            fontFamily: 'JetBrains Mono, monospace',
                            borderColor: active ? '#00FF00' : 'rgba(255,255,255,0.12)',
                            color: active ? '#00FF00' : '#666',
                            background: active ? 'rgba(0,255,0,0.08)' : 'transparent',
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
                    className="px-6 py-3 border border-dark-border text-gray-300 text-xs font-semibold rounded-sm hover:border-white/20 transition-all duration-300"
                    type="button"
                    onClick={() => setStep(0)}
                  >
                    Back
                  </button>
                  <button
                    className="px-6 py-3 bg-neon text-black text-xs font-semibold rounded-sm hover:shadow-neon transition-all duration-300"
                    type="button"
                    onClick={() => setStep(2)}
                  >
                    Continue
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="s2" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }}>
                <div className="mt-8">
                  <div className="text-xs font-mono text-gray-500 uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    Budget Posture
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {budgets.map((b) => {
                      const active = budget === b
                      return (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setBudget(b)}
                          className="px-3.5 py-2 text-xs font-mono rounded-sm border transition-all duration-200"
                          style={{
                            fontFamily: 'JetBrains Mono, monospace',
                            borderColor: active ? '#00FF00' : 'rgba(255,255,255,0.12)',
                            color: active ? '#00FF00' : '#666',
                            background: active ? 'rgba(0,255,0,0.08)' : 'transparent',
                          }}
                        >
                          {b === 'Not sure' ? 'Not sure' : `$${b}`}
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
                    className="px-6 py-3 bg-neon text-black text-xs font-semibold rounded-sm hover:shadow-neon transition-all duration-300"
                    type="button"
                    onClick={() => setStep(3)}
                  >
                    Continue
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="s3" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }}>
                <div className="mt-8">
                  <div className="text-xs font-mono text-gray-500 uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    Timeline
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {timelines.map((t) => {
                      const active = timeline === t
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTimeline(t)}
                          className="px-3.5 py-2 text-xs font-mono rounded-sm border transition-all duration-200"
                          style={{
                            fontFamily: 'JetBrains Mono, monospace',
                            borderColor: active ? '#00FF00' : 'rgba(255,255,255,0.12)',
                            color: active ? '#00FF00' : '#666',
                            background: active ? 'rgba(0,255,0,0.08)' : 'transparent',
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
                    onClick={() => setStep(2)}
                  >
                    Back
                  </button>
                  <button
                    className="px-6 py-3 bg-neon text-black text-xs font-semibold rounded-sm hover:shadow-neon transition-all duration-300"
                    type="button"
                    onClick={onGenerate}
                    disabled={loading}
                  >
                    Generate Proposal
                  </button>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="s4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="mt-10 flex items-center justify-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'rgba(0,255,0,0.6)' }} />
                    <div className="text-xs font-mono text-gray-500" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                      Drafting your premium plan…
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 5 && proposal && (
              <motion.div key="s5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="mt-8 space-y-6">
                  <div className="p-6 rounded-sm border border-dark-border bg-dark-card/40">
                    <div className="text-xs font-mono text-gray-500 uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                      {proposal.budgetRange.min.toLocaleString()} - {proposal.budgetRange.max.toLocaleString()} estimated
                    </div>
                    <h3 className="text-2xl font-display text-white mt-3" style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800 }}>
                      {proposal.headline}
                    </h3>
                    <p className="text-gray-400 mt-3" style={{ fontFamily: 'DM Sans, sans-serif' }}>{proposal.summary}</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-6 rounded-sm border border-dark-border bg-dark-card/30">
                      <div className="text-xs font-mono text-neon uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        Approach
                      </div>
                      <ul className="mt-4 space-y-2 text-sm text-gray-300" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                        {proposal.approach.map((a, i) => (
                          <li key={i}>• {a}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-6 rounded-sm border border-dark-border bg-dark-card/30">
                      <div className="text-xs font-mono text-purple-light uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        Deliverables
                      </div>
                      <ul className="mt-4 space-y-2 text-sm text-gray-300" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                        {proposal.deliverables.map((d, i) => (
                          <li key={i}>• {d}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="p-6 rounded-sm border border-dark-border bg-dark-card/30">
                    <div className="text-xs font-mono text-gray-500 uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                      Next Steps
                    </div>
                    <ul className="mt-4 space-y-2 text-sm text-gray-300" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                      {proposal.nextSteps.map((n, i) => (
                        <li key={i}>• {n}</li>
                      ))}
                    </ul>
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
                        Email (required to send)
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
                      {sent ? 'Sent!' : loading ? 'Sending…' : 'Send Request to OmniCreva'}
                    </button>

                    <button
                      className="px-6 py-3 border border-dark-border text-gray-300 text-xs font-semibold rounded-sm hover:border-white/20 transition-all duration-300"
                      type="button"
                      onClick={() => {
                        setStep(3)
                        setProposal(null)
                      }}
                      disabled={loading}
                    >
                      Edit Inputs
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

