// POST /api/quote: the quote form, emailed to the sales inbox through Resend (resend.com, free up to 3,000 emails a month).
// Vercel env: RESEND_API_KEY (required), QUOTE_TO (default enquiry@envisystech.com), QUOTE_FROM (a sender on a domain verified in
// Resend, e.g. "Envisys website <website@envisystech.com>"; until the domain is verified Resend only delivers to its account owner).
// Not configured: 501, and the form falls back to the visitor's email app (the old behaviour).
import { refuse } from './_guard.js'

const LIMITS = { name: 120, company: 160, email: 160, phone: 40, range: 200, message: 4000, chambers: 300, page: 300 }
const hits = new Map()

export async function POST(request) {
  const no = refuse(request)
  if (no) return no
  const key = process.env.RESEND_API_KEY
  if (!key) return Response.json({ error: 'not configured' }, { status: 501 })

  const ip = (request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown'
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60_000)
  if (recent.length >= 5) return Response.json({ error: 'too many requests, please call or email us' }, { status: 429 })
  hits.set(ip, [...recent, now])

  let f = {}
  try { f = await request.json() } catch { return Response.json({ error: 'bad request' }, { status: 400 }) }
  if (f.website) return Response.json({ ok: true }) // the hidden field only bots fill in: accept silently, send nothing
  const v = Object.fromEntries(Object.entries(LIMITS).map(([k, n]) => [k, String(f[k] ?? '').replace(/[\r\n]+/g, k === 'message' ? '\n' : ' ').trim().slice(0, n)]))
  if (!v.name) return Response.json({ error: 'Please add your name' }, { status: 400 })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) return Response.json({ error: 'Please add a valid email' }, { status: 400 })

  const text = [`Name: ${v.name}`, `Company: ${v.company || '-'}`, `Email: ${v.email}`, `Phone: ${v.phone || '-'}`, `Chamber: ${v.chambers || '-'}`,
    `Range: ${v.range || '-'}`, `Sent from: ${v.page || '-'}`, '', v.message || '(no message)'].join('\n')
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        from: process.env.QUOTE_FROM || 'Envisys website <website@envisystech.com>', // envisystech.com is verified in Resend
        to: [process.env.QUOTE_TO || 'enquiry@envisystech.com'],
        reply_to: v.email,
        subject: `Quote request · ${v.company || v.name}`,
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!r.ok) return Response.json({ error: 'could not send' }, { status: 502 })
    return Response.json({ ok: true })
  } catch {
    return Response.json({ error: 'could not send' }, { status: 504 })
  }
}
