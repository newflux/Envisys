// node tools/phoneshots.cjs outDir /path [y1,y2,...] -> phone (360 x 700, like a 720px Android in a custom tab) screenshots at scroll points; BASE env picks the server
const p = require('puppeteer')
const [out, path, ys = '0'] = process.argv.slice(2)
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
;(async () => {
  const b = await p.launch({ headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
  const g = await b.newPage()
  await g.emulate({ viewport: { width: 360, height: 700, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36' })
  g.on('pageerror', (e) => console.log('pageerror', e.message))
  await g.evaluateOnNewDocument(() => { addEventListener('preloader:done', () => (window.__pd = 1)); addEventListener('page:ready', () => (window.__pd = 1)) })
  await g.goto((process.env.BASE || 'http://localhost:5199') + path, { waitUntil: 'load' })
  await g.waitForFunction('window.__pd', { timeout: 90000 }).catch(() => console.log('no ready event')); await wait(2500)
  if (process.env.MENU) { await g.evaluate(() => document.querySelector('.mobile-hamburger')?.click()); await wait(1200) }
  console.log('height', await g.evaluate(() => (document.querySelector('#scroller') || document.scrollingElement).scrollHeight))
  for (const y of ys.split(',').map(Number)) {
    await g.evaluate((y) => window.lenisInstance ? window.lenisInstance.scrollTo(y, { immediate: true }) : (document.querySelector('#scroller') || document.scrollingElement).scrollTo(0, y), y); await wait(1800)
    await g.screenshot({ path: `${out}/p${String(y).padStart(5, '0')}.png` })
  }
  await b.close()
})()
