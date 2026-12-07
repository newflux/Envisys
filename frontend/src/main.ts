import { createApp } from 'vue'
import Clarity from '@microsoft/clarity'
import { tier, chamberModel } from './utils/device'
import './assets/icomat.css'
import './assets/style.css'
import './assets/tokens.css'

// One page per path (no router: the nav links are plain hrefs). Anything unknown falls back to the landing page.
const pages: Record<string, () => Promise<typeof import('./App.vue')>> = {
  '/about': () => import('./pages/AboutPage.vue'),
  '/products': () => import('./pages/ProductsPage.vue'),
  '/verticals': () => import('./pages/VerticalsPage.vue'),
  '/industries': () => import('./pages/IndustriesPage.vue'),
  '/resources': () => import('./pages/ResourcesPage.vue'),
  '/environmental-test-chambers-in-stock': () => import('./pages/InStockPage.vue'),
  '/standards': () => import('./pages/StandardsPage.vue'),
  '/contact-us': () => import('./pages/ContactPage.vue'),
  '/privacy': () => import('./pages/LegalPage.vue'),
  '/terms': () => import('./pages/LegalPage.vue')
}
// Microsoft Clarity (heatmaps, scroll depth, recordings): live site only, so local testing never shows up in the data
// It starts on the visitor's first scroll, tap, key or mouse move, so it stays off the page-load path (its script and cookies
// arrived during load before). shortcut: sessions with no interaction at all go unrecorded; its cookies are switched off in the
// Clarity dashboard (Settings, Setup, Cookies), not here.
const live = import.meta.env.PROD && location.hostname !== 'localhost'
// Cookie choice (privacy policy): Clarity uses cookies only after "Accept"; "Decline" keeps it cookieless. Asked once, stored in
// this browser; the footer's Cookies link asks again. (Clarity's dashboard must have cookies on and consent mode required.)
const KEY = 'envisys-cookies'
const choice = () => { try { return localStorage.getItem(KEY) } catch { return null } }
let clarityOn = false
const applyConsent = () => { if (clarityOn && choice()) Clarity.consentV2({ ad_Storage: 'denied', analytics_Storage: choice() === 'yes' ? 'granted' : 'denied' }) }
// Google Analytics 4 with Consent Mode (advanced): on the real domain it loads with Clarity on the first interaction. Until the
// visitor accepts, consent stays denied and Google gets only cookieless pings (no cookies, no identifiers: counts and modelled
// visitors); Accept switches analytics cookies on. Ads storage is never granted. Enhanced measurement (GA settings) records
// WhatsApp/outbound clicks and PDF downloads; the site adds generate_lead (quote sent) and ai_question.
// GA_OLD: the property the WordPress site used (SEO team's, holds the history); every page view and event goes to both
const GA = 'G-3YSRG149JE', GA_OLD = 'G-L9B9QZHH4K'
let gaOn = false
const analytics = () => (choice() === 'yes' ? 'granted' : 'denied')
const ga = () => {
  const w = window as any
  if (gaOn) { w.gtag('consent', 'update', { analytics_storage: analytics() }); return }
  if (!location.hostname.endsWith('envisystech.com')) return
  gaOn = true
  w.dataLayer = w.dataLayer || []
  w.gtag = function () { w.dataLayer.push(arguments) } // gtag.js reads the arguments object itself, not an array
  w.gtag('consent', 'default', { analytics_storage: analytics(), ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
  w.gtag('js', new Date()); w.gtag('config', GA); w.gtag('config', GA_OLD)
  const s = document.createElement('script'); s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${GA}`; document.head.appendChild(s)
}
if (live) {
  const ev = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll'] as const
  const start = () => { ev.forEach((e) => removeEventListener(e, start)); Clarity.init('zdlb48i7f7'); clarityOn = true; applyConsent(); ga() }
  ev.forEach((e) => addEventListener(e, start, { passive: true, once: true }))
  if (location.search.includes('gtm_debug=')) start() // Google Tag Assistant opens the page with ?gtm_debug and expects the tags at once
  // real visitors' load times (Core Web Vitals) per page, in the Vercel dashboard; cookieless, served from this site
  if (location.hostname.endsWith('vercel.app')) import('@vercel/speed-insights').then(({ injectSpeedInsights }) => injectSpeedInsights()) // Vercel only: elsewhere its endpoint does not exist
}
function cookieNotice() {
  if (document.getElementById('ck')) return
  const el = document.createElement('div')
  el.id = 'ck'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Cookies')
  el.innerHTML = `<style>#ck{position:fixed;left:16px;bottom:16px;z-index:2147483000;max-width:min(420px,calc(100vw - 32px));box-sizing:border-box;padding:20px 22px;border-radius:18px;background:#0d1626;color:#e9eef5;font:15px/1.5 Geist,Helvetica,Arial,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.35)}#ck p{margin:0 0 14px}#ck a{color:#9cc3ff}#ck div{display:flex;gap:10px}#ck button{margin:0;flex:1;padding:12px 16px;border-radius:40px;border:1px solid rgba(255,255,255,.3);background:transparent;color:inherit;font:inherit;cursor:pointer}#ck button.y{background:#fff;border-color:#fff;color:#0d1626}</style>
<p>We use cookies to see how visitors use the site and to make it better. See our <a href="/privacy">privacy policy</a>.</p><div><button type="button" class="n">Decline</button><button type="button" class="y">Accept</button></div>`
  const pick = (v: string) => { try { localStorage.setItem(KEY, v) } catch { /* private mode: asked again next visit */ } el.remove(); applyConsent(); ga() }
  el.querySelector('.y')!.addEventListener('click', () => pick('yes'))
  el.querySelector('.n')!.addEventListener('click', () => pick('no'))
  document.body.appendChild(el)
}
// shown with the first paint, as consent notices are: shown later, its text became the page's "largest paint" (Google timed the home at 3-5 s)
if (!choice()) cookieNotice()
addEventListener('envisys:cookies', cookieNotice)

// Big photos decoded on the scroll path froze scrolling for 150-350 ms as each came into view; async decoding lets the frame go
// out first and the picture follow a frame later. Set on every <img> the pages add.
new MutationObserver((ms) => { for (const m of ms) m.addedNodes.forEach((n) => { if (n instanceof Element) (n.tagName === 'IMG' ? [n] : n.querySelectorAll('img')).forEach((i) => ((i as HTMLImageElement).decoding = 'async')) }) }).observe(document.documentElement, { childList: true, subtree: true })

const path = location.pathname.replace(/\/+$/, '') || '/'
const product = path.startsWith('/products/')
const vertical = path.startsWith('/verticals/')
if (path.startsWith('/standards/')) pages[path] = () => import('./pages/StandardsPage.vue')
if (path.startsWith('/blog/')) pages[path] = () => import('./pages/BlogPage.vue')
// the express factory has a page of its own; the other verticals share one
if (path === '/verticals/express') pages[path] = () => import('./pages/ExpressPage.vue')
else if (vertical) pages[path] = () => import('./pages/VerticalPage.vue')
const landing = !pages[path] && !product
const boot = () => (pages[path] ?? (product ? () => import('./pages/ProductPage.vue') : () => import('./App.vue')))().then(async ({ default: Root }) => {
  const app = createApp(Root)
  // only the landing page draws with TresJS; importing it here keeps three.js out of every other page
  if (landing) app.use((await import('@tresjs/core')).default)
  app.mount('#app')
})

// Weakest tier: the landing opens on a still of its 3D hero (#poster, written by seo.ts). The live page (three.js, the scene) loads
// once the page is idle or on the first move, scroll, touch or key (the preloader runs silent: window.__poster), and the still
// dissolves as soon as the scene is ready, so the hero intro plays live. ?noposter loads straight away (tools/poster.cjs).
const poster = document.getElementById('poster')
// start fetching the model, its decoder and the 3D word's font as the app starts
const preload3d = () => {
  for (const [href, as, type] of [[chamberModel, 'fetch'], ['/draco/draco_decoder.wasm', 'fetch'], ['/fonts/MonumentExtended-Ultrabold.woff', 'font', 'font/woff']]) {
    const l = document.createElement('link'); l.rel = 'preload'; l.href = href; l.as = as; l.crossOrigin = ''; if (type) l.type = type; document.head.appendChild(l)
  }
}
// Phones skip the smoke preloader too: they open on the hero's still at once and start the 3D on the first touch or scroll (the
// same path as the weakest tier), instead of waiting through the intro while the scene loads on a phone's slower chip.
const phone = matchMedia('(pointer: coarse)').matches
if (poster && tier !== 'low' && !phone || location.search.includes('noposter')) {
  preload3d() // then the usual preloader takes the screen
  poster?.classList.add('pz-live') // the white stage only, no static logo: the preloader draws the logo itself
  boot().then(() => requestAnimationFrame(() => poster?.remove()))
} else if (poster) {
  ;(window as any).__poster = true
  const ev = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown', 'scroll'] as const
  let started = false
  const go = () => {
    if (started) return; started = true
    ev.forEach((e) => removeEventListener(e, go))
    poster.classList.add('pz-wait')
    preload3d()
    boot().then(() => {
      scrollTo(0, 0)
      let gone = false
      const off = () => { if (gone) return; gone = true; poster.classList.add('pz-off'); setTimeout(() => poster.remove(), 900) }
      addEventListener('preloader:done', () => setTimeout(off, 300), { once: true }) // the hero intro then plays live, as on every other device
      setTimeout(off, 15000) // never cover the page for good
    })
  }
  ev.forEach((e) => addEventListener(e, go, { passive: true }))
  // with a real graphics chip (2 cores / 2 GB / Data Saver) don't wait for a touch: start once the still has painted and the page is
  // idle. Software graphics (no working GPU driver; also Google's test machines) wait for the visitor, or the page would lock up.
  if (document.documentElement.dataset.gl !== 'sw') {
    const idle = () => 'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 200)
    if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true })
  }
} else boot().then(() => requestAnimationFrame(() => requestAnimationFrame(() => {
  // inner pages, weakest tier: the HTML first screen (seo.ts shell) gives way once the app has drawn
  const sh = document.getElementById('shell')
  if (!sh) return
  sh.classList.add('off'); setTimeout(() => sh.remove(), 400)
})))

// The scroll timeline binds to DOM nodes once, so a hot-swapped component would be left
// orphaned (invisible). In dev, reload the whole page after every update instead.
if (import.meta.hot) import.meta.hot.on('vite:afterUpdate', () => location.reload())
