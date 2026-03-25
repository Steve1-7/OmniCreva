import { NextResponse } from 'next/server'

type EstimateInput = {
  services?: string[]
  complexity?: 'Essential' | 'Growth' | 'Premium' | string
  timeline?: string
  deliverables?: string[]
}

const COMPLEXITY_MULTIPLIER: Record<string, number> = {
  Essential: 0.75,
  Growth: 1.0,
  Premium: 1.35,
}

function parseTimeline(timeline?: string) {
  const s = (timeline ?? '').toLowerCase()
  // Very rough heuristic.
  if (s.includes('2') && (s.includes('week') || s.includes('weeks'))) return { speed: 1.25 }
  if (s.includes('4') && s.includes('week')) return { speed: 1.1 }
  if (s.includes('6') && s.includes('week')) return { speed: 1.0 }
  if (s.includes('8') && s.includes('week')) return { speed: 0.95 }
  return { speed: 1.0 }
}

function computeEstimate(input: EstimateInput) {
  const services = Array.isArray(input.services) ? input.services : []
  const deliverables = Array.isArray(input.deliverables) ? input.deliverables : []

  const complexityKey = input.complexity ?? 'Growth'
  const complexity = COMPLEXITY_MULTIPLIER[complexityKey] ?? 1.0

  const { speed } = parseTimeline(input.timeline)

  const serviceBase: Record<string, number> = {
    'Web Development': 30000,
    'Full-Stack App': 60000,
    'UI/UX Design': 25000,
    'AI Automation': 55000,
    'Data Analytics': 45000,
    'Digital Strategy': 20000,
    'Other': 18000,
  }

  const deliverableBase: Record<string, number> = {
    'Design System': 20000,
    'Responsive UI': 9000,
    'Landing Page': 6000,
    'Marketing Website': 12000,
    'Dashboard': 25000,
    'LLM Features': 32000,
    'Integrations': 18000,
    'Analytics & Tracking': 14000,
    'Automation Workflows': 22000,
    'QA & Performance Pass': 9000,
  }

  const baseFromServices = services.reduce((sum, s) => sum + (serviceBase[s] ?? 16000), 0)
  const baseFromDeliverables = deliverables.reduce((sum, d) => sum + (deliverableBase[d] ?? 9000), 0)

  // If user didn't pick anything, still produce a premium estimate.
  const raw = (baseFromServices + baseFromDeliverables) || 55000

  const min = Math.round(raw * complexity * speed * 0.85)
  const max = Math.round(raw * complexity * speed * 1.2)

  const recommendedTier = complexityKey === 'Premium' ? 'OmniElite' : complexityKey === 'Essential' ? 'OmniLaunch' : 'OmniScale'

  const packageMap: Record<string, { name: string; bullets: string[] }> = {
    OmniLaunch: {
      name: 'OmniLaunch',
      bullets: [
        'Conversion-focused UX + polished motion layer',
        'Performance-first engineering with measurable goals',
        'Launch checklist and refinement pass',
      ],
    },
    OmniScale: {
      name: 'OmniScale',
      bullets: [
        'Design system foundations + reusable components',
        'Advanced interaction, responsiveness, and analytics instrumentation',
        'Milestone-driven delivery with a clear roadmap',
      ],
    },
    OmniElite: {
      name: 'OmniElite',
      bullets: [
        'Boutique concierge discovery + agent-ready architecture where relevant',
        'Deep product polish: accessibility, QA, monitoring, and iterative optimization',
        'End-to-end delivery plan with post-launch growth iteration',
      ],
    },
  }

  return {
    range: { min, max },
    recommended: packageMap[recommendedTier],
    nextSteps: [
      'We confirm scope and success metrics in a short kickoff call',
      'You receive a milestone plan with deliverables and timeline',
      'We begin with discovery + design system setup',
    ],
    breakdown: {
      rawBase: raw,
      complexityKey,
      timelineHint: input.timeline ?? null,
      services,
      deliverables,
    },
  }
}

export async function POST(req: Request) {
  let input: EstimateInput
  try {
    input = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 })
  }

  const estimate = computeEstimate(input)
  return NextResponse.json({ ok: true, estimate })
}

