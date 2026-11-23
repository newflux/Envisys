import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { rmSync } from 'node:fs'
import { PurgeCSS } from 'purgecss'
import postcss from 'postcss'
import { seoPlugin } from './seo'

// Raw shoot folders / PDFs / CAD sit in public/ locally but must never ship.
const keepOut = { name: 'keep-raw-out', closeBundle() { for (const f of ['pics', 'about us pics', 'videos/C0512.mp4', 'models/EA600-40T-A.STEP', 'models/ETS100-75T.SLDASM', 'Envisys Testimonials.pdf', 'Website Development - Product lists.pdf', 'Website Development - Product page .pdf', 'vS2 CII National Shining MSME Award 2026.pdf']) rmSync('dist/' + f, { recursive: true, force: true }); } }

// The two legacy global stylesheets (~300 KB) are mostly rules for markup that no longer exists; the build keeps only selectors
// whose classes / ids / tags appear somewhere in src or index.html. Dev keeps the full files.
const purgeLegacy = {
  name: 'purge-legacy-css', apply: 'build' as const, enforce: 'pre' as const,
  async transform(code: string, id: string) {
    if (!/assets[\/](icomat|style)\.css$/.test(id)) return
    const [r] = await new PurgeCSS().purge({ content: ['src/**/*.vue', 'src/**/*.ts', 'index.html'], css: [{ raw: code }], keyframes: false, fontFace: false, variables: false, safelist: [/^lenis/] }) // Lenis adds its classes at run time, so they are not in the source
    return { code: r.css, map: null }
  },
}

// Desktop reads at 90%: the design was signed off at 90 % browser zoom. That zoom shrinks every fixed px size by 0.9 and leaves
// vw / vh alone, so every px length in the CSS (Vue styles, global sheets and index.html's inline styles) becomes
// calc(Npx * var(--dz)), with --dz = 0.9 on desktop and 1 on phones and tablets (tokens.css). Hairlines (<= 2px) and media queries stay as written.
// (CSS `zoom` was tried first: it also shrinks 100vh sections to 90 % of the screen.)
// already scaled values are left alone: PostCSS visits a declaration again after it changes
// text (font-size) never drops below 12px from the scaling, or below its own size if that is already smaller: readable for older eyes
const scalePx = (v: string, text = false) => v.includes('url(') || v.includes('var(--dz') ? v : v.replace(/(-?\d*\.?\d+)px\b/g, (m, n) => Math.abs(+n) <= 2 ? m : text && +n > 0 ? `max(${Math.min(+n, 12)}px, calc(${m} * var(--dz, 1)))` : `calc(${m} * var(--dz, 1))`)
const deskScale = {
  postcssPlugin: 'desk-scale',
  Declaration(d: any) {
    if (!d.prop.startsWith('--dz')) d.value = scalePx(d.value, d.prop === 'font-size')
    // the minifier keeps only the last of backdrop-filter / -webkit-backdrop-filter, so the prefixed one must come first (else Chrome loses the blur)
    if (d.prop === '-webkit-backdrop-filter') { const u = d.parent?.nodes.find((n: any) => n.prop === 'backdrop-filter'); if (u && d.parent.index(u) < d.parent.index(d)) { d.remove(); u.before(d) } }
  },
}
const deskScaleHtml = {
  name: 'desk-scale-html',
  transformIndexHtml: (html: string) => {
    const blocks = [...html.matchAll(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g)]
    return Promise.all(blocks.map((m) => postcss([deskScale]).process(m[2], { from: undefined }).then((r) => r.css))).then((out) => { let i = 0; return html.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g, (_, a, __, c) => a + out[i++] + c) })
  },
}
if (scalePx('a 12px 1px -6.5px url(x12px)') !== 'a 12px 1px -6.5px url(x12px)' || scalePx('12px 1px -6.5px') !== 'calc(12px * var(--dz, 1)) 1px calc(-6.5px * var(--dz, 1))' || scalePx(scalePx('12px')) !== scalePx('12px') || scalePx('11px 16px', true) !== 'max(11px, calc(11px * var(--dz, 1))) max(12px, calc(16px * var(--dz, 1)))') throw new Error('scalePx self-check failed')

// https://vite.dev/config/
export default defineConfig({
  css: { postcss: { plugins: [deskScale] } },
  plugins: [keepOut, purgeLegacy, deskScaleHtml, seoPlugin, vue({
    template: {
      compilerOptions: {
        isCustomElement: tag => tag.startsWith('Tres') && tag !== 'TresCanvas' || tag === 'primitive',
      },
    },
  })],
})
