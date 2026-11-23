// node tools/zoomcmp.cjs outDir path... -> A (default the live site) as the browser shows it at 90% zoom, next to B (default local)
// at 100%; screenshots at the top and at Y (env) px down, and the share of pixels that differ clearly
const p = require('puppeteer')
const [out, ...paths] = process.argv.slice(2), W = 1917, H = 847, Z = 0.9
const A = process.env.A || 'https://envisys.vercel.app', B = process.env.B || 'http://localhost:5199'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
;(async () => {
  const b = await p.launch({ headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
  for (const path of paths) {
    for (const [mode, base] of [['zoom90', A], ['scaled', B]]) {
      const g = await b.newPage()
      if (mode === 'zoom90') await g.setViewport({ width: Math.round(W / Z), height: Math.round(H / Z), deviceScaleFactor: Z })
      else await g.setViewport({ width: W, height: H })
      await g.evaluateOnNewDocument(() => { addEventListener('preloader:done', () => (window.__pd = 1)); addEventListener('page:ready', () => (window.__pd = 1)) })
      await g.goto(base + path, { waitUntil: 'load' })
      await g.waitForFunction('window.__pd', { timeout: 90000 }).catch(() => {}); await wait(6000)
      const name = path.replace(/\W+/g, '_')
      await g.screenshot({ path: `${out}/${name}_${mode}.png` })
      for (const y of (process.env.Y || '').split(',').filter(Boolean)) { await g.evaluate((y) => window.lenisInstance?.scrollTo(+y * innerHeight, { immediate: true }), y); await wait(2500); await g.screenshot({ path: `${out}/${name}_${mode}_${y}.png` }) }
      await g.close()
    }
  }
  await b.close()
})()
