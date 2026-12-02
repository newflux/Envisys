// Scroll-smoothness check: node tools/scrollfps.mjs mid|high (needs a preview server on :4174). Share of slow frames per tenth of the landing.
// scroll the landing top to bottom in 40 s and record every frame: the share of slow frames (> 33 ms = under 30 fps) per tenth of the page
import puppeteer from 'puppeteer'
const tier = process.argv[2]
const b = await puppeteer.launch({ headless: 'new', args: ['--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage(); await p.setViewport({ width: 1536, height: 864 })
await p.goto(`http://localhost:4174/?tier=${tier}`, { waitUntil: 'networkidle2', timeout: 120000 })
await p.evaluate(() => new Promise((r) => { addEventListener('preloader:done', r, { once: true }); setTimeout(r, 25000) }))
await new Promise((r) => setTimeout(r, 2500))
await p.evaluate(() => document.getElementById('ck')?.remove())
const res = await p.evaluate(() => new Promise((done) => {
  const l = window.lenisInstance, max = l.limit, T = 40000, t0 = performance.now(), frames = []
  let last = t0
  const step = (now) => {
    const k = Math.min(1, (now - t0) / T); l.scrollTo(max * k, { immediate: true })
    frames.push([k, now - last]); last = now
    k < 1 ? requestAnimationFrame(step) : done(frames)
  }
  requestAnimationFrame(step)
}))
const seg = Array.from({ length: 10 }, (_, i) => res.filter(([k]) => k >= i / 10 && k < (i + 1) / 10))
console.log(tier.padEnd(5), 'avg fps', Math.round(1000 / (res.reduce((s, f) => s + f[1], 0) / res.length)), '| slow frames per tenth:', seg.map((s) => Math.round(100 * s.filter((f) => f[1] > 33).length / Math.max(1, s.length)) + '%').join(' '))
await b.close()
