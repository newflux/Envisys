// Cloudflare Pages reads _headers and _redirects from the output folder. vercel.json stays the one source: this writes both into
// dist after the build, so the two hosts always serve the same headers and redirects.
import { readFileSync, writeFileSync } from 'node:fs'

const v = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'))
const dist = new URL('../dist/', import.meta.url)

// redirects: Vercel's :path* is Pages' * (and :splat in the target); :name placeholders are the same. A rule whose source is just
// its target plus a slash is dropped: Pages strips trailing slashes itself, and the rule would loop.
const lines = []
for (const r of v.redirects) {
  if (r.has) continue // host-conditioned: the Vercel copy forwarding to the real domain, nothing to do on Pages
  const src = r.source.replace(/:\w+\*/g, '*')
  const to = r.destination.replace(/:\w+\*/g, ':splat')
  if (src.replace(/\/$/, '') === to) continue
  if (/[()?]/.test(src)) throw new Error(`regex redirect has no Pages form: ${r.source}`)
  lines.push(`${src} ${to} ${r.permanent ? 308 : 307}`)
}
if (lines.length > 2000) throw new Error('Pages allows 2000 redirects')
// exact rules first, pattern rules (* or :name) last: Pages counts every rule after the first pattern rule against its 100-rule
// dynamic budget and ignores the rest (Cloudflare docs: static before dynamic). With the patterns first only ~100 rules worked.
const dyn = (l) => /[:*]/.test(l.split(' ')[0])
if (lines.filter(dyn).length > 100) throw new Error('Pages allows 100 pattern redirects')
writeFileSync(new URL('_redirects', dist), [...lines.filter((l) => !dyn(l)), ...lines.filter(dyn)].join('\n') + '\n')

// headers: the security headers on every path, the year-long cache on hashed build files, the month cache on media folders.
// shortcut: /products and /blog hold both pages and images, and Pages rules cannot match by file extension, so they keep the default
// revalidate-each-visit caching (cheap 304s); move their images under /media if repeat-visit speed there ever matters.
const all = v.headers.find((h) => h.source === '/(.*)').headers
const media = v.headers.find((h) => h.source.startsWith('/(media|'))
const dirs = media.source.match(/^\/\(([^)]+)\)/)[1].split('|').filter((d) => d !== 'products' && d !== 'blog')
const block = (path, hs) => `${path}\n${hs.map((h) => `  ${h.key}: ${h.value}`).join('\n')}\n`
const out = [
  block('/*', [...all, { key: 'Strict-Transport-Security', value: 'max-age=63072000' /* not includeSubDomains: crm, webmail and the cPanel hosts may not all serve HTTPS */ }]),
  block('/assets/*', v.headers.find((h) => h.source === '/assets/(.*)').headers),
  ...dirs.map((d) => block(`/${d}/*`, media.headers)),
  // the pages.dev address is a working copy, not a second site for search engines (the real one is envisystech.com)
  block('https://:project.pages.dev/*', [{ key: 'X-Robots-Tag', value: 'noindex' }]),
  block('https://:version.:project.pages.dev/*', [{ key: 'X-Robots-Tag', value: 'noindex' }]),
]
writeFileSync(new URL('_headers', dist), out.join('\n'))
console.log(`cf-config: ${lines.length} redirects, ${out.length} header rules`)
