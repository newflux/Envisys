// POST /api/ask {question} -> {summary, links, in_scope}: the site's search box asks Envisys AI (envisys.ai/api/ask) through here,
// so the API key stays on the server (Vercel env ENVISYS_AI_KEY, never in the browser or the repo).
// Links to the old site (envisystech.com/...) come back as paths on this site: its redirects take each one to the new page.
import { refuse } from './_guard.js'

const ENDPOINT = 'https://envisys.ai/api/ask'
const hits = new Map() // ip -> recent request times (per server instance: a light brake, the API has its own limits)

export async function POST(request) {
  const no = refuse(request)
  if (no) return no
  const key = process.env.ENVISYS_AI_KEY
  if (!key) return Response.json({ error: 'not configured' }, { status: 501 })

  const ip = (request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown'
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 60_000)
  if (recent.length >= 20) return Response.json({ error: 'too many questions, try again in a minute' }, { status: 429 })
  hits.set(ip, [...recent, now])

  let question = ''
  try { question = String((await request.json()).question ?? '').replace(/\s+/g, ' ').trim() } catch { /* not JSON */ }
  if (question.length < 3 || question.length > 1000) return Response.json({ error: 'a question of 3 to 1000 characters' }, { status: 400 })

  try {
    const r = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({ question }),
      signal: AbortSignal.timeout(15_000),
    })
    if (!r.ok) return Response.json({ error: 'the assistant is unavailable' }, { status: 502 })
    const d = await r.json()
    const links = (Array.isArray(d.links) ? d.links : []).flatMap((l) => {
      try {
        const u = new URL(String(l.url))
        if (!/(^|\.)envisystech\.com$|(^|\.)envisys\.vercel\.app$/.test(u.hostname)) return []
        return [{ title: String(l.title || '').slice(0, 120), url: u.pathname + u.search }]
      } catch { return [] }
    }).slice(0, 4)
    return Response.json({ summary: String(d.summary || '').slice(0, 2000), links, in_scope: !!d.in_scope }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return Response.json({ error: 'the assistant did not answer in time' }, { status: 504 })
  }
}
