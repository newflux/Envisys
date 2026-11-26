/**
 * Build step: one HTML file per page (dist/<path>.html, served by Vercel's cleanUrls), each with its own title, description,
 * canonical link, share tags and structured data, and the page's real content as plain HTML inside #app (heading, text, figures,
 * links), so crawlers that do not run JavaScript still read the page. The app replaces that content when it mounts; visitors
 * only see it if the app has not started after 2.5 s (or has no JavaScript). Also writes sitemap.xml, robots.txt, llms.txt and
 * a real 404 page.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { createHash } from 'node:crypto'
import { products, faqFor, img, type Product } from './src/config/products'
import { verticals, to } from './src/config/verticals'
import { details, type Lineup } from './src/config/details'
import { units, lines, regional, distributors, socials } from './src/config/contact'
import { legal } from './src/config/legal'
import { standards, chambersFor, standardUrl } from './src/config/standards'

// shortcut: the site's address is the Vercel one; change SITE when the site moves to its own domain (and index.html's og tags)
const SITE = 'https://envisys.vercel.app'
const BRAND = 'Envisys Technologies'
const ADDRESS = { street: 'SB-58, 2nd Cross Road, 1st Stage, Peenya Industrial Estate', city: 'Bengaluru', region: 'Karnataka', zip: '560058' }
const PHONE = '+91 99000 14150', EMAIL = 'enquiry@envisystech.com'
const org = {
  '@type': 'Organization', '@id': `${SITE}/#org`, name: BRAND, alternateName: 'Envisys', url: SITE, logo: `${SITE}/brand/envisys-logo.png`, email: EMAIL, telephone: PHONE,
  address: { '@type': 'PostalAddress', streetAddress: ADDRESS.street, addressLocality: ADDRESS.city, addressRegion: ADDRESS.region, postalCode: ADDRESS.zip, addressCountry: 'IN' },
  contactPoint: lines.slice(0, 4).map((l, i) => ({ '@type': 'ContactPoint', contactType: ['sales', 'technical support', 'customer service', 'customer service'][i], name: l.what, telephone: l.phone, email: l.email, areaServed: i ? 'IN' : 'Worldwide', availableLanguage: ['en'] })),
  sameAs: socials.filter((x) => x.n !== 'WhatsApp').map((x) => x.href),
  award: ['CII National Shining MSME Awards 2026, Gold category', 'ELCINA Awards 2021–22, Business Excellence certificate of merit (SME)', 'ELCINA Awards 2020–21, Business Excellence certificate of merit (SME)', 'India 5000 Best MSME Award 2020, Quality Excellence', 'defEnnovation Award 2019, Excellence in Manufacturing (MSME)', 'ELCINA Awards 2018–19, Entrepreneurial Excellence'],
  hasCredential: ['ISO 9001:2015', 'ISO 14001:2015', 'ISO 45001:2018', 'CE'].map((n) => ({ '@type': 'EducationalOccupationalCredential', credentialCategory: 'certification', name: n })),
}

// each page's structured data is read alone, so the company is named in full wherever it is the author or publisher
const orgRef = { '@type': 'Organization', '@id': `${SITE}/#org`, name: BRAND, url: SITE }

interface Page { path: string; title: string; desc: string; crumbs?: [string, string][]; ld?: object[]; body: string; date?: string; hero?: string }

const decode = (s: string) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
const clip = (s: string, n = 158) => { s = decode(s.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim(); return s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)) + '…' }
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const ldJson = (o: object) => JSON.stringify(o).replace(/</g, '\\u003c')
// the first title that fits Google's ~60 characters
const fit = (...t: string[]) => t.find((x) => x.length <= 60) ?? clip(t[t.length - 1], 58)
// a description of at least 70 characters: short intros get the tagline and the maker
const descOf = (...parts: string[]) => clip(parts.filter(Boolean).reduce((acc, x) => (clip(acc).length >= 70 ? acc : `${acc} ${x}`)))

// ── the page content, as plain HTML ──
const a = (href: string, text: string) => `<a href="${href}">${esc(text)}</a>`
const ul = (items: string[]) => (items.length ? `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>` : '')
const sec = (h: string, inner: string) => (inner ? `<section><h2>${esc(h)}</h2>${inner}</section>` : '')
const groups = [...new Set(products.map((p) => p.group))]
const range = () => groups.map((g) => sec(g, ul(products.filter((p) => p.group === g).map((p) => `${a(`/products/${p.slug}`, p.name)}: ${esc(p.tagline)}`)))).join('')
const dl = (rows: [string, string][]) => (rows.length ? `<dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : '')
const table = (cols: string[], rows: (string[] | { group: string })[]) => `<table><thead><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => (Array.isArray(r) ? `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>` : `<tr><th colspan="${cols.length}">${esc(r.group)}</th></tr>`)).join('')}</tbody></table>`
const plain = (t: string) => esc(decode(t.replace(/<[^>]+>/g, '')))
const lineups = (ls: Lineup[] = []) => ls.map((l) => `<h3>${esc(l.title)}</h3>${table(l.cols, l.rows)}${ul((l.notes ?? []).map(esc))}`).join('')
// the technical file from config/details.ts (models, figures, measured runs, qualification, construction), as the app shows it
const techFile = (slug: string) => {
  const d = details[slug]; if (!d) return ''
  const st = d.studio
  const studio = st ? sec('Models and sizes', table(['Model', 'Volume', `${st.space ?? 'Interior'}, W × D × H (mm)`, 'Outside', 'Connected load', 'Weight'],
      st.models.map((m) => [m.name, m.volume, `${m.w} × ${m.d} × ${m.h}`, m.ext ?? '', m.load ?? '', m.weight ?? '']))
      + Object.entries(st.perModel ?? {}).map(([n, rows]) => `<h3>${esc(n)}</h3>${dl(rows)}`).join('')
      + `<h3>Every model</h3>${dl(st.common)}`) : ''
  const meas = st?.measured ?? d.measured
  return sec('Performance', dl((st?.headline ?? d.headline ?? []).map(([k, v, u]) => [k, `${v} ${u}`.trim()] as [string, string])))
    + studio
    + (meas ? sec(meas.title, meas.explain.map((t) => `<p>${plain(t)}</p>`).join('') + `<p>${esc(meas.note)}</p>`) : '')
    + (st?.envelope?.explain ? sec(st.envelope.title ?? 'Operating range', st.envelope.explain.map((t) => `<p>${plain(t)}</p>`).join('') + (st.envelope.note ? `<p>${esc(st.envelope.note)}</p>` : '')) : '')
    + (st?.qual ? sec(st.qual.title, `<p>${esc(st.qual.intro)}</p>${dl(st.qual.tests)}${dl(st.qual.facts)}<h3>Built with</h3>${dl(st.qual.parts)}<p>${esc(st.qual.note)}</p>`) : '')
    + (st ? '' : sec('The range', lineups(d.lineup)))
    + (st && d.lineup ? sec('The range', lineups(d.lineup)) : '')
    + (d.tables ?? []).map((t) => sec(t.title, dl(t.rows) + (t.groups ?? []).map((g) => `<h3>${esc(g.title)}</h3>${dl(g.rows)}`).join(''))).join('')
    + sec('How it is built', (d.build ?? []).map((b) => `<h3>${esc(b.title)}</h3>${ul(b.points.map(esc))}`).join(''))
}
const productBody = (p: Product) => {
  const related = products.filter((q) => q.group === p.group && q !== p)
  return `<p><strong>${esc(p.tagline)}</strong></p><p>${esc(p.intro)}</p>`
    + sec('Key figures', p.specs.length ? `<dl>${p.specs.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : '')
    + sec('Features', ul(p.features.map(esc)))
    + sec('Models', p.models.map((m) => `<h3>${esc(m.label)}</h3>${ul(m.items.map(esc))}`).join(''))
    + sec('Used for', ul((p.uses ?? []).map(esc)))
    + sec('Test standards', ul((p.standards ?? []).map((s) => { const u = standardUrl(s); return u ? a(u, s) : esc(s) })))
    + sec('Options and accessories', ul((p.options ?? []).map(esc)))
    + techFile(p.slug)
    + sec('Questions', faqFor(p).map(([q, ans]) => `<h3>${esc(q)}</h3><p>${esc(ans)}</p>`).join(''))
    + sec(`More in ${p.group}`, ul(related.map((q) => a(`/products/${q.slug}`, q.name))))
    + `<p>Ask for a quote on the ${esc(p.name)}: ${a(`mailto:${EMAIL}?subject=${encodeURIComponent(`Quote: ${p.name}`)}`, EMAIL)} or ${a(`tel:${PHONE.replace(/\s/g, '')}`, PHONE)}</p>`
}

export function pages(blogDir: string): Page[] {
  const posts = readdirSync(blogDir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`${blogDir}/${f}`, 'utf8')))
    .sort((x, y) => +new Date(y.date) - +new Date(x.date))
  const intro = (t: string) => `<p>${esc(t)}</p>`
  const list: Page[] = [
    { path: '/', title: 'Envisys | Environmental Test Chambers, Bengaluru, India', desc: 'Environmental test chambers built in Bengaluru: temperature and humidity, thermal shock, altitude, salt spray, UV and walk-in rooms, with testing and service.',
      ld: [{ ...org, '@context': 'https://schema.org' }, { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE}/#site`, name: 'Envisys', url: SITE, publisher: { '@id': `${SITE}/#org` }, inLanguage: 'en' }],
      body: `<h1>Environmental test chambers, designed and built in Bengaluru</h1>${intro('Temperature and humidity, thermal shock, altitude, vibration, salt spray, UV and walk-in rooms: Envisys designs, builds and services test chambers in Peenya, Bengaluru, and runs testing, rentals and refurbishment across India.')}`
        + range() + sec('Ways to work with us', ul(verticals.map((v) => a(to(v), `${v.name}: ${v.short}`)))) },
    { path: '/products', title: 'Environmental test chambers: the full range | Envisys', desc: `${products.length} series of test chambers built in Bengaluru: climatic, thermal shock, altitude, vibration, salt spray, UV and walk-in rooms, standard or custom.`, crumbs: [['Products', '/products']],
      body: `<h1>Environmental test chambers: the full range</h1>${intro(`${products.length} series, standard or built to your specification.`)}${range()}` },
    { path: '/standards', title: 'Test standards and the chambers that run them | Envisys', desc: 'IEC 60068, MIL-STD-810, JESD22, ISO 16750, RTCA DO-160 and more: what each test standard asks for, and which Envisys chambers run it.', crumbs: [['Standards', '/standards']],
      body: `<h1>Test standards and the chambers that run them</h1>${ul(standards.map((s) => `${a(`/standards/${s.slug}`, `${s.family}: ${s.title}`)}. ${esc(s.what)}`))}` },
    { path: '/verticals', title: `Six ways to work with Envisys | ${BRAND}`, desc: 'Design and build, express factory, testing services, rentals, after-sales and AMCs, refurbishment: every way Envisys stands behind a test chamber.', crumbs: [['Verticals', '/verticals']],
      body: `<h1>Six ways to work with Envisys</h1>${ul(verticals.map((v) => `${a(to(v), v.name)}: ${esc(v.short)} ${esc(v.text)}`))}` },
    { path: '/industries', title: 'Industries: automotive, EV, aerospace, defence | Envisys', desc: 'Test chambers that prove automotive parts, EV batteries, aerospace and defence equipment and electronics before the field does.', crumbs: [['Industries', '/industries']],
      body: `<h1>Industries we build test chambers for</h1>${intro('Automotive parts, EV batteries, aerospace and defence equipment, electronics and semiconductors, solar and materials: each proved in the climate it will meet.')}${range()}` },
    { path: '/about', title: `About · ${BRAND}`, desc: 'Envisys designs, builds and services environmental test chambers in Peenya, Bengaluru, with engineers across India.', crumbs: [['About', '/about']],
      body: `<h1>About Envisys</h1>${intro('Envisys designs, builds and services environmental test chambers from its manufacturing units in Peenya Industrial Estate, Bengaluru, with a testing service unit next door and engineers across India. Its founders bring more than forty years of combined experience in designing, building and servicing test chambers.')}${sec('Certified', ul([['ISO 9001:2015, quality management', '/certificates/iso-9001-2015.pdf'], ['ISO 14001:2015, environmental management', '/certificates/iso-14001-2015.pdf'], ['ISO 45001:2018, occupational health and safety', '/certificates/iso-45001-2018.pdf'], ['CE statement of compliance (TÜV Intercert)', '/certificates/ce.jpg'], ['NABL accreditation to ISO/IEC 17025:2017 for the Envisys Test Lab (TC-16215)', '/certificates/nab-certificate-envisys.jpg']].map(([t, h]) => a(h, t))))}${sec('Awarded', ul(['CII National Shining MSME Awards 2026: Gold category', 'ELCINA Awards 2021–22 and 2020–21: Business Excellence certificate of merit, SME category', 'India 5000 Best MSME Award 2020: Quality Excellence', 'defEnnovation Award 2019: Excellence in Manufacturing, MSME category', 'ELCINA Awards 2018–19: Entrepreneurial Excellence', 'HCL Technologies 2019: Best Supplier Award'].map(esc)))}${sec('Offices', ul([...units.map((u) => `${esc(u.name)}: ${esc(u.addr)}`), ...regional.map((r) => `${esc(r.city)} (${esc(r.region)}): ${esc(r.addr)}`)]))}${sec('Ways to work with us', ul(verticals.map((v) => a(to(v), `${v.name}: ${v.short}`))))}${range()}` },
    { path: '/in-stock', title: `Test chambers in stock, ready to ship | ${BRAND}`, desc: 'Standard Envisys test chambers kept in stock in Bengaluru and shipped fast across India and abroad.', crumbs: [['In stock', '/in-stock']],
      body: `<h1>Test chambers in stock, ready to ship</h1>${intro('Standard models kept in stock in Bengaluru and shipped fast across India and abroad.')}<p>${a('/verticals/express', 'The express factory')}</p>${range()}` },
    { path: '/contact', title: 'Contact Envisys: sales, testing, service, rentals', desc: 'Envisys Technologies, SB-58 Peenya, Bengaluru: phone and email for sales, testing, after-sales service and rentals, plus regional offices and distributors.', crumbs: [['Contact', '/contact']],
      body: `<h1>Contact Envisys</h1>${sec('Bengaluru', ul(units.map((u) => `<strong>${esc(u.name)}</strong>: ${esc(u.addr)}`)))}${sec('Who to call', ul(lines.map((l) => `<strong>${esc(l.what)}</strong>: ${a(`tel:${l.phone.replace(/\s/g, '')}`, l.phone)} · ${a(`mailto:${l.email}`, l.email)}`)))}${sec('Regional offices', ul(regional.map((r) => `<strong>${esc(r.city)}, ${esc(r.region)}</strong>: ${esc(r.addr)}, ${esc(r.phone)}`)))}${sec('Distributors', ul(distributors.map((d) => `<strong>${esc(d.area)}</strong>: ${d.phone ? `${esc(d.phone)} · ` : ''}${a(`mailto:${d.email}`, d.email)}`)))}${sec('Follow', ul(socials.map((x) => a(x.href, x.n))))}` },
    ...legal.map((d) => ({ path: d.path, title: `${d.title} | ${BRAND}, Bengaluru`, desc: descOf(d.lead, `${d.title} for the Envisys Technologies website, Bengaluru.`), crumbs: [[d.title, d.path]] as [string, string][],
      body: `<h1>${esc(d.title)}</h1><p>${esc(d.lead)}</p><p>Last updated ${esc(d.updated)}</p>${d.sections.map((x) => sec(x.h, x.p.map((t) => `<p>${esc(t)}</p>`).join(''))).join('')}` })),
    { path: '/resources', title: `Resources: guides and documents | ${BRAND}`, desc: 'Guides, articles and documents on environmental testing and test chambers from Envisys.', crumbs: [['Resources', '/resources']],
      body: `<h1>Guides and articles on environmental testing</h1>${ul(posts.map((b) => `${a(`/blog/${b.slug}`, b.title)}: ${esc(clip(b.excerpt || b.html, 140))}`))}` },
  ]
  for (const p of products) {
    const faq = faqFor(p)
    list.push({
      path: `/products/${p.slug}`, title: fit(`${p.name} (${p.code}) | Envisys India`, `${p.name} | Envisys India`, `${p.name} | Envisys`), desc: descOf(p.intro, p.tagline, `Designed and built by Envisys in Bengaluru, India.`), crumbs: [['Products', '/products'], [p.name, `/products/${p.slug}`]],
      ld: [
        // ItemPage, not Product: Google treats a Product without a price, rating or review as an invalid item
        { '@context': 'https://schema.org', '@type': 'ItemPage', name: p.name, description: clip(p.intro, 500), primaryImageOfPage: SITE + img(p, 'hero'), about: { '@type': 'Thing', name: p.name, description: p.tagline }, publisher: orgRef, inLanguage: 'en' },
        { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, ans]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: ans } })) },
      ],
      body: `<h1>${esc(p.name)}</h1>${productBody(p)}`, hero: img(p, 'hero'),
    })
  }
  for (const s of standards) {
    const ch = chambersFor(s.family)
    list.push({ path: `/standards/${s.slug}`, title: fit(`${s.family} test chambers · ${s.title} | Envisys`, `${s.family} test chambers | Envisys`), desc: clip(`${s.what} ${s.body}`), crumbs: [['Standards', '/standards'], [s.family, `/standards/${s.slug}`]],
      body: `<h1>${esc(s.family)}: ${esc(s.title)}</h1><p><strong>${esc(s.what)}</strong></p><p>${esc(s.body)}</p>${sec('Chambers that run it', ul(ch.map(({ p, parts }) => `${a(`/products/${p.slug}`, p.name)}${parts.length ? ` (${esc(parts.join(', '))})` : ''}`)))}` })
  }
  for (const v of verticals) if (!v.external) list.push({ path: `/verticals/${v.id}`, title: fit(`${v.name}: ${v.short} | ${BRAND}`, `${v.name}: ${v.short} | Envisys`, `${v.name} | Envisys`), desc: clip(v.text), crumbs: [['Verticals', '/verticals'], [v.name, `/verticals/${v.id}`]],
    body: `<h1>${esc(v.name)}</h1><p><strong>${esc(v.short)}</strong></p><p>${esc(v.text)}</p>${sec('What you get', ul(v.offer.map((o) => `<strong>${esc(o.t)}</strong>: ${esc(o.d)}`)))}${(v.blocks ?? []).map((bl) => sec(bl.h, `${bl.p ? `<p>${esc(bl.p)}</p>` : ''}${ul(bl.items.map((o) => `<strong>${esc(o.t)}</strong>${o.d ? `: ${esc(o.d)}` : ''}${ul((o.li ?? []).map(esc))}`))}${bl.note ? `<p>${esc(bl.note)}</p>` : ''}`)).join('')}${sec('How it works', v.steps.length ? `<ol>${v.steps.map((x, k) => `<li><strong>${esc(x)}</strong>${v.stepText?.[k] ? `: ${esc(v.stepText[k])}` : ''}</li>`).join('')}</ol>` : '')}${sec('In numbers', ul(v.facts.map((f) => `${esc(f.v)} ${esc(f.l)}`)))}${sec('Questions', (v.faq ?? []).map(([q, ans]) => `<h3>${esc(q)}</h3><p>${esc(ans)}</p>`).join(''))}${v.id === 'express' ? range() : ''}`,
    ld: v.faq?.length ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: v.faq.map(([q, ans]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: ans } })) }] : undefined })
  for (const b of posts) {
    const date = new Date(b.date).toISOString().slice(0, 10)
    const html = String(b.html).replace(/<(script|style|iframe|form)[\s\S]*?<\/\1>/gi, '')
    list.push({ hero: b.img, path: `/blog/${b.slug}`, title: fit(...[`${b.title} | Envisys`, b.title, b.title.split(/[:?]/)[0].trim()].filter((t) => t.length >= 30)), desc: clip(b.excerpt || b.html), crumbs: [['Resources', '/resources'], [b.title, `/blog/${b.slug}`]], date,
      ld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: b.title, image: SITE + b.img, datePublished: date, dateModified: date, mainEntityOfPage: `${SITE}/blog/${b.slug}`, author: orgRef, publisher: { ...orgRef, logo: { '@type': 'ImageObject', url: org.logo } } }],
      body: `<article><h1>${esc(b.title)}</h1><p><time datetime="${date}">${date}</time></p>${html}</article>` })
  }
  return list
}

// the frame round every page's content: site navigation, breadcrumbs, and the company's name, address and phone
const nav = `<header><p>${a('/', BRAND)}</p><nav aria-label="Site">${ul([['Products', '/products'], ['Test standards', '/standards'], ['Ways to work with us', '/verticals'], ['Industries', '/industries'], ['In stock', '/in-stock'], ['Resources', '/resources'], ['About', '/about'], ['Contact', '/contact']].map(([t, h]) => a(h, t)))}</nav></header>`
const foot = `<footer><p><strong>${BRAND} Pvt Ltd</strong>, ${ADDRESS.street}, ${ADDRESS.city} ${ADDRESS.zip}, India. Phone ${a(`tel:${PHONE.replace(/\s/g, '')}`, PHONE)} · ${a(`mailto:${EMAIL}`, EMAIL)} · ${a('/privacy', 'Privacy')} · ${a('/terms', 'Terms')}</p><nav aria-label="All products">${ul(products.map((p) => a(`/products/${p.slug}`, p.name)))}</nav></footer>`
const crumbNav = (c?: [string, string][]) => (c ? `<nav aria-label="Breadcrumb"><ol>${[['Home', '/'], ...c].map(([t, h]) => `<li>${a(h, t)}</li>`).join('')}</ol></nav>` : '')
// prefetch an internal page when the visitor hovers its link (not prerender: the 3D pages should not start drawing unseen)
const SPECULATION = `<script type="speculationrules">${JSON.stringify({ prefetch: [{ where: { and: [{ href_matches: '/*' }, { not: { href_matches: '/*\\.*' } }] }, eagerness: 'moderate' }] })}</script>`
const STYLE = `<style>#app>.seo{max-width:900px;margin:0 auto;padding:120px 24px 80px;font:17px/1.6 system-ui,sans-serif;color:#0d2340;opacity:0;animation:seo-in .3s 2.5s forwards}#app>.seo a{color:#c94e0b}#app>.seo h1{font-size:2.2em;line-height:1.15}#app>.seo img{max-width:100%;height:auto}#app>.seo ul,#app>.seo ol{padding-left:1.2em}@keyframes seo-in{to{opacity:1}}</style>`

/** The page: its head (title, description, canonical, share tags, structured data) and its content, swapped into the built index.html. */
export function headFor(html: string, p: Page, opts: { noindex?: boolean } = {}) {
  const url = SITE + (p.path === '/' ? '/' : p.path)
  const ld = [...(p.ld ?? [])]
  if (p.crumbs) ld.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ...p.crumbs].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })) })
  const set = (re: RegExp, to: string) => { if (!re.test(html)) throw new Error(`seo: index.html has no ${re}`); html = html.replace(re, () => to) }
  set(/<title>[^<]*<\/title>/, `<title>${esc(p.title)}</title>`)
  set(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(p.desc)}">`)
  set(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`)
  set(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(p.title)}">`)
  set(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(p.desc)}">`)
  // no-JavaScript visitors see the content at once instead of the old full-screen notice
  set(/<noscript>[\s\S]*?<\/noscript>/, '<noscript><style>#app>.seo{opacity:1!important;animation:none!important}</style></noscript>')
  set(/<div id="app"><\/div>/, `<div id="app"><div class="seo">${nav}${crumbNav(p.crumbs)}<main>${p.body}</main>${foot}</div></div>`)
  const head = opts.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">\n${ld.map((o) => `<script type="application/ld+json" data-seo>${ldJson(o)}</script>`).join('\n')}`
  // the page's main photo starts downloading with the HTML, before the app asks for it
  const hero = p.hero ? `<link rel="preload" as="image" href="${p.hero}" fetchpriority="high">\n` : ''
  return html.replace('</head>', () => `${hero}${head}\n${STYLE}\n${SPECULATION}\n</head>`)
}

