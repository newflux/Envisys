// Prints every model's data sheet to a PDF in public/datasheets/<code>.pdf, from the same code the site uses (src/utils/dataSheet.ts,
// src/utils/officialSheets.ts), so a PDF always matches its page. Re-run after the spec data changes:
//   node tools/datasheets.mjs            (from frontend/)
// Official sheets (src/data/*-specs.json): one PDF per model code; series with a model table (config/details.ts studio): one per model.
import { createServer } from 'vite'
import puppeteer from 'puppeteer'
import http from 'node:http'
import { readFileSync, mkdirSync, existsSync, statSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { join, extname, dirname } from 'node:path'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), PUB = join(ROOT, 'public'), OUT = join(PUB, 'datasheets')

// the sheets' fonts and photos come from public/, served here for the browser that prints them
const TYPES = { '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' }
// photos print at ~150 x 190 px: a small JPEG copy each (made below), or every PDF carries the full photo (~1 MB a sheet)
const THUMBS = join(tmpdir(), 'envisys-sheet-thumbs')
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), t = join(THUMBS, u.replace(/[\/]/g, '_') + '.jpg')
  if (existsSync(t)) { r.writeHead(200, { 'Content-Type': 'image/jpeg' }); return r.end(readFileSync(t)) }
  const f = join(PUB, u)
  if (!f.startsWith(PUB) || !existsSync(f) || !statSync(f).isFile()) { r.writeHead(404); return r.end() }
  r.writeHead(200, { 'Content-Type': TYPES[extname(f)] ?? 'application/octet-stream', 'Access-Control-Allow-Origin': '*' }); r.end(readFileSync(f))
}).listen(0)
const origin = `http://localhost:${srv.address().port}`

const vite = await createServer({ root: ROOT, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { dataSheetHtml } = await vite.ssrLoadModule('/src/utils/dataSheet.ts')
const { everySheet, sheetFile } = await vite.ssrLoadModule('/src/utils/officialSheets.ts')
const { details } = await vite.ssrLoadModule('/src/config/details.ts')
const { products, modelShots } = await vite.ssrLoadModule('/src/config/products.ts')
const bySlug = (s) => products.find((p) => p.slug === s)

const jobs = [] // [code, html]
const OFFICIAL = { et: 'et', em: 'mini', vib: 'vibration-shakers', etfs: 'temperature-forcing', etc: 'chillers' }
for (const [src, slug] of Object.entries(OFFICIAL)) {
  const p = bySlug(slug), file = JSON.parse(readFileSync(join(ROOT, 'src/data', `${src}-specs.json`), 'utf8'))
  for (const sheet of everySheet(src, file, modelShots, origin)) jobs.push([sheet.code, dataSheetHtml({ series: p.name, brochure: p.brochure, sheet }, origin).html])
}
for (const [slug, d] of Object.entries(details)) {
  const p = bySlug(slug)
  if (!p || !d.studio) continue
  for (const m of d.studio.models) if (!jobs.some(([c]) => c === m.name)) jobs.push([m.name, dataSheetHtml({ series: p.name, s: d.studio, m, brochure: p.brochure }, origin).html])
}

// the small copies: every photo the sheets use, 300 px wide on white, JPEG
mkdirSync(THUMBS, { recursive: true })
const photos = [...new Set(jobs.flatMap(([, h]) => [...h.matchAll(new RegExp(`src="${origin}(/[^"]+)"`, 'g'))].map((m) => m[1])))]
execFileSync('python', ['-c', `import sys,json
from PIL import Image
pub,out=sys.argv[1],sys.argv[2]
for u in json.loads(sys.argv[3]):
    im=Image.open(pub+u).convert('RGBA'); im.thumbnail((300,380)); bg=Image.new('RGB',im.size,(255,255,255)); bg.paste(im,mask=im.split()[3])
    bg.save(out+'/'+u.replace('/','_').replace(chr(92),'_')+'.jpg',quality=82)`, PUB, THUMBS, JSON.stringify(photos)])

mkdirSync(OUT, { recursive: true })
const b = await puppeteer.launch({ headless: 'new' })
const g = await b.newPage()
const made = new Set()
let bytes = 0
for (const [code, html] of jobs) {
  await g.setContent(html, { waitUntil: 'load', timeout: 60000 })
  await g.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))) })
  const name = sheetFile(code).split('/').pop()
  const pdf = await g.pdf({ printBackground: true, preferCSSPageSize: true })
  writeFileSync(join(OUT, name), pdf); made.add(name); bytes += pdf.length
}
// sheets of models that no longer exist are removed
for (const f of readdirSync(OUT)) if (f.endsWith('.pdf') && !made.has(f)) unlinkSync(join(OUT, f))
await b.close(); await vite.close(); srv.close()
console.log(`${made.size} data sheets, ${(bytes / 1e6).toFixed(1)} MB, in public/datasheets`)
