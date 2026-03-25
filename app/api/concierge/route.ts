import { NextResponse } from 'next/server'

type ConciergeInput = {
  name?: string
  email?: string
  goals?: string
  services?: string[] // e.g. ['Web Development', 'AI Automation']
  budget?: string // free text like "50k-100k" or "$25k"
  timeline?: string // e.g. "6-8 weeks"
  notes?: string
}

function clampNumber(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

function extractBudgetRange(budget?: string) {
  if (!budget) return null
  const nums = budget.match(/[\d,.]+/g)?.map(s => Number(s.replace(/,/g, '')))
  if (!nums || nums.length === 0) return null

  // Heuristic: if two numbers are present, treat them as min/max. Otherwise scale.
  if (nums.length >= 2) {
    const min = Math.min(nums[0], nums[1])
    const max = Math.max(nums[0], nums[1])
    return { min: Math.round(min), max: Math.round(max) }
  }

  const v = nums[0]
  return { min: Math.round(v * 0.8), max: Math.round(v * 1.2) }
}

function premiumTemplate(input: ConciergeInput) {
  const services = Array.isArray(input.services) ? input.services : []
  const goals = (input.goals ?? '').trim()
  const timeline = (input.timeline ?? '').trim() || 'an aggressive, client-friendly timeline'
  const budgetHint = (input.budget ?? '').trim() || 'a premium investment'
  const budgetRange = extractBudgetRange(input.budget) ?? { min: 25000, max: 150000 }

  const serviceKey = services.join(' | ').toLowerCase()

  const approach: string[] = [
    'A boutique discovery sprint to map outcomes, constraints, and measurable success criteria.',
    'A design system built for speed: glassy UI foundations, component-level tokens, and motion guidelines.',
    'Production-grade engineering with performance budgets and a “wow but stable” interaction layer.',
  ]

  if (serviceKey.includes('ai') || serviceKey.includes('automation') || serviceKey.includes('llm')) {
    approach.push('Agent-ready AI integration: routing, guardrails, and a clean human-in-the-loop experience.')
  }

  if (serviceKey.includes('data') || serviceKey.includes('analytics')) {
    approach.push('Instrumentation and dashboards: signal-first analytics that your team can use immediately.')
  }

  const deliverables: string[] = [
    'Brand-aligned UI/UX with an enterprise-grade component library',
    'High-performance web build with conversion-focused layout and accessibility',
    'Launch checklist, monitoring plan, and iterative improvement roadmap',
  ]

  if (serviceKey.includes('ai') || serviceKey.includes('automation')) {
    deliverables.push('LLM-powered feature: personalized flows, automated summaries, and structured outputs')
  }
  if (serviceKey.includes('strategy')) {
    deliverables.push('Growth blueprint: positioning, messaging, and experiment plan')
  }

  const nextSteps = [
    'Confirm your top 3 success metrics (what must be true after launch?)',
    'Share any existing brand assets and examples you love',
    'We’ll schedule a short kickoff and deliver a proposal with scope + milestones',
  ]

  const headline = goals ? `Proposal for: ${goals.slice(0, 48)}${goals.length > 48 ? '…' : ''}` : 'Luxury Digital Build Proposal'

  return {
    headline,
    summary:
      `Based on your inputs, we’ll craft a premium digital experience that feels “high-end” while staying fast, stable, and measurable. ` +
      `Your target is ${timeline}, with a budget posture of ${budgetHint}.`,
    budgetRange,
    timeline,
    approach,
    deliverables,
    nextSteps,
  }
}

export async function POST(req: Request) {
  let input: ConciergeInput
  try {
    input = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 })
  }

  const openAiKey = process.env.OPENAI_API_KEY

  // Always return something deterministic; optionally enhance with an LLM.
  const fallback = premiumTemplate(input)

  if (!openAiKey) {
    return NextResponse.json({ ok: true, proposal: fallback })
  }

  try {
    const prompt = [
      `You are a senior boutique agency concierge. Generate a premium proposal in JSON.`,
      `Return ONLY JSON.`,
      `Schema: { "headline": string, "summary": string, "budgetRange": { "min": number, "max": number }, "timeline": string, "approach": string[], "deliverables": string[], "nextSteps": string[] }`,
      `Input: ${JSON.stringify(input)}`,
      `Constraints: be concise but luxurious. Keep arrays 3-5 items each.`,
    ].join('\n')

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 9000)

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${openAiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0.4,
        messages: [
          { role: 'system', content: 'You only output valid JSON.' },
          { role: 'user', content: prompt },
        ],
      }),
      signal: controller.signal,
    })

    clearTimeout(timeout)

    if (!res.ok) {
      return NextResponse.json({ ok: true, proposal: fallback, llm: { used: false } })
    }

    const data = (await res.json()) as any
    const content = data?.choices?.[0]?.message?.content

    if (typeof content !== 'string') {
      return NextResponse.json({ ok: true, proposal: fallback, llm: { used: false } })
    }

    const parsed = JSON.parse(content) as typeof fallback
    return NextResponse.json({ ok: true, proposal: parsed, llm: { used: true } })
  } catch {
    return NextResponse.json({ ok: true, proposal: fallback, llm: { used: false } })
  }
}

