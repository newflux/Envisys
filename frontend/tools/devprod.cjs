// node tools/devprod.cjs outDir [path...] -> the same page from the dev server (:5199) and the production build (:4173), at the same
// scroll points; saves both shots (compare them with tools/imgdiff.py)
const p = require('puppeteer'), fs = require('fs')
const out = process.argv[2], paths = process.argv.slice(3).length ? process.argv.slice(3) : ['/about', '/products/et', '/resources', '/verticals/rentals', '/standards']
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
;(async () => {
  const b = await p.launch({ headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu'] })
  const shot = async (base, path, fracs, mob) => {
    const g = await b.newPage()
    if (mob) await g.emulate({ viewport: { width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true }, userAgent: 'Mozilla/5.0 (Linux; Android 13) Mobile' }); else await g.setViewport({ width: 1440, height: 900 })
    await g.goto(base + path, { waitUntil: 'load' }); await wait(6000)
    await g.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}.rv{opacity:1!important;transform:none!important}' })
    const H = await g.evaluate(() => document.querySelector('#scroller')?.scrollHeight || document.body.scrollHeight)
    const res = []
    for (const f of fracs) { await g.evaluate((y) => window.lenisInstance?.scrollTo(y, { immediate: true }), Math.round((H - 900) * f)); await wait(900); res.push(await g.screenshot()) }
    await g.close(); return { H, res }
  }
  for (const mob of [0, 1]) for (const path of paths) {
    const fr = [0, 0.25, 0.5, 0.75]
    const a = await shot('http://localhost:5199', path, fr, mob), c = await shot('http://localhost:4173', path, fr, mob)
    const k = (mob ? 'm' : 'd') + path.replace(/\W+/g, '_')
    a.res.forEach((buf, i) => { fs.writeFileSync(`${out}/${k}_${i}_dev.png`, buf); fs.writeFileSync(`${out}/${k}_${i}_prod.png`, c.res[i]) })
    console.log(`${k}: height dev ${a.H} prod ${c.H}`)
  }
  await b.close()
})()
