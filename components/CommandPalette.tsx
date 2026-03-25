'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Modal from '@/components/ui/Modal'
import { projects } from '@/lib/projects'

type PaletteItem =
  | { type: 'section'; label: string; id: string; hint?: string }
  | { type: 'project'; label: string; projectId: number; hint?: string; category?: string }

type SectionItem = Extract<PaletteItem, { type: 'section' }>
type ProjectItem = Extract<PaletteItem, { type: 'project' }>

const sections: Array<{ id: string; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'services', label: 'Services' },
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About' },
  { id: 'insights', label: 'Insights' },
  { id: 'contact', label: 'Contact' },
]

export default function CommandPalette() {
  const router = useRouter()
  const reducedMotion = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const inputRef = useRef<HTMLInputElement | null>(null)

  const items: PaletteItem[] = useMemo(() => {
    const q = query.trim().toLowerCase()

    const sectionItems: SectionItem[] = sections.map(s => ({
      type: 'section',
      id: s.id,
      label: `Go to ${s.label}`,
      hint: `Jump to #${s.id}`,
    }))

    const projectItems: ProjectItem[] = projects.map(p => ({
      type: 'project',
      label: p.title,
      projectId: p.id,
      hint: `Open case study`,
      category: p.category,
    }))

    if (!q) return [...sectionItems, ...projectItems]

    const matches = (text: string) => text.toLowerCase().includes(q)

    const filteredSections = sectionItems.filter((s) => matches(s.label) || matches(s.id))
    const filteredProjects = projectItems.filter((p) => matches(p.label) || matches(p.category ?? ''))

    return [...filteredSections, ...filteredProjects]
  }, [query])

  useEffect(() => {
    if (!open) return
    setActiveIndex(0)
    const t = window.setTimeout(() => inputRef.current?.focus(), 0)
    return () => window.clearTimeout(t)
  }, [open])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key?.toLowerCase?.() ?? ''
      const isK = key === 'k'
      const withCmdOrCtrl = e.metaKey || e.ctrlKey
      if (withCmdOrCtrl && isK) {
        e.preventDefault()
        setOpen(prev => !prev)
        return
      }
      if (!open) return

      if (e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
        return
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveIndex((i) => (items.length ? (i + 1) % items.length : 0))
        return
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIndex((i) => (items.length ? (i - 1 + items.length) % items.length : 0))
        return
      }
      if (e.key === 'Enter') {
        e.preventDefault()
        const item = items[activeIndex]
        if (!item) return
        handleSelect(item)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, activeIndex, items])

  const handleSelect = (item: PaletteItem) => {
    setOpen(false)
    setQuery('')

    if (item.type === 'section') {
      const el = document.getElementById(item.id)
      el?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
      return
    }

    router.push(`/projects/${item.projectId}`)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-start justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-2xl"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setOpen(false)
            }}
          />

          <div className="relative w-full max-w-xl mt-20">
            <Modal onClose={() => setOpen(false)} title="Command Palette">
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.98 }}
                transition={{ duration: 0.25 }}
                className="relative glass-card rounded-sm border border-dark-border overflow-hidden"
              >
                <div className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-sm border border-dark-border flex items-center justify-center text-neon">
                      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                        <path d="M7 7L11 11M11 7L7 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                    </div>
                    <input
                      ref={inputRef}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search sections or projects…"
                      className="flex-1 bg-transparent border border-dark-border rounded-sm px-3 py-2 text-sm text-white outline-none focus:border-neon/60"
                      style={{ fontFamily: 'DM Sans, sans-serif' }}
                    />
                  </div>

                  <div className="mt-3 text-xs font-mono text-gray-600 uppercase tracking-widest">
                    Tip: Use ↑ ↓ to navigate, Enter to open.
                  </div>
                </div>

                <div className="max-h-[320px] overflow-auto border-t border-dark-border">
                  {items.length === 0 ? (
                    <div className="p-4 text-sm text-gray-400">No matches.</div>
                  ) : (
                    items.map((item, i) => {
                      const active = i === activeIndex
                      return (
                        <button
                          key={`${item.type}-${item.type === 'section' ? item.id : item.projectId}-${i}`}
                          type="button"
                          onMouseEnter={() => {
                            setActiveIndex(i)
                            if (item.type === 'project') {
                              router.prefetch(`/projects/${item.projectId}`)
                            }
                          }}
                          onClick={() => handleSelect(item)}
                          className="w-full text-left px-4 py-3 border-b border-dark-border last:border-b-0 transition-all duration-200"
                          style={{
                            background: active ? 'rgba(0,255,0,0.08)' : 'transparent',
                          }}
                        >
                          <div className="flex items-center justify-between gap-4">
                            <div className="text-sm font-semibold" style={{ fontFamily: 'Syne, sans-serif' }}>
                              {item.type === 'section' ? item.label : item.label}
                            </div>
                            {item.type === 'project' && item.category && (
                              <div className="text-xs font-mono text-gray-500" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                                {item.category}
                              </div>
                            )}
                          </div>
                          {item.hint && (
                            <div className="mt-1 text-xs text-gray-500" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                              {item.hint}
                            </div>
                          )}
                        </button>
                      )
                    })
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

