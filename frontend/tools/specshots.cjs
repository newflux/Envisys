// node tools/specshots.cjs outDir -> the ET Specification section: visual view (two models), table view; desktop + phone
const p = require('puppeteer')
const out = process.argv[2], wait = (ms) => new Promise((r) => setTimeout(r, ms))
;(async () => {
  const b = await p.launch({ headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu'] })
  for (const mob of [0, 1]) {
    const g = await b.newPage(), k = mob ? 'm' : 'd'
    if (mob) await g.emulate({ viewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, userAgent: 'Mozilla/5.0 (Linux; Android 13) Mobile' }); else await g.setViewport({ width: 1440, height: 900 })
    await g.goto('http://localhost:4173/products/et', { waitUntil: 'load' }); await wait(4500)
    const to = async (sel, off = 0) => { await g.evaluate((sel, off) => window.lenisInstance.scrollTo(document.querySelector(sel), { immediate: true, offset: off }), sel, off); await wait(1400) }
    await to('.ss-pick', -60); await g.screenshot({ path: `${out}/${k}_v1.png` })
    await g.evaluate(() => [...document.querySelectorAll('.ss-list button')][3]?.click()); await wait(700); await to(mob ? '.ss-data' : '.ss-pick', -60); await g.screenshot({ path: `${out}/${k}_v2.png` })
    await to('.ss-extra', -200); await g.screenshot({ path: `${out}/${k}_x.png` })
    await g.close()
  }
  await b.close()
})()
