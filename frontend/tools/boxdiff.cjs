// node tools/boxdiff.cjs [path] [mob] -> every element's box on the dev server (:5199) and the production build (:4173), at the top and a
// few scroll points; lists elements whose size or position differs (the purge removing a rule shows up here)
const p = require('puppeteer')
const path = process.argv[2] || '/', mob = process.argv[3] === 'mob'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
;(async () => {
  const b = await p.launch({ headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
  const grab = async (base) => {
    const g = await b.newPage()
    if (mob) await g.emulate({ viewport: { width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true }, userAgent: 'Mozilla/5.0 (Linux; Android 13) Mobile' }); else await g.setViewport({ width: 1440, height: 900 })
    await g.evaluateOnNewDocument(() => { addEventListener('preloader:done', () => (window.__pd = 1)); addEventListener('page:ready', () => (window.__pd = 1)) })
    await g.goto(base + path, { waitUntil: 'load' }); await g.waitForFunction('window.__pd', { timeout: 90000 }).catch(() => {}); await wait(3000)
    const out = {}
    for (const y of [0, 2500, 6000]) {
      await g.evaluate((y) => window.lenisInstance?.scrollTo(y, { immediate: true }), y); await wait(1500)
      Object.assign(out, await g.evaluate((y) => {
        const o = {}, seen = {}
        for (const e of document.querySelectorAll('body *')) {
          const cls = typeof e.className === 'string' ? e.className.trim().split(/\s+/)[0] : ''
          if (!cls) continue
          const key = `${y}|${e.tagName.toLowerCase()}.${cls}#${(seen[cls] = (seen[cls] || 0) + 1)}`
          const r = e.getBoundingClientRect(), cs = getComputedStyle(e)
          o[key] = [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height), cs.display, cs.position, cs.fontSize]
        }
        return o
      }, y))
    }
    await g.close(); return out
  }
  const dev = await grab(process.env.A || 'http://localhost:5199'), prod = await grab(process.env.B || 'http://localhost:4173')
  const rows = []
  for (const k of Object.keys(dev)) {
    const a = dev[k], c = prod[k]
    if (!c) { rows.push(`only in dev   ${k}`); continue }
    const moved = Math.max(...[0, 1, 2, 3].map((i) => Math.abs(a[i] - c[i])))
    if (moved > 3 || a[4] !== c[4] || a[5] !== c[5] || a[6] !== c[6]) rows.push(`${String(moved).padStart(5)}px ${k}  dev ${a.join(' ')}  prod ${c.join(' ')}`)
  }
  console.log(`${path} ${mob ? 'phone' : 'desktop'}: ${rows.length} differences`); console.log(rows.slice(0, 60).join('\n'))
  await b.close()
})()
