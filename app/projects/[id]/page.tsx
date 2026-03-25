import type { Metadata } from 'next'
import Link from 'next/link'
import { getProjectById } from '@/lib/projects'

export async function generateMetadata({
  params,
}: {
  params: { id: string }
}): Promise<Metadata> {
  const project = getProjectById(params.id)
  if (!project) {
    return {
      title: 'Project Not Found — OmniCreva',
      description: 'This project case study could not be found.',
    }
  }

  return {
    title: `${project.title} — OmniCreva`,
    description: project.description,
    openGraph: {
      title: `${project.title} — OmniCreva`,
      description: project.description,
      type: 'website',
      locale: 'en_US',
    },
  }
}

export default function ProjectCaseStudyPage({ params }: { params: { id: string } }) {
  const project = getProjectById(params.id)

  if (!project) {
    return (
      <div className="relative bg-dark-base overflow-hidden min-h-screen">
        <div className="max-w-3xl mx-auto px-6 py-24">
          <h1 className="text-4xl font-display text-white" style={{ fontFamily: 'Syne, sans-serif', fontWeight: 900 }}>
            Project not found
          </h1>
          <p className="text-gray-400 mt-4" style={{ fontFamily: 'DM Sans, sans-serif' }}>
            The case study you’re looking for doesn’t exist (or the ID is invalid).
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 mt-8 bg-neon text-black rounded-sm font-semibold text-sm"
            style={{ fontFamily: 'Syne, sans-serif' }}
          >
            Back to Home
            <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    )
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `${project.title} — OmniCreva`,
    description: project.description,
  }

  return (
    <div className="relative bg-dark-base overflow-hidden min-h-screen">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20">
        {/* Breadcrumb / back */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-sm font-semibold text-gray-400 hover:text-white transition-colors"
            style={{ fontFamily: 'Syne, sans-serif' }}
          >
            ← Back to site
          </Link>
        </div>

        {/* Hero */}
        <section className="mt-8">
          <div
            className="rounded-sm border border-dark-border overflow-hidden"
            style={{
              background: 'linear-gradient(145deg, rgba(255,255,255,0.02) 0%, rgba(10,10,10,1) 100%)',
              boxShadow: `0 0 80px ${project.color}10`,
            }}
          >
            <div className="relative p-10">
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: `radial-gradient(circle at 20% 10%, ${project.color}22 0%, transparent 50%), radial-gradient(circle at 80% 60%, rgba(0,255,0,0.10) 0%, transparent 55%)`,
                }}
              />

              <div className="relative">
                <div className="flex items-start justify-between gap-6 flex-wrap">
                  <div>
                    <div
                      className="text-xs font-mono text-gray-500 uppercase tracking-widest"
                      style={{ fontFamily: 'JetBrains Mono, monospace' }}
                    >
                      {project.category} · {project.year}
                    </div>
                    <h1
                      className="mt-4 text-5xl font-display text-white"
                      style={{ fontFamily: 'Syne, sans-serif', fontWeight: 900 }}
                    >
                      {project.title}
                    </h1>
                    <p className="text-gray-400 mt-4 text-lg max-w-2xl leading-relaxed" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                      {project.description}
                    </p>
                  </div>

                  <div className="text-right">
                    <div
                      className="text-6xl font-display opacity-20"
                      style={{ fontFamily: 'Syne, sans-serif', fontWeight: 900, color: project.color }}
                    >
                      {String(project.id).padStart(2, '0')}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 justify-end">
                      {project.tags.slice(0, 4).map(t => (
                        <span
                          key={t}
                          className="px-3 py-1 text-xs font-mono rounded-sm border"
                          style={{
                            fontFamily: 'JetBrains Mono, monospace',
                            borderColor: `${project.color}30`,
                            color: `${project.color}90`,
                            background: `${project.color}08`,
                          }}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex gap-3 flex-wrap">
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 bg-neon text-black rounded-sm font-semibold text-sm inline-flex items-center gap-2 hover:shadow-neon transition-all duration-300"
                    style={{ fontFamily: 'Syne, sans-serif' }}
                  >
                    Open Live Website
                    <span aria-hidden>↗</span>
                  </a>

                  <Link
                    href="/#contact"
                    className="px-6 py-3 border border-dark-border text-gray-300 rounded-sm font-semibold text-sm inline-flex items-center gap-2 hover:border-white/20 transition-all duration-300"
                    style={{ fontFamily: 'Syne, sans-serif' }}
                  >
                    Start a Project
                    <span aria-hidden>→</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Content sections */}
        <section className="mt-12 grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-sm border border-dark-border bg-dark-card/30 p-8">
              <div className="text-xs font-mono text-neon uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                Overview
              </div>
              <p className="text-gray-400 mt-4 leading-relaxed" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                We designed this build to feel luxurious and modern, while maintaining a performance-first foundation.
                The experience focuses on clarity, conversion, and a motion system that elevates interactions without sacrificing stability.
              </p>
            </div>

            <div className="rounded-sm border border-dark-border bg-dark-card/30 p-8">
              <div className="text-xs font-mono text-purple-light uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                What We Built
              </div>
              <ul className="mt-4 space-y-2 text-sm text-gray-300" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                <li>• Visual system with neon + glass styling language</li>
                <li>• Conversion-focused layout and micro-interactions</li>
                <li>• Engineering approach designed for real-world reliability</li>
                <li>• Optional AI-ready architecture patterns based on your goals</li>
              </ul>
            </div>

            <div className="rounded-sm border border-dark-border bg-dark-card/30 p-8">
              <div className="text-xs font-mono text-gray-500 uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                Outcomes (typical)
              </div>
              <ul className="mt-4 space-y-2 text-sm text-gray-300" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                <li>• Higher lead quality through clearer flows</li>
                <li>• Faster perceived performance with premium loading UX</li>
                <li>• Increased engagement thanks to motion + narrative</li>
              </ul>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-sm border border-dark-border bg-dark-card/30 p-8">
              <div className="text-xs font-mono text-gray-500 uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                Tech Stack (from tags)
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {project.tags.map(t => (
                  <span key={t} className="px-3 py-1 text-xs font-mono rounded-sm border" style={{ fontFamily: 'JetBrains Mono, monospace', borderColor: 'rgba(255,255,255,0.12)', color: '#fff', background: 'rgba(255,255,255,0.03)' }}>
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-sm border border-dark-border bg-dark-card/30 p-8">
              <div className="text-xs font-mono text-neon uppercase tracking-widest" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                Suggested timeline
              </div>
              <div className="mt-4 text-sm text-gray-300 leading-relaxed" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                Discovery + system setup (1-2 weeks) → Design + iteration (1-2 weeks) → Build + polish (2-4 weeks) → Launch + refinement.
              </div>
            </div>
          </aside>
        </section>

        <div className="mt-12 section-divider" />

        {/* JSON-LD */}
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </div>
    </div>
  )
}

