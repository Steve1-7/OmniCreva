import { NextResponse } from 'next/server'

type LeadPayload = {
  name?: string
  email?: string
  projectType?: string
  message?: string
  source?: string
  meta?: Record<string, unknown>
}

function isValidEmail(email: string) {
  // Simple, pragmatic validation.
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export async function POST(req: Request) {
  let payload: LeadPayload
  try {
    payload = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 })
  }

  const emailOk = payload.email ? isValidEmail(payload.email) : false
  const hasMessage = Boolean(payload.message && payload.message.trim().length > 0)

  if (!emailOk && !hasMessage) {
    return NextResponse.json(
      { ok: false, error: 'Provide a valid `email` or a non-empty `message`.' },
      { status: 400 }
    )
  }

  const lead = {
    ...payload,
    receivedAt: new Date().toISOString(),
  }

  const webhookUrl = process.env.LEAD_WEBHOOK_URL

  if (!webhookUrl) {
    if (process.env.NODE_ENV !== 'production') {
      // eslint-disable-next-line no-console
      console.log('[lead] dev payload:', lead)
    }
    return NextResponse.json({ ok: true, dev: true })
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)

  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(lead),
      signal: controller.signal,
    })

    if (!res.ok) {
      const text = await res.text().catch(() => '')
      return NextResponse.json(
        { ok: false, error: 'Webhook forwarding failed', details: text },
        { status: 502 }
      )
    }

    return NextResponse.json({ ok: true })
  } catch (e: unknown) {
    return NextResponse.json(
      { ok: false, error: 'Webhook forwarding error', details: String(e) },
      { status: 502 }
    )
  } finally {
    clearTimeout(timeout)
  }
}

