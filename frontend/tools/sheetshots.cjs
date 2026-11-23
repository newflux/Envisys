// node tools/sheetshots.cjs outDir -> ET technical data table: default, 10 °C/min −70, show all, a data sheet; desktop + phone
const p = require('puppeteer')
const out = process.argv[2], wait = (ms) => new Promise((r) => setTimeout(r, ms))
;(async () => {
  const b = await p.launch({ headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu'] })
  for (const mob of [0, 1]) {
    const g = await b.newPage(), k = mob ? 'm' : 'd'
    g.on('pageerror', (e) => console.log('pageerror', e.message))
    if (mob) await g.emulate({ viewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, userAgent: 'Mozilla/5.0 (Linux; Android 13) Mobile' }); else await g.setViewport({ width: 1440, height: 900 })
    await g.goto('http://localhost:4173/products/et', { waitUntil: 'load' }); await wait(4500)
    const to = async () => { await g.evaluate(() => window.lenisInstance.scrollTo(document.querySelector('#technical'), { immediate: true, offset: -20 })); await wait(1400) }
    await to(); await g.screenshot({ path: `${out}/${k}_t1.png` })
    await g.evaluate(() => { const bs = [...document.querySelectorAll('.sc-seg button')]; bs.find((x) => x.textContent.startsWith('10'))?.click(); bs.find((x) => x.textContent.includes('70'))?.click() }); await wait(600); await to(); await g.screenshot({ path: `${out}/${k}_t2.png` })
    await g.evaluate(() => document.querySelector('.sc-more button').click()); await wait(800); await to()
    await g.evaluate(() => window.lenisInstance.scrollTo(window.lenisInstance.scroll + 800, { immediate: true })); await wait(1200); await g.screenshot({ path: `${out}/${k}_t3.png` })
    if (!mob) { const [pop] = await Promise.all([new Promise((r) => b.once('targetcreated', (t) => r(t.page()))), g.evaluate(() => document.querySelector('.sc-dl').click())]); await wait(1500); await pop.setViewport({ width: 860, height: 1200 }); await pop.emulateMediaType('print'); await pop.screenshot({ path: `${out}/sheet.png`, fullPage: true }) }
    await g.close()
  }
  await b.close()
})()