export const seoPlugin = {
  name: 'seo-pages', apply: 'build' as const, enforce: 'post' as const,
  closeBundle() {
    const base = readFileSync('dist/index.html', 'utf8')
    // the security policy allows the inline speculation rules by hash: a changed rule must update vercel.json too
    const specHash = `sha256-${createHash('sha256').update(SPECULATION.slice(SPECULATION.indexOf('>') + 1, -'</script>'.length)).digest('base64')}`
    if (!readFileSync('vercel.json', 'utf8').includes(specHash)) throw new Error(`seo: add '${specHash}' to script-src in vercel.json`)
    const list = pages('public/blog')
    for (const p of list) {
      const file = p.path === '/' ? 'dist/index.html' : `dist${p.path}.html`
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, headFor(base, p))
    }
    // Vercel answers any path with no file with 404.html and a real 404 status
    writeFileSync('dist/404.html', headFor(base, { path: '/404', title: 'Page not found | Envisys', desc: 'This page does not exist. Find test chambers, standards and guides from Envisys.', body: `<h1>Page not found</h1><p>This page does not exist, or has moved.</p>${range()}` }, { noindex: true }))
    writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map((p) => `  <url><loc>${SITE}${p.path === '/' ? '/' : p.path}</loc>${p.date ? `<lastmod>${p.date}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`)
    writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
    // llms.txt (llmstxt.org): a plain map of the site for AI assistants and answer engines
    writeFileSync('dist/llms.txt', `# ${BRAND}\n\n> Envisys designs, builds and services environmental test chambers in Bengaluru, India: temperature and humidity, thermal shock, altitude, vibration, salt spray, UV, xenon and walk-in rooms, plus testing services, rentals, AMCs and refurbishment.\n\nContact: ${PHONE}, ${EMAIL}. ${ADDRESS.street}, ${ADDRESS.city} ${ADDRESS.zip}, India.\n\n## Products\n\n${products.map((p) => `- [${p.name}](${SITE}/products/${p.slug}): ${p.tagline} ${clip(p.intro, 200)}`).join('\n')}\n\n## Test standards\n\n${standards.map((s) => `- [${s.family}: ${s.title}](${SITE}/standards/${s.slug}): ${s.what}`).join('\n')}\n\n## Ways to work with us\n\n${verticals.map((v) => `- [${v.name}](${v.external || `${SITE}/verticals/${v.id}`}): ${v.short}`).join('\n')}\n\n## Guides\n\n${list.filter((p) => p.path.startsWith('/blog/')).map((p) => `- [${p.title.replace(/ \| Envisys$/, '')}](${SITE}${p.path})`).join('\n')}\n`)
    console.log(`seo: ${list.length} pages, 404.html, sitemap.xml, robots.txt, llms.txt`)
  },
}
