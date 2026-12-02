// node --test tests/   The two api functions: the cross-site guard, input checks, the key staying server-side, link rewriting,
// and the quote email (spam trap, header-safe fields, reply-to). fetch is replaced, so nothing leaves this machine.
import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { POST as ask } from '../api/ask.js'
import { POST as quote } from '../api/quote.js'

let ip = 0
const req = (body, headers = {}) => new Request('https://envisys.vercel.app/api/x', {
  method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body),
  headers: { 'content-type': 'application/json', 'x-forwarded-for': `10.0.0.${++ip}`, ...headers },
})
let sent
beforeEach(() => { sent = []; process.env.ENVISYS_AI_KEY = 'k'; process.env.RESEND_API_KEY = 'r' })
const reply = (body, status = 200) => { globalThis.fetch = async (url, init) => { sent.push({ url, init }); return new Response(JSON.stringify(body), { status }) } }

test('guard: another site, a cross-site fetch, or a non-JSON body is refused before any work', async () => {
  reply({})
  assert.equal((await ask(req({ question: 'thermal shock chambers' }, { origin: 'https://evil.example' }))).status, 403)
  assert.equal((await ask(req({ question: 'thermal shock chambers' }, { origin: 'https://envisys.pages.dev.evil.example' }))).status, 403) // our name inside someone else's domain
  assert.equal((await ask(req({ question: 'thermal shock chambers' }, { 'sec-fetch-site': 'cross-site' }))).status, 403)
  assert.equal((await ask(req('{"question":"thermal shock chambers"}', { 'content-type': 'text/plain' }))).status, 415)
  assert.equal((await quote(req({ name: 'a', email: 'a@b.co' }, { origin: 'https://evil.example' }))).status, 403)
  assert.equal(sent.length, 0)
})

test('guard: our own pages and localhost are let through', async () => {
  reply({ summary: 's', links: [], in_scope: true })
  for (const origin of ['https://envisys.vercel.app', 'https://www.envisystech.com', 'https://envisystech.com', 'https://envisys-abc123-team.vercel.app', 'https://envisys.pages.dev', 'https://1a2b3c.envisys.pages.dev', 'http://localhost:5173'])
    assert.equal((await ask(req({ question: 'thermal shock chambers' }, { origin }))).status, 200, origin)
})

test('ask: no key means 501, a too short or too long question means 400', async () => {
  delete process.env.ENVISYS_AI_KEY
  assert.equal((await ask(req({ question: 'thermal shock' }))).status, 501)
  process.env.ENVISYS_AI_KEY = 'k'; reply({})
  assert.equal((await ask(req({ question: 'x' }))).status, 400)
  assert.equal((await ask(req({ question: 'a'.repeat(1001) }))).status, 400)
  assert.equal((await ask(req('{bad'))).status, 400)
})

test('ask: the key goes only to envisys.ai, old-site links become local paths, foreign links are dropped', async () => {
  reply({ summary: 'S', in_scope: true, links: [{ title: 'TS', url: 'https://www.envisystech.com/thermal-shock-chamber-small/' }, { title: 'x', url: 'https://evil.example/a' }, { title: 'bad', url: 'not a url' }] })
  const d = await (await ask(req({ question: 'Tell me about thermal shock chambers' }))).json()
  assert.equal(sent[0].url, 'https://envisys.ai/api/ask')
  assert.equal(sent[0].init.headers.Authorization, 'Bearer k')
  assert.deepEqual(d.links, [{ title: 'TS', url: '/thermal-shock-chamber-small/' }])
  assert.equal(JSON.stringify(d).includes('Bearer'), false)
})

test('ask: an upstream error or refusal is reported as 502 without detail', async () => {
  reply({ error: 'Unauthorized' }, 401)
  const r = await ask(req({ question: 'thermal shock chambers' }))
  assert.equal(r.status, 502)
  assert.equal(JSON.stringify(await r.json()).includes('Unauthorized'), false)
})

test('quote: the spam trap answers ok and sends nothing', async () => {
  reply({ id: 'e' })
  const r = await quote(req({ name: 'Bot', email: 'b@b.co', website: 'http://spam' }))
  assert.equal(r.status, 200)
  assert.equal(sent.length, 0)
})

test('quote: name and a valid email are required', async () => {
  reply({ id: 'e' })
  assert.equal((await quote(req({ email: 'a@b.co' }))).status, 400)
  assert.equal((await quote(req({ name: 'A', email: 'not-an-email' }))).status, 400)
  assert.equal(sent.length, 0)
})

test('quote: no header injection, reply-to is the customer, fields are capped', async () => {
  reply({ id: 'e' })
  const r = await quote(req({ name: 'Ann\r\nBcc: x@evil.example', company: 'Acme\nCorp', email: 'ann@acme.co', message: 'line 1\nline 2', phone: '9'.repeat(100) }))
  assert.equal(r.status, 200)
  const mail = JSON.parse(sent[0].init.body)
  assert.equal(sent[0].url, 'https://api.resend.com/emails')
  assert.equal(mail.reply_to, 'ann@acme.co')
  assert.equal(/[\r\n]/.test(mail.subject), false)
  assert.match(mail.text, /Name: Ann Bcc: x@evil\.example\n/) // the newline is gone: the "header" is just text in the body
  assert.match(mail.text, /line 1\nline 2/) // the message keeps its own line breaks
  assert.match(mail.text, /Phone: 9{40}\n/)
})

test('quote: without RESEND_API_KEY the form is told to fall back (501)', async () => {
  delete process.env.RESEND_API_KEY
  assert.equal((await quote(req({ name: 'A', email: 'a@b.co' }))).status, 501)
})
