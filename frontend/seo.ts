/**
 * Build step: one HTML file per page (dist/<path>.html, served by Vercel's cleanUrls), each with its own title, description,
 * canonical link, share tags and structured data, plus sitemap.xml and robots.txt. The app itself boots exactly as before;
 * this only gives search engines and link previews the right page head without running JavaScript.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { products, faqFor, img } from './src/config/products'
import { verticals } from './src/config/verticals'
import { standards } from './src/config/standards'

// shortcut: the site's address is the Vercel one; change SITE when the site moves to its own domain (and index.html's og tags)
const SITE = 'https://envisys.vercel.app'
const BRAND = 'Envisys Technologies'
const org = {
  '@type': 'Organization', '@id': `${SITE}/#org`, name: BRAND, url: SITE, logo: `${SITE}/brand/envisys-logo.png`,
  email: 'enquiry@envisystech.com', telephone: '+91 99000 14150',
  address: { '@type': 'PostalAddress', addressLocality: 'Peenya, Bengaluru', addressRegion: 'Karnataka', addressCountry: 'IN' },
}

interface Page { path: string; title: string; desc: string; crumbs?: [string, string][]; ld?: object[] }

const clip = (s: string, n = 158) => { s = s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); return s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)) + '…' }
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const ldJson = (o: object) => JSON.stringify(o).replace(/</g, '\\u003c')

export function pages(blogDir: string): Page[] {
  const list: Page[] = [
    { path: '/', title: `${BRAND} · Environmental Test Chambers, Bengaluru`, desc: 'Envisys designs and builds environmental test chambers in Bengaluru: temperature and humidity, thermal shock, altitude, salt spray and walk-in rooms, from 30 to 3000 litres, with testing, rentals and service across India.', ld: [{ ...org, '@context': 'https://schema.org' }] },
    { path: '/products', title: `Environmental test chambers: the full range | ${BRAND}`, desc: `${products.length} series of test chambers built in Bengaluru: climatic, thermal shock, altitude, vibration, ingress, salt spray and walk-in rooms, standard or built to your specification.`, crumbs: [['Products', '/products']] },
    { path: '/standards', title: 'Test standards and the chambers that run them | Envisys', desc: 'IEC 60068, MIL-STD-810, JESD22, ISO 16750, RTCA DO-160 and more: what each test standard asks for, and which Envisys chambers run it.', crumbs: [['Standards', '/standards']] },
    { path: '/verticals', title: `Six ways to work with Envisys | ${BRAND}`, desc: 'Design and build, express factory, testing services, rentals, after-sales and AMCs, refurbishment: every way Envisys stands behind a test chamber.', crumbs: [['Verticals', '/verticals']] },
    { path: '/industries', title: `Industries: automotive, EV, aerospace, defence, electronics | ${BRAND}`, desc: 'Test chambers that prove automotive parts, EV batteries, aerospace and defence equipment and electronics before the field does.', crumbs: [['Industries', '/industries']] },
    { path: '/about', title: `About · ${BRAND}`, desc: 'Envisys designs, builds and services environmental test chambers in Peenya, Bengaluru, with engineers across India.', crumbs: [['About', '/about']] },
    { path: '/in-stock', title: `Test chambers in stock, ready to ship | ${BRAND}`, desc: 'Standard Envisys test chambers kept in stock in Bengaluru and shipped fast across India and abroad.', crumbs: [['In stock', '/in-stock']] },
    { path: '/resources', title: `Resources: guides and documents | ${BRAND}`, desc: 'Guides, articles and documents on environmental testing and test chambers from Envisys.', crumbs: [['Resources', '/resources']] },
  ]
  for (const p of products) {
    const faq = faqFor(p)
    list.push({
      path: `/products/${p.slug}`, title: `${p.name}: ${p.group} test chamber | Envisys`, desc: clip(p.intro), crumbs: [['Products', '/products'], [p.name, `/products/${p.slug}`]],
      ld: [
        { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: clip(p.intro, 500), image: SITE + img(p, 'hero'), sku: p.code, category: p.group, brand: { '@type': 'Brand', name: 'Envisys' }, manufacturer: { '@id': `${SITE}/#org` },
          additionalProperty: p.specs.map(([name, value]) => ({ '@type': 'PropertyValue', name, value })) },
        { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
      ],
    })
  }
  for (const s of standards) list.push({ path: `/standards/${s.slug}`, title: `${s.family} test chambers · ${s.title} | Envisys`, desc: clip(`${s.what} ${s.body}`), crumbs: [['Standards', '/standards'], [s.family, `/standards/${s.slug}`]] })
  for (const v of verticals) if (!v.external) list.push({ path: `/verticals/${v.id}`, title: `${v.name}: ${v.short} | ${BRAND}`, desc: clip(v.text), crumbs: [['Verticals', '/verticals'], [v.name, `/verticals/${v.id}`]] })
  for (const f of readdirSync(blogDir).filter((f) => f.endsWith('.json'))) {
    const b = JSON.parse(readFileSync(`${blogDir}/${f}`, 'utf8'))
    list.push({ path: `/blog/${b.slug}`, title: `${b.title} | Envisys`, desc: clip(b.excerpt || b.html), crumbs: [['Resources', '/resources'], [b.title, `/blog/${b.slug}`]],
      ld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: b.title, image: SITE + b.img, datePublished: new Date(b.date).toISOString().slice(0, 10), author: { '@id': `${SITE}/#org` }, publisher: { '@id': `${SITE}/#org` } }] })
  }
  return list
}

/** The page's head: title, description, canonical, share tags and structured data swapped into the built index.html. */
export function headFor(html: string, p: Page) {
  const url = SITE + (p.path === '/' ? '/' : p.path)
  const ld = [...(p.ld ?? [])]
  if (p.crumbs) ld.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ...p.crumbs].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })) })
  const set = (re: RegExp, to: string) => { if (!re.test(html)) throw new Error(`seo: index.html has no ${re}`); html = html.replace(re, to) }
  set(/<title>[^<]*<\/title>/, `<title>${esc(p.title)}</title>`)
  set(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(p.desc)}">`)
  set(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`)
  set(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(p.title)}">`)
  set(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(p.desc)}">`)
  return html.replace('</head>', `<link rel="canonical" href="${url}">\n${ld.map((o) => `<script type="application/ld+json" data-seo>${ldJson(o)}</script>`).join('\n')}\n</head>`)
}

export const seoPlugin = {
  name: 'seo-pages', apply: 'build' as const, enforce: 'post' as const,
  closeBundle() {
    const base = readFileSync('dist/index.html', 'utf8')
    const list = pages('public/blog')
    for (const p of list) {
      const file = p.path === '/' ? 'dist/index.html' : `dist${p.path}.html`
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, headFor(base, p))
    }
    writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map((p) => `  <url><loc>${SITE}${p.path === '/' ? '/' : p.path}</loc></url>`).join('\n')}\n</urlset>\n`)
    writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
    console.log(`seo: ${list.length} pages, sitemap.xml, robots.txt`)
  },
}
