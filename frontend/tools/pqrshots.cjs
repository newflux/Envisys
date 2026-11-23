// node tools/pqrshots.cjs outDir -> ET page: envelope with verified points, measured chart (cooling, heating), qualification, spec photo, gallery
const p = require('puppeteer')
const out = process.argv[2], wait = (ms) => new Promise((r) => setTimeout(r, ms))
;(async () => {
  const b = await p.launch({ headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu'] })
  for (const mob of [0, 1]) {
    const g = await b.newPage(), k = mob ? 'm' : 'd'
    g.on('pageerror', (e) => console.log('pageerror', e.message))
    if (mob) await g.emulate({ viewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, userAgent: 'Mozilla/5.0 (Linux; Android 13) Mobile' }); else await g.setViewport({ width: 1440, height: 900 })
    await g.goto('http://localhost:4173' + (process.env.PAGE || '/products/et'), { waitUntil: 'load' }); await wait(4500)
    const to = async (sel, off = 0) => { await g.evaluate((sel, off) => { const e = typeof sel === 'number' ? document.querySelectorAll('.vz')[sel] : document.querySelector(sel); window.lenisInstance.scrollTo(e, { immediate: true, offset: off }) }, sel, off); await wait(2800) }
    await to(0); await g.screenshot({ path: `${out}/${k}_env.png` })
    await to(1); await g.screenshot({ path: `${out}/${k}_cool.png` })
    await g.evaluate(() => [...document.querySelectorAll('.mc-tabs button')][1].click()); await wait(2600); await g.screenshot({ path: `${out}/${k}_heat.png` })
    await g.evaluate(() => [...document.querySelectorAll('.mc-tabs button')][2].click()); await wait(2600); await g.screenshot({ path: `${out}/${k}_full.png` })
    await to('.ql', -20); await g.screenshot({ path: `${out}/${k}_ql.png` })
    await to('.ss-pick', -60); await g.screenshot({ path: `${out}/${k}_spec.png` }); await g.evaluate(() => [...document.querySelectorAll('.ss-list button')].at(-1)?.click()); await wait(1200); await g.screenshot({ path: `${out}/${k}_spec6.png` })
    await to('#build', -40); await g.screenshot({ path: `${out}/${k}_build.png` })
    await to('#technical', -20); await g.screenshot({ path: `${out}/${k}_tech.png` }); await g.evaluate(() => [...document.querySelectorAll('.sc-seg button')].find((x) => x.textContent.trim() === 'Bench top')?.click()); await wait(900); await g.screenshot({ path: `${out}/${k}_tech_bench.png` })
    await g.close()
  }
  await b.close()
})()
