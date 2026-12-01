// Captures the landing's 3D hero as a still (the poster the page opens on, see index.html #poster): the canvas only, every bit of
// HTML text and UI hidden, after the intro has finished. Desktop is shot ultra-wide (2560 × 1080) so any narrower screen crops its
// sides exactly as the 3D camera does (fixed vertical field of view); the phone shot uses the phone scene (smaller hero word).
// usage: node tools/poster.cjs [baseUrl]   (serve dist first) -> public/media/poster-desk.png, poster-phone.png (then tools/poster.py)
const p = require('puppeteer')
const base = process.argv[2] || 'http://localhost:4173'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const HIDE = `header, [class*="Header_"], .Hero_overlayWrapper, #ck, #poster, .scroll-down, .start-screen__footer-left, [class*="cursor"], [class*="Cursor"] { visibility: hidden !important; opacity: 0 !important; }`
;(async () => {
  const b = await p.launch({ headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] })
  for (const [name, vp] of [['desk', { width: 2560, height: 1080, deviceScaleFactor: 1 }], ['phone', { width: 700, height: 844, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true }]]) {
    const g = await b.newPage()
    await g.setViewport(vp)
    await g.evaluateOnNewDocument(() => { try { localStorage.setItem('envisys-cookies', 'no') } catch {} ; window.__noPoster = true })
    await g.goto(base + '/?noposter', { waitUntil: 'load' })
    await wait(32000)            // preloader, shader warm-up and the intro (laser reveal, hero entrance)
    await g.addStyleTag({ content: HIDE }); await wait(800)
    await g.screenshot({ path: `public/media/poster-${name}.png` })
    console.log('captured', name)
    await g.close()
  }
  await b.close()
})()
