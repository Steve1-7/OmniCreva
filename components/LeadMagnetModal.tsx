'use client'

import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Modal from '@/components/ui/Modal'

export default function LeadMagnetModal() {
  const reducedMotion = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [sent, setSent] = useState(false)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const storageKey = useMemo(() => 'omnicreva_lead_magnet_shown_v1', [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      if (window.localStorage.getItem(storageKey)) return
    } catch {
      // Ignore storage issues.
    }

    const projectEl = document.getElementById('projects')
    const contactEl = document.getElementById('contact')
    const candidates = [projectEl, contactEl].filter(Boolean) as HTMLElement[]
    if (!candidates.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((e) => e.isIntersecting)
        if (!hit) return

        observer.disconnect()
        // Mark as shown immediately so it doesn't reopen on quick scroll.
        try {
          window.localStorage.setItem(storageKey, '1')
        } catch {
          // ignore
        }

        window.setTimeout(() => setOpen(true), reducedMotion ? 0 : 900)
      },
      { threshold: 0.35 }
    )

    candidates.forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [storageKey, reducedMotion])

  const onSend = async () => {
    setError(null)
    setLoading(true)
    try {
      const leadRes = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: name.trim() || undefined,
          email: email.trim() || undefined,
          projectType: 'Lead Magnet',
          source: 'lead_magnet_modal',
          message: 'Requested the premium OmniCreva proposal checklist.',
        }),
      })

      const data = await leadRes.json()
      if (!leadRes.ok || data?.ok !== true) throw new Error('Lead forwarding failed.')
      setSent(true)
    } catch (e: any) {
      setError(e?.message ? String(e.message) : 'Could not submit.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-start justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            className="absolute inset-0 bg-black/90 backdrop-blur-2xl"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setOpen(false)
            }}
          />

          <div className="relative w-full max-w-lg mt-20">
            <Modal onClose={() => setOpen(false)} title="Lead Magnet">
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.98 }}
                transition={{ duration: 0.25 }}
                className="glass-card rounded-sm border border-dark-border overflow-hidden"
              >
                <div className="p-7">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs font-mono text-neon uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        // Premium Checklist
                      </div>
                      <h3 className="text-2xl font-display text-white mt-3" style={{ fontFamily: 'Syne, sans-serif', fontWeight: 900 }}>
                        OmniCreva Proposal Checklist
                      </h3>
                      <p className="text-gray-400 mt-3" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                        Get a short, high-signal checklist to help you prepare the exact info we need for a luxury-quality proposal.
                      </p>
                    </div>
                  </div>

                  {sent ? (
                    <div className="mt-6 p-5 rounded-sm border border-neon/20 bg-neon/5">
                      <div className="text-sm text-neon font-semibold">Sent.</div>
                      <div className="text-gray-300 mt-2 text-sm" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                        We’ll email the checklist shortly. Meanwhile, feel free to explore your concierge or estimate outputs.
                      </div>
                    </div>
                  ) : (
                    <div className="mt-6 space-y-4">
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

                      {error && (
                        <div className="p-4 rounded-sm border border-red-500/30 bg-red-500/10 text-red-200 text-sm" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                          {error}
                        </div>
                      )}

                      <div className="flex gap-3 items-center justify-end pt-2">
                        <button
                          type="button"
                          className="px-5 py-2.5 border border-dark-border text-gray-300 text-xs font-semibold rounded-sm hover:border-white/20 transition-all duration-300"
                          onClick={() => setOpen(false)}
                          disabled={loading}
                        >
                          Not now
                        </button>
                        <button
                          type="button"
                          className="px-5 py-2.5 bg-neon text-black text-xs font-semibold rounded-sm hover:shadow-neon transition-all duration-300 disabled:opacity-50"
                          onClick={onSend}
                          disabled={loading || !email.trim() || sent}
                        >
                          {loading ? 'Sending…' : 'Send checklist'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </Modal>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

