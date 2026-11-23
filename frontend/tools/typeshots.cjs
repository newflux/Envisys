// node tools/typeshots.cjs outDir [path] -> desktop + phone screenshots down a page, for checking type
const p = require('puppeteer')
const out = process.argv[2], path = process.argv[3] || '/products/et'
;(async () => {
  const b = await p.launch({ headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu'] })
  for (const mob of [0, 1]) {
    const g = await b.newPage(), k = mob ? 'm' : 'd'
    if (mob) await g.emulate({ viewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, userAgent: 'Mozilla/5.0 (Linux; Android 13) Mobile' }); else await g.setViewport({ width: 1440, height: 900 })
    await g.goto('http://localhost:4173' + path, { waitUntil: 'load' }); await new Promise((r) => setTimeout(r, 4500))
    const ids = await g.evaluate(() => [...document.querySelectorAll('.ps-cover > section, .ps-cover section[id]')].map((e, i) => i))
    const H = await g.evaluate(() => document.querySelector('#scroller').scrollHeight)
    const n = mob ? 10 : 8
    for (let i = 0; i < n; i++) { await g.evaluate((y) => window.lenisInstance.scrollTo(y, { immediate: true }), Math.round(((H - 900) * i) / (n - 1))); await new Promise((r) => setTimeout(r, 1300)); await g.screenshot({ path: `${out}/${k}${i}.png` }) }
    await g.close()
  }
  await b.close()
})()
