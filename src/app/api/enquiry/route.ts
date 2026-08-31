import { NextResponse } from 'next/server'
import { z } from 'zod'

/**
 * ENQUIRY DELIVERY — PRD F6, the rule that matters most on this project.
 *
 * `delivered: true` is returned ONLY when the downstream endpoint confirmed it took
 * the enquiry. If ENQUIRY_WEBHOOK_URL is not configured (PRD open question Q1) this
 * returns 503 — never a silent success. The client shows its error state with a
 * mailto fallback.
 *
 * A form that reports success without delivering is invisible in QA and loses real
 * leads, so the failure path is the default and success is the exception.
 */
export const runtime = 'nodejs'

const schema = z.object({
  name: z.string().trim().min(1).max(120),
  company: z.string().trim().max(160).optional(),
  email: z.string().trim().email().max(200),
  market: z.string().trim().min(1).max(80),
  intent: z.string().trim().min(1).max(2000),
  website: z.string().max(0).optional(), // honeypot
})

export async function POST(request: Request) {
  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return NextResponse.json({ delivered: false, reason: 'bad_request' }, { status: 400 })
  }

  // Honeypot first: a filled trap fails schema validation too, so checking it after
  // the parse reported every bot as 'invalid' and hid the signal from the logs.
  if (
    typeof payload === 'object' &&
    payload !== null &&
    typeof (payload as { website?: unknown }).website === 'string' &&
    (payload as { website: string }).website.length > 0
  ) {
    return NextResponse.json({ delivered: false, reason: 'rejected' }, { status: 400 })
  }

  // Re-validate server-side. Client validation is a convenience, never a boundary.
  const parsed = schema.safeParse(payload)
  if (!parsed.success) {
    return NextResponse.json({ delivered: false, reason: 'invalid' }, { status: 400 })
  }

  const endpoint = process.env.ENQUIRY_WEBHOOK_URL
  if (!endpoint) {
    return NextResponse.json({ delivered: false, reason: 'not_configured' }, { status: 503 })
  }

  const { website: _hp, ...enquiry } = parsed.data
  void _hp

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...enquiry, source: 'aeo-landing', receivedAt: new Date().toISOString() }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) {
      return NextResponse.json({ delivered: false, reason: 'downstream' }, { status: 502 })
    }
    return NextResponse.json({ delivered: true }, { status: 200 })
  } catch {
    return NextResponse.json({ delivered: false, reason: 'unreachable' }, { status: 502 })
  }
}
