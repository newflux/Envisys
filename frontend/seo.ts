/**
 * Build step: one HTML file per page (dist/<path>.html, served by Vercel's cleanUrls), each with its own title, description,
 * canonical link, share tags and structured data, and the page's real content as plain HTML inside #app (heading, text, figures,
 * links), so crawlers that do not run JavaScript still read the page. The app replaces that content when it mounts; visitors
 * only see it if the app has not started after 2.5 s (or has no JavaScript). Also writes sitemap.xml, robots.txt, llms.txt and
 * a real 404 page.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs'
import { dirname } from 'node:path'
import { createHash } from 'node:crypto'
import { products, faqFor, img, type Product } from './src/config/products'
import { verticals, to } from './src/config/verticals'
import { details, type Lineup } from './src/config/details'
import { units, lines, regional, distributors, socials } from './src/config/contact'
import { rowsFrom, STOCK_CSV, type StockRow } from './src/utils/stock'
import { legal } from './src/config/legal'
import { standards, chambersFor, standardUrl } from './src/config/standards'
import { seoCopy } from './src/config/seoCopy'
import { productPath, verticalPath } from './src/config/urls'

const SITE = 'https://envisystech.com' // the canonical address: canonicals, share links, structured data, sitemap, robots
const BRAND = 'Envisys Technologies'
const ADDRESS = { street: 'SB-58, 2nd Cross Road, 1st Stage, Peenya Industrial Estate', city: 'Bengaluru', region: 'Karnataka', zip: '560058' }
const PHONE = '+91 99000 14150', EMAIL = 'enquiry@envisystech.com'
// phone numbers in structured data are written +919900014150 (E.164)
const e164 = (t: string) => t.replace(/[^\d+]/g, '')
const LAB = 'Vistara – Envisys Test Lab'
const org = {
  // LocalBusiness (a kind of Organization), with the map point and hours from the SEO team's schema doc (Dec 2026); home page only
  '@type': 'LocalBusiness', '@id': `${SITE}/#org`, name: BRAND, legalName: 'Envisys Technologies Private Limited', alternateName: ['Envisys', 'Envisys Technologies Pvt. Ltd.'], url: SITE, logo: `${SITE}/brand/envisys-logo.png`, email: EMAIL, telephone: e164(PHONE),
  // from the company register (CIN U74900KA2014PTC073998, RoC Bangalore)
  foundingDate: '2014-03-06', identifier: { '@type': 'PropertyValue', propertyID: 'CIN', value: 'U74900KA2014PTC073998' },
  description: 'Envisys designs, builds and services environmental test chambers in Peenya, Bengaluru, India, and runs Vistara, its NABL-accredited (ISO/IEC 17025) environmental test lab.',
  knowsAbout: ['Environmental test chambers', 'Temperature and humidity testing', 'Thermal shock testing', 'Altitude testing', 'Salt spray corrosion testing', 'Vibration testing', 'Ingress protection (IP) testing', 'Battery safety testing', 'UV and xenon weathering', 'Walk-in environmental rooms'],
  department: { '@type': 'Organization', name: LAB, url: 'https://envisyslab.com/', telephone: '+917337872579', email: 'testlab@envisystech.com', address: { '@type': 'PostalAddress', streetAddress: 'SB-118, 3rd Cross Road, 1st Stage, Peenya Industrial Estate', addressLocality: 'Bengaluru', addressRegion: 'Karnataka', postalCode: '560058', addressCountry: 'IN' } },
  address: { '@type': 'PostalAddress', streetAddress: ADDRESS.street, addressLocality: ADDRESS.city, addressRegion: ADDRESS.region, postalCode: ADDRESS.zip, addressCountry: 'IN' },
  image: `${SITE}/brand/envisys-logo.png`, geo: { '@type': 'GeoCoordinates', latitude: 13.03412, longitude: 77.520535 },
  openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '09:00', closes: '18:00' },
  contactPoint: lines.slice(0, 4).map((l, i) => ({ '@type': 'ContactPoint', contactType: ['sales', 'technical support', 'customer service', 'customer service'][i], name: l.what, telephone: e164(l.phone!), email: l.email, areaServed: i ? 'IN' : 'Worldwide', availableLanguage: ['en'] })),
  sameAs: [...socials.filter((x) => x.n !== 'WhatsApp').map((x) => x.href), 'https://in.pinterest.com/EnvisysTechPvtLtd/'], // Pinterest: listed in the SEO team's schema, not linked on the site
  award: ['CII National Shining MSME Awards 2026, Gold category', 'ELCINA Awards 2021–22, Business Excellence certificate of merit (SME)', 'ELCINA Awards 2020–21, Business Excellence certificate of merit (SME)', 'India 5000 Best MSME Award 2020, Quality Excellence', 'defEnnovation Award 2019, Excellence in Manufacturing (MSME)', 'ELCINA Awards 2018–19, Entrepreneurial Excellence'],
  hasCredential: [...['ISO 9001:2015', 'ISO 14001:2015', 'ISO 45001:2018', 'CE'].map((n) => ({ '@type': 'EducationalOccupationalCredential', credentialCategory: 'certification', name: n })),
    { '@type': 'EducationalOccupationalCredential', credentialCategory: 'accreditation', name: 'NABL accreditation to ISO/IEC 17025:2017 (TC-16215)', recognizedBy: { '@type': 'Organization', name: 'National Accreditation Board for Testing and Calibration Laboratories (NABL)' } }],
}

// each page's structured data is read alone, so the company is named in full wherever it is the author or publisher
const orgRef = { '@type': 'Organization', '@id': `${SITE}/#org`, name: BRAND, url: SITE }

interface Page { path: string; title: string; desc: string; crumbs?: [string, string][]; ld?: object[]; body: string; date?: string; hero?: string; heroSm?: string; type?: string; poster?: boolean }

// width and height of a WebP or JPEG in public/, read from its header, so photos in the plain HTML reserve their space
const sizeOf = (src: string): [number, number] | undefined => {
  const f = `public${src}`; if (!existsSync(f)) return
  const b = readFileSync(f)
  if (b.toString('ascii', 0, 4) === 'RIFF') {
    const c = b.toString('ascii', 12, 16)
    if (c === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]
    if (c === 'VP8L') { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)] }
    if (c === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]
  }
  for (let i = 2; i < b.length - 9;) { // JPEG: walk the markers to the frame header
    if (b[i] !== 0xff) return
    const m = b[i + 1]
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]
    i += 2 + b.readUInt16BE(i + 2)
  }
}
const photo = (src: string, alt: string) => { const d = sizeOf(src); return d ? `<p><img src="${src}" alt="${esc(alt)}" width="${d[0]}" height="${d[1]}" fetchpriority="high"></p>` : '' }
// what each series is called in search, for titles (the series name stays the heading)
const searchName: Record<string, string> = { et: 'Temperature & Humidity Chamber', ets: 'Thermal Shock Chamber', eta: 'Altitude Test Chamber', mini: 'Benchtop Environmental Chamber', 'walk-in': 'Walk-in Environmental Chamber', 'vibration-chambers': 'Climatic Vibration Chamber', 'sub-zero': 'Sub-Zero Treatment Chamber', 'solar-pv': 'PV Module Test Chamber', utm: 'UTM Environmental Chamber', 'e-motor': 'E-Motor Test Chamber', thermomechanical: 'Thermomechanical Test Chamber', vacuum: 'Vacuum Degassing Chamber' }
const webPage = (type: string, path: string, name: string, extra: object = {}) => ({ '@context': 'https://schema.org', '@type': type, '@id': `${SITE}${path}#page`, url: SITE + path, name, isPartOf: { '@id': `${SITE}/#site` }, publisher: orgRef, inLanguage: 'en', ...extra })

const decode = (s: string) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
// shortened text ends on a full sentence where one fits, else on a clause, else on a word (never on 'the', 'for', ...)
const STOP = /[\s,;:–—-]+(?:a|an|the|and|or|of|for|to|in|on|with|are|is|be|your|its|their|from|by|as|at|that|this|why|how|what)?$/i
const clip = (s: string, n = 158, dots = true) => {
  s = decode(s.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim()
  if (s.length <= n) return s
  const head = s.slice(0, n + 1)
  const end = Math.max(...['. ', '? ', '! '].map((x) => head.lastIndexOf(x)))
  if (end >= n * 0.45) return s.slice(0, end + 1)
  const clause = Math.max(...[', ', '; ', ': ', ' – ', ' — ', ' ('].map((x) => head.lastIndexOf(x)))
  if (dots && clause >= n * 0.45) { let c = s.slice(0, clause); for (let k = 0; k < 4 && STOP.test(c); k++) c = c.replace(STOP, ''); return c + '.' }
  let w = s.slice(0, head.lastIndexOf(' '))
  for (let k = 0; k < 4 && STOP.test(w); k++) w = w.replace(STOP, '')
  return w + (dots ? '…' : '')
}
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const ldJson = (o: object) => JSON.stringify(o).replace(/</g, '\\u003c')
// the first title that fits Google's ~60 characters
const fit = (...t: string[]) => t.find((x) => x.length <= 60) ?? clip(t[t.length - 1], 58, false)
// a description of at least 70 characters: short intros get the tagline and the maker
const descOf = (...parts: string[]) => clip(parts.filter(Boolean).reduce((acc, x) => (clip(acc).length >= 70 ? acc : `${acc} ${x}`)))

// ── the page content, as plain HTML ──
const a = (href: string, text: string) => `<a href="${href}">${esc(text)}</a>`
const ul = (items: string[]) => (items.length ? `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>` : '')
const sec = (h: string, inner: string) => (inner ? `<section><h2>${esc(h)}</h2>${inner}</section>` : '')
const groups = [...new Set(products.map((p) => p.group))]
const range = () => groups.map((g) => sec(g, ul(products.filter((p) => p.group === g).map((p) => `${a(`${productPath(p.slug)}`, p.name)}: ${esc(p.tagline)}`)))).join('')
const dl = (rows: [string, string][]) => (rows.length ? `<dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : '')
const table = (cols0: string[], rows0: (string[] | { group: string })[]) => {
  const keep = cols0.map((_, k) => rows0.some((r) => Array.isArray(r) && r[k]?.trim()))
  const cols = cols0.filter((_, k) => keep[k]), rows = rows0.map((r) => (Array.isArray(r) ? r.filter((_, k) => keep[k]) : r))
  return `<table><thead><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => (Array.isArray(r) ? `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>` : `<tr><th colspan="${cols.length}">${esc(r.group)}</th></tr>`)).join('')}</tbody></table>`
}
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
    + sec(`More in ${p.group}`, ul(related.map((q) => a(`${productPath(q.slug)}`, q.name))))
    + `<p>Ask for a quote on the ${esc(p.name)}: ${a(`mailto:${EMAIL}?subject=${encodeURIComponent(`Quote: ${p.name}`)}`, EMAIL)} or ${a(`tel:${PHONE.replace(/\s/g, '')}`, PHONE)}</p>`
}

// the live stock sheet, read once at build (closeBundle) so crawlers see the models too; the page itself reads it live
let stock: StockRow[] = []
const stockTable = () => !stock.length ? '' : sec('Live stock', `<table><thead><tr><th>Model</th><th>Type</th><th>Volume</th><th>Temperature</th><th>Availability</th></tr></thead><tbody>${stock.map((r) =>
  `<tr><td>${r.slug ? a(`${productPath(r.slug)}`, r.model) : esc(r.model)}</td><td>${esc(r.product)}</td><td>${esc(r.volume)} L</td><td>${esc(r.temp)} °C</td><td>${r.qty > 0 ? 'In stock' : 'Built to order'}${r.days != null ? `, ready to dispatch in ${r.days} days` : ''}</td></tr>`).join('')}</tbody></table>`)

export function pages(blogDir: string): Page[] {
  const posts = readdirSync(blogDir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`${blogDir}/${f}`, 'utf8')))
    .sort((x, y) => +new Date(y.date) - +new Date(x.date))
  const intro = (t: string) => `<p>${esc(t)}</p>`
  const list: Page[] = [
    { path: '/', poster: true, title: 'Envisys | Environmental Test Chambers, Bengaluru, India', desc: 'Environmental test chambers built in Bengaluru: temperature and humidity, thermal shock, altitude, salt spray, UV and walk-in rooms, with testing and service.',
      ld: [{ ...org, '@context': 'https://schema.org' }, { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE}/#site`, name: 'Envisys', url: SITE, publisher: { '@id': `${SITE}/#org` }, inLanguage: 'en' }],
      body: `<h1>Environmental test chambers, designed and built in Bengaluru</h1>${intro('Temperature and humidity, thermal shock, altitude, vibration, salt spray, UV and walk-in rooms: Envisys designs, builds and services test chambers in Peenya, Bengaluru, and runs testing, rentals and refurbishment across India.')}`
        + range() + sec('Ways to work with us', ul(verticals.map((v) => a(to(v), `${v.name}: ${v.short}`)))) },
    { path: '/products', hero: '/p/et/hero.webp', heroSm: '/p/et/hero-408.webp', title: 'Environmental test chambers: the full range | Envisys', desc: `${products.length} series of test chambers built in Bengaluru: climatic, thermal shock, altitude, vibration, salt spray, UV and walk-in rooms, standard or custom.`, crumbs: [['Products', '/products']], ld: [webPage('CollectionPage', '/products', 'Environmental test chambers: the full range', { mainEntity: { '@type': 'ItemList', numberOfItems: products.length, itemListElement: products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}${productPath(p.slug)}`, name: p.name })) } })],
      body: `<h1>Environmental test chambers: the full range</h1>${intro(`${products.length} series, standard or built to your specification.`)}${range()}` },
    { path: '/standards', title: 'Test standards and the chambers that run them | Envisys', desc: 'IEC 60068, MIL-STD-810, JESD22, ISO 16750, RTCA DO-160 and more: what each test standard asks for, and which Envisys chambers run it.', crumbs: [['Standards', '/standards']], ld: [webPage('CollectionPage', '/standards', 'Test standards and the chambers that run them')],
      body: `<h1>Test standards and the chambers that run them</h1>${ul(standards.map((s) => `${a(`/standards/${s.slug}`, `${s.family}: ${s.title}`)}. ${esc(s.what)}`))}` },
    { path: '/verticals', title: `Six ways to work with Envisys | ${BRAND}`, desc: 'Design and build, express factory, testing services, rentals, after-sales and AMCs, refurbishment: every way Envisys stands behind a test chamber.', crumbs: [['Verticals', '/verticals']],
      body: `<h1>Six ways to work with Envisys</h1>${ul(verticals.map((v) => `${a(to(v), v.name)}: ${esc(v.short)} ${esc(v.text)}`))}` },
    { path: '/industries', title: 'Industries: automotive, EV, aerospace, defence | Envisys', desc: 'Test chambers that prove automotive parts, EV batteries, aerospace and defence equipment and electronics before the field does.', crumbs: [['Industries', '/industries']],
      body: `<h1>Industries we build test chambers for</h1>${intro('Automotive parts, EV batteries, aerospace and defence equipment, electronics and semiconductors, solar and materials: each proved in the climate it will meet.')}${range()}` },
    { path: '/about', title: `About Envisys: test chamber makers in Bengaluru`, desc: 'Envisys Technologies Pvt. Ltd. designs, builds and services environmental test chambers in Peenya, Bengaluru, and runs Vistara, its NABL-accredited test lab.', crumbs: [['About', '/about']], ld: [webPage('AboutPage', '/about', `About ${BRAND}`, { mainEntity: org })],
      body: `<h1>About Envisys</h1>${intro('Envisys Technologies Private Limited (incorporated in 2014) designs, builds and services environmental test chambers from its manufacturing units in Peenya Industrial Estate, Bengaluru, with Vistara, its NABL-accredited test lab, next door and engineers across India. Its founders bring more than forty years of combined experience in designing, building and servicing test chambers.')}${sec('Directors', ul(['Anil Kumar Kottani, Director', 'Mahantesh Gowda Patel, Director', 'Basavaraju Malleshappa, Director'].map(esc)))}${sec('Certified', ul([['ISO 9001:2015, quality management', '/certificates/iso-9001-2015.pdf'], ['ISO 14001:2015, environmental management', '/certificates/iso-14001-2015.pdf'], ['ISO 45001:2018, occupational health and safety', '/certificates/iso-45001-2018.pdf'], ['CE statement of compliance (TÜV Intercert)', '/certificates/ce.jpg'], ['NABL accreditation to ISO/IEC 17025:2017 for Vistara – Envisys Test Lab (TC-16215)', '/certificates/nab-certificate-envisys.jpg']].map(([t, h]) => a(h, t))))}${sec('Awarded', ul(['CII National Shining MSME Awards 2026: Gold category', 'ELCINA Awards 2021–22 and 2020–21: Business Excellence certificate of merit, SME category', 'India 5000 Best MSME Award 2020: Quality Excellence', 'defEnnovation Award 2019: Excellence in Manufacturing, MSME category', 'ELCINA Awards 2018–19: Entrepreneurial Excellence', 'HCL Technologies 2019: Best Supplier Award'].map(esc)))}${sec('Offices', ul([...units.map((u) => `${esc(u.name)}: ${esc(u.addr)}`), ...regional.map((r) => `${esc(r.city)} (${esc(r.region)}): ${esc(r.addr)}`)]))}${sec('Ways to work with us', ul(verticals.map((v) => a(to(v), `${v.name}: ${v.short}`))))}${range()}` },
    { path: '/environmental-test-chambers-in-stock', title: `Test chambers in stock, ready to ship | ${BRAND}`, desc: 'Standard Envisys test chambers in stock in Bengaluru, delivered across India in 10–15 days: live list of models, sizes and dispatch times.', crumbs: [['In stock', '/environmental-test-chambers-in-stock']],
      body: `<h1>Test chambers in stock, ready to ship</h1>${intro('Standard models kept in stock in Bengaluru and delivered across India in 10–15 days, and shipped abroad.')}${stockTable()}<p>${a('/verticals/express', 'The express factory')}</p>${range()}` },
    { path: '/contact-us', title: 'Contact Envisys: sales, testing, service, rentals', desc: 'Envisys Technologies, SB-58 Peenya, Bengaluru: phone and email for sales, testing, after-sales service and rentals, plus regional offices and distributors.', crumbs: [['Contact', '/contact-us']], ld: [webPage('ContactPage', '/contact', 'Contact Envisys', { mainEntity: org })],
      body: `<h1>Contact Envisys</h1>${sec('Bengaluru', ul(units.map((u) => `<strong>${esc(u.name)}</strong>: ${esc(u.addr)}`)))}${sec('Who to call', ul(lines.map((l) => `<strong>${esc(l.what)}</strong>: ${l.phone ? `${a(`tel:${l.phone.replace(/\s/g, '')}`, l.phone)} · ` : ''}${a(`mailto:${l.email}`, l.email)}`)))}${sec('Regional offices', ul(regional.map((r) => `<strong>${esc(r.city)}, ${esc(r.region)}</strong>: ${esc(r.addr)}, ${esc(r.phone)}`)))}${sec('Distributors', ul(distributors.map((d) => `<strong>${esc(d.area)}</strong>: ${d.phone ? `${esc(d.phone)} · ` : ''}${a(`mailto:${d.email}`, d.email)}`)))}${sec('Follow', ul(socials.map((x) => a(x.href, x.n))))}` },
    ...legal.map((d) => ({ path: d.path, title: `${d.title} | ${BRAND}, Bengaluru`, desc: descOf(d.lead, `${d.title} for the Envisys Technologies website, Bengaluru.`), crumbs: [[d.title, d.path]] as [string, string][],
      body: `<h1>${esc(d.title)}</h1><p>${esc(d.lead)}</p><p>Last updated ${esc(d.updated)}</p>${d.sections.map((x) => sec(x.h, x.p.map((t) => `<p>${esc(t)}</p>`).join(''))).join('')}` })),
    { path: '/resources', title: `Resources: guides and documents | ${BRAND}`, desc: 'Guides, articles and documents on environmental testing and test chambers from Envisys.', crumbs: [['Resources', '/resources']],
      body: `<h1>Guides and articles on environmental testing</h1>${ul(posts.map((b) => `${a(`/blog/${b.slug}`, b.title)}: ${esc(clip(b.excerpt || b.html, 140))}`))}` },
  ]
  for (const p of products) {
    const faq = faqFor(p)
    list.push({
      path: `${productPath(p.slug)}`, title: fit(...(searchName[p.slug] ? [`${searchName[p.slug]} (${p.code}) | Envisys India`, `${searchName[p.slug]} | Envisys India`, `${searchName[p.slug]} | Envisys`] : []), `${p.name} (${p.code}) | Envisys India`, `${p.name} | Envisys India`, `${p.name} | Envisys`), desc: descOf(p.intro, p.tagline, `Designed and built by Envisys in Bengaluru, India.`), crumbs: [['Products', '/products'], [p.name, `${productPath(p.slug)}`]],
      ld: [
        // ItemPage, not Product: Google treats a Product without a price, rating or review as an invalid item
        webPage('ItemPage', `${productPath(p.slug)}`, p.name, { description: clip(p.intro, 500), primaryImageOfPage: { '@type': 'ImageObject', url: SITE + img(p, 'hero') }, about: { '@type': 'Thing', name: searchName[p.slug] ? `${p.name} (${searchName[p.slug]})` : p.name, description: clip(p.intro, 300), image: SITE + img(p, 'hero') } }),
        { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, ans]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: ans } })) },
      ],
      body: `<h1>${esc(p.name)}</h1>${photo(img(p, 'hero'), `${p.name}, ${searchName[p.slug] ?? p.group} by Envisys`)}${productBody(p)}`, hero: img(p, 'hero'),
    })
  }
  for (const s of standards) {
    const ch = chambersFor(s.family)
    list.push({ path: `/standards/${s.slug}`, title: fit(`${s.family} test chambers · ${s.title} | Envisys`, `${s.family} test chambers | Envisys`), desc: ((d) => (d.endsWith('…') ? `${s.what} Envisys builds the chambers that run ${s.family} tests in Bengaluru, India.` : d))(clip(`${s.what} ${s.body}`)), crumbs: [['Standards', '/standards'], [s.family, `/standards/${s.slug}`]], ld: [webPage('WebPage', `/standards/${s.slug}`, `${s.family}: ${s.title}`, { about: { '@type': 'Thing', name: s.family } })],
      body: `<h1>${esc(s.family)}: ${esc(s.title)}</h1><p><strong>${esc(s.what)}</strong></p><p>${esc(s.body)}</p>${sec('Test conditions', dl(s.conditions))}${sec('Chambers that run it', ul(ch.map(({ p, parts }) => `${a(`${productPath(p.slug)}`, p.name)}${parts.length ? ` (${esc(parts.join(', '))})` : ''}`)))}` })
  }
  for (const v of verticals) if (!v.external) list.push({ path: `${verticalPath(v.id)}`, title: fit(`${v.name}: ${v.short} | ${BRAND}`, `${v.name}: ${v.short} | Envisys`, `${v.name} | Envisys`), desc: clip(v.text), crumbs: [['Verticals', '/verticals'], [v.name, `${verticalPath(v.id)}`]],
    body: `<h1>${esc(v.name)}</h1><p><strong>${esc(v.short)}</strong></p><p>${esc(v.text)}</p>${sec('What you get', ul(v.offer.map((o) => `<strong>${esc(o.t)}</strong>: ${esc(o.d)}`)))}${(v.blocks ?? []).map((bl) => sec(bl.h, `${bl.p ? `<p>${esc(bl.p)}</p>` : ''}${ul(bl.items.map((o) => `<strong>${esc(o.t)}</strong>${o.d ? `: ${esc(o.d)}` : ''}${ul((o.li ?? []).map(esc))}`))}${bl.note ? `<p>${esc(bl.note)}</p>` : ''}`)).join('')}${sec('How it works', v.steps.length ? `<ol>${v.steps.map((x, k) => `<li><strong>${esc(x)}</strong>${v.stepText?.[k] ? `: ${esc(v.stepText[k])}` : ''}</li>`).join('')}</ol>` : '')}${sec('In numbers', ul(v.facts.map((f) => `${esc(f.v)} ${esc(f.l)}`)))}${sec('Questions', (v.faq ?? []).map(([q, ans]) => `<h3>${esc(q)}</h3><p>${esc(ans)}</p>`).join(''))}${v.id === 'express' ? range() : ''}`,
    ld: v.faq?.length ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: v.faq.map(([q, ans]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: ans } })) }] : undefined })
  for (const b of posts) {
    const date = new Date(b.date).toISOString().slice(0, 10)
    const html = String(b.html).replace(/<(script|style|iframe|form)[\s\S]*?<\/\1>/gi, '')
    list.push({ type: 'article', hero: b.img, path: `/blog/${b.slug}`, title: fit(...[`${b.title} | Envisys`, b.title, b.title.split(/[:?]/)[0].trim()].filter((t) => t.length >= 30)), desc: clip(b.metaDesc || b.excerpt || b.html), crumbs: [['Resources', '/resources'], [b.title, `/blog/${b.slug}`]], date,
      ld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: b.title, description: clip(b.excerpt || b.html), image: [SITE + b.img], datePublished: date, dateModified: date, mainEntityOfPage: `${SITE}/blog/${b.slug}`, author: orgRef, publisher: { ...orgRef, logo: { '@type': 'ImageObject', url: org.logo } } }],
      body: `<article><h1>${esc(b.title)}</h1><p><time datetime="${date}">${date}</time></p>${html}</article>` })
  }
  // the SEO team's keyword plan (src/config/seoCopy.ts): title and description; its heading line is the page's one <h1>, the page's
  // name stays above it as a plain line (class pn), as on the live page
  for (const p of list) {
    const c = seoCopy[p.path]
    if (!c) continue
    p.title = c.title; p.desc = c.desc
    if (c.h1) p.body = p.body.replace(/<h1>([\s\S]*?)<\/h1>/, (_, h) => `<p class="pn">${h}</p><h1>${esc(c.h1!)}</h1>`)
  }
  return list
}

// the frame round every page's content: site navigation, breadcrumbs, and the company's name, address and phone
const nav = `<header><p>${a('/', BRAND)}</p><nav aria-label="Site">${ul([['Products', '/products'], ['Test standards', '/standards'], ['Ways to work with us', '/verticals'], ['Industries', '/industries'], ['In stock', '/environmental-test-chambers-in-stock'], ['Resources', '/resources'], ['About', '/about'], ['Contact', '/contact-us']].map(([t, h]) => a(h, t)))}</nav></header>`
const foot = `<footer><p><strong>${BRAND} Pvt Ltd</strong>, ${ADDRESS.street}, ${ADDRESS.city} ${ADDRESS.zip}, India. Phone ${a(`tel:${PHONE.replace(/\s/g, '')}`, PHONE)} · ${a(`mailto:${EMAIL}`, EMAIL)} · ${a('/privacy', 'Privacy')} · ${a('/terms', 'Terms')}</p><nav aria-label="All products">${ul(products.map((p) => a(`${productPath(p.slug)}`, p.name)))}</nav></footer>`
const crumbNav = (c?: [string, string][]) => (c ? `<nav aria-label="Breadcrumb"><ol>${[['Home', '/'], ...c].map(([t, h]) => `<li>${a(h, t)}</li>`).join('')}</ol></nav>` : '')
// prefetch an internal page when the visitor hovers its link (not prerender: the 3D pages should not start drawing unseen)
const SPECULATION = `<script type="speculationrules">${JSON.stringify({ prefetch: [{ where: { and: [{ href_matches: '/*' }, { not: { href_matches: '/*\\.*' } }] }, eagerness: 'moderate' }] })}</script>`
const STYLE = `<style>#app>.seo{max-width:900px;margin:0 auto;padding:120px 24px 80px;background:#fff;font:17px/1.6 system-ui,sans-serif;color:#0d2340;opacity:0;animation:seo-in .3s 2.5s forwards}#app>.seo a{color:#c94e0b}#app>.seo h1{font-size:2.2em;line-height:1.15}#app>.seo img{max-width:100%;height:auto}#app>.seo ul,#app>.seo ol{padding-left:1.2em}@keyframes seo-in{to{opacity:1}}</style>`

// The landing opens on a still of its own 3D hero (tools/poster.cjs captures it) with the real logo and hero text over it, after the
// preloader's logo rises on white (CSS only, no JavaScript). The live 3D loads on the visitor's first move, scroll, touch or key
// (main.ts) and the still dissolves once the scene's intro has played. Google's test and slow devices get the still: no 3D while the
// page loads, the look unchanged. It is a fixed overlay (removing it shifts nothing); scrolling waits for the live page; without
// JavaScript the plain content shows (noscript).
const POSTER = `<div id="poster"><style>
html:has(#poster:not(.pz-off)){overflow:hidden}#poster{position:fixed;inset:0;overflow:hidden;background:#050609;color:#fff;z-index:2147482000}#poster.pz-off{opacity:0;transition:opacity .8s ease;pointer-events:none;will-change:opacity}
#poster picture img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.pz-logo{position:absolute;left:22px;top:22px;width:118px}
.pz-eye{position:absolute;left:72px;top:100px;display:flex;gap:12px;align-items:center;font:11px/1 AkkuratMono,ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.85)}
.pz-eye i{width:6px;height:6px;background:#ff6a1a}.pz-eye b{width:28px;height:1px;background:rgba(255,255,255,.5)}
.pz-h{position:absolute;left:24px;bottom:28px;margin:0;font:400 clamp(20px,1.9vw,30px)/1.1 'Envisys Display',Helvetica,Arial,sans-serif;letter-spacing:-.02em}
.pz-t{position:absolute;right:66px;top:52%;max-width:390px;margin:0;font:13px/1.35 AkkuratMono,ui-monospace,monospace;color:#fff}.pz-t span{display:block;margin-top:12px;color:rgba(255,255,255,.6)}
.pz-in{position:absolute;inset:0;display:grid;place-items:center;background:radial-gradient(ellipse 110% 85% at 50% 40%,#fff 0%,#f5f6f8 35%,#d7dae0 60%,#7a7e87 82%,#25272c 94%,#050505 100%);animation:pz-lift .5s ease 2.55s forwards}
#poster.pz-live .pz-in{animation:none}#poster.pz-live .pz-in img{display:none}
.pz-in img{width:min(320px,60vw);clip-path:inset(0 0 100% 0);transform:translateY(18px);animation:pz-rise 1.1s cubic-bezier(.2,.9,.2,1) .6s forwards,pz-lift .3s ease 2.2s forwards}
.pz-bar{position:absolute;left:50%;bottom:22px;width:160px;height:2px;margin-left:-80px;background:rgba(255,255,255,.18);opacity:0;transition:opacity .3s}.pz-bar b{display:block;height:100%;width:30%;background:#ff6a1a;animation:pz-load 1.2s ease-in-out infinite;will-change:transform}
#poster.pz-wait .pz-bar{opacity:1}
@keyframes pz-rise{to{clip-path:inset(0);transform:none}}@keyframes pz-lift{to{opacity:0;visibility:hidden}}@keyframes pz-load{0%,100%{transform:none}50%{transform:translateX(233%)}}
@media (max-width:800px){.pz-logo{width:104px}.pz-eye{left:24px;top:96px}.pz-t{display:none}.pz-h{font-size:24px;bottom:40px}}
@media (prefers-reduced-motion:reduce){.pz-in{display:none}}
</style><picture><source media="(max-width: 800px)" srcset="/media/poster-phone.webp" type="image/webp"><img src="/media/poster-1600.webp" srcset="/media/poster-1600.webp 1600w, /media/poster-2560.webp 2560w" sizes="(min-aspect-ratio: 32/27) calc(100vh * 2.37), 100vw" width="2560" height="1080" alt="An Envisys ET950 environmental test chamber in a dark test hall" fetchpriority="high" decoding="async"></picture>
<img class="pz-logo" src="/brand/envisys-logo-reverse.svg" width="118" height="44" alt="Envisys">
<div class="pz-eye"><i></i>01<b></b>Environmental test systems</div>
<p class="pz-t">Pioneering environmental test chambers and simulation systems engineered for extreme reliability.<span>Empowering aerospace, automotive, and defense to test without limits.</span></p>
<p class="pz-h">Reimagining<br>the environment.</p>
<i class="pz-bar"><b></b></i>
<div class="pz-in" aria-hidden="true"><img src="/brand/envisys-logo.svg" alt=""></div></div>`

// The device tier, decided before anything paints (the same rules as src/utils/device.ts, which reads data-gl and data-gpu instead of
// testing the graphics again): html.tier-low on the weakest devices and Google's test machines. Allowed in the CSP by its hash (checked at build).
const TIER = `<script>(function(){var d=document.documentElement,n=navigator,sw=1,r='';try{var g=document.createElement('canvas').getContext('webgl');if(g){var e=g.getExtension('WEBGL_debug_renderer_info');r=e?String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)):'';sw=/swiftshader|llvmpipe|softpipe|software|basic render/i.test(r)?1:0;var l=g.getExtension('WEBGL_lose_context');l&&l.loseContext()}}catch(x){}d.dataset.gl=sw?'sw':'hw';d.dataset.gpu=r;var f=(location.search.match(/[?&]tier=(low|mid|high)/)||[])[1];if(f?f==='low':sw||(n.hardwareConcurrency||8)<=2||(n.deviceMemory||8)<=2||(n.connection&&n.connection.saveData))d.classList.add('tier-low')})()</script>`
// Inner pages on the weakest tier: the first screen comes straight from the HTML (logo, the page's title, a product's photo, laid out
// like the real hero) while the app starts; main.ts fades it out once the app has drawn. Every other device never shows it.
const shell = (p: Page) => {
  const h1 = ((p.body.match(/<p class="pn">([\s\S]*?)<\/p>/) ?? p.body.match(/<h1>([\s\S]*?)<\/h1>/))?.[1] ?? '').replace(/<[^>]+>/g, '') // the page's name
  const product = p.path.startsWith('/products/') && p.hero
  const dark = p.path === '/about'
  const giant = product ? `<p class="sh-giant" style="font-size:min(13vw,${(92 / Math.max(6, h1.length)).toFixed(2)}vw)">${esc(h1.toUpperCase())}</p><img class="sh-photo" src="${p.hero}" alt="" fetchpriority="high">`
    // the range page opens on its first chamber's photograph, where the show starts
    : p.path === '/products' && p.hero ? `<img class="sh-photo" src="${p.hero}"${p.heroSm ? ` srcset="${p.heroSm} 408w, ${p.hero} 816w" sizes="(max-width: 800px) 40vw, 28vw"` : ''} alt="" fetchpriority="high">`
    : `<p class="sh-h">${esc(h1)}</p>`
  return `<div id="shell" aria-hidden="true"${dark ? ' class="dark"' : ''}><style>#shell{display:none}html.tier-low #shell{display:block;position:fixed;inset:0;z-index:2147482000;background:linear-gradient(180deg,#e4eef9,#d3e3f4 60%,#c9dcf0);color:#0d2340;transition:opacity .35s ease}html.tier-low #shell.dark{background:#08090c;color:#f3f6fa}#shell.off{opacity:0;pointer-events:none}
#shell .sh-logo{position:absolute;left:22px;top:22px;width:118px;border-radius:12px}
#shell .sh-h{position:absolute;left:5vw;top:22vh;max-width:14em;margin:0;font:400 clamp(34px,5vw,92px)/1.02 'Envisys Display',Helvetica,Arial,sans-serif;letter-spacing:-.02em}
#shell .sh-giant{position:absolute;left:50%;top:12vh;margin:0;transform:translateX(-50%);white-space:nowrap;font-family:'Monument Extended',Helvetica,Arial,sans-serif;line-height:.85;letter-spacing:-.06em;opacity:.92}
#shell .sh-photo{position:absolute;left:50%;bottom:7vh;height:66vh;max-width:46vw;transform:translateX(-50%);object-fit:contain;filter:drop-shadow(0 34px 34px rgba(13,35,64,.3))}
@media (max-width:800px){#shell .sh-giant{display:none}#shell .sh-photo{bottom:24svh;height:36svh;max-width:80vw}#shell .sh-logo{width:104px}}</style><img class="sh-logo" src="${dark ? '/brand/envisys-logo-reverse.svg' : '/brand/envisys-logo.svg'}" width="118" height="44" alt="">${giant}</div>`
}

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
  set(/<meta property="og:type" content="[^"]*">/, `<meta property="og:type" content="${p.type ?? 'website'}">`)
  // the page's own photo when it has one, else the site card
  const share = p.hero && sizeOf(p.hero)
  if (share) {
    set(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${SITE}${p.hero}">`)
    set(/<meta property="og:image:width" content="[^"]*">/, `<meta property="og:image:width" content="${share[0]}">`)
    set(/<meta property="og:image:height" content="[^"]*">/, `<meta property="og:image:height" content="${share[1]}">`)
    set(/<meta name="twitter:image" content="[^"]*">/, `<meta name="twitter:image" content="${SITE}${p.hero}">`)
  }
  // no-JavaScript visitors see the content at once instead of the old full-screen notice
  set(/<noscript>[\s\S]*?<\/noscript>/, '<noscript><style>#app>.seo{opacity:1!important;animation:none!important}#poster{display:none!important}html{overflow:auto!important}</style></noscript>')
  if (p.poster) set(/<body>/, `<body>${POSTER}`)
  else if (p.path !== '/404') set(/<body>/, `<body>${shell(p)}`)
  set(/<head[^>]*>/, `<head>\n${TIER}`)
  set(/<div id="app"><\/div>/, `<div id="app"><div class="seo">${nav}${crumbNav(p.crumbs)}<main>${p.body}</main>${foot}</div></div>`)
  const head = opts.noindex ? '<meta name="robots" content="noindex">' : `<meta name="robots" content="index, follow, max-image-preview:large">\n<link rel="canonical" href="${url}">\n${ld.map((o) => `<script type="application/ld+json" data-seo>${ldJson(o)}</script>`).join('\n')}`
  // the page's main photo starts downloading with the HTML, before the app asks for it
  // a smaller copy where the page shows the photo small (the range page): phones fetch a fifth of the bytes
  const hero = p.heroSm ? `<link rel="preload" as="image" href="${p.hero}" imagesrcset="${p.heroSm} 408w, ${p.hero} 816w" imagesizes="(max-width: 800px) 40vw, 28vw" fetchpriority="high">\n` : p.hero ? `<link rel="preload" as="image" href="${p.hero}" fetchpriority="high">\n` : ''
  const still = p.poster ? '<link rel="preload" as="image" href="/media/poster-phone.webp" media="(max-width: 800px)" fetchpriority="high">\n<link rel="preload" as="image" imagesrcset="/media/poster-1600.webp 1600w, /media/poster-2560.webp 2560w" imagesizes="(min-aspect-ratio: 32/27) calc(100vh * 2.37), 100vw" media="(min-width: 801px)" fetchpriority="high">\n' : ''
  return html.replace('</head>', () => `${hero}${still}${head}\n${STYLE}\n${SPECULATION}\n</head>`)
}

export const seoPlugin = {
  name: 'seo-pages', apply: 'build' as const, enforce: 'post' as const,
  async closeBundle(error?: Error) {
    if (error) return // the bundle itself failed: leave its error to be reported, write nothing
    stock = await fetch(STOCK_CSV, { signal: AbortSignal.timeout(8000) }).then((r) => (r.ok ? r.text() : '')).then(rowsFrom).catch(() => [])
    console.log(`seo: ${stock.length} stock rows`)
    const base = readFileSync('dist/index.html', 'utf8')
    // the security policy allows the inline speculation rules by hash: a changed rule must update vercel.json too
    const specHash = `sha256-${createHash('sha256').update(SPECULATION.slice(SPECULATION.indexOf('>') + 1, -'</script>'.length)).digest('base64')}`
    if (!readFileSync('vercel.json', 'utf8').includes(specHash)) throw new Error(`seo: add '${specHash}' to script-src in vercel.json`)
    const tierHash = `sha256-${createHash('sha256').update(TIER.slice('<script>'.length, -'</script>'.length)).digest('base64')}`
    if (!readFileSync('vercel.json', 'utf8').includes(tierHash)) throw new Error(`seo: add '${tierHash}' to script-src in vercel.json`)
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
    mkdirSync('dist/.well-known', { recursive: true })
    writeFileSync('dist/.well-known/security.txt', `Contact: mailto:${EMAIL}\nExpires: ${new Date(Date.now() + 365 * 864e5).toISOString()}\nPreferred-Languages: en\nCanonical: ${SITE}/.well-known/security.txt\n`)
    // llms.txt (llmstxt.org): a plain map of the site for AI assistants and answer engines
    writeFileSync('dist/llms.txt', `# ${BRAND}\n\n> Envisys designs, builds and services environmental test chambers in Bengaluru, India: temperature and humidity, thermal shock, altitude, vibration, salt spray, UV, xenon and walk-in rooms, plus testing services, rentals, AMCs and refurbishment.\n\nContact: ${PHONE}, ${EMAIL}. ${ADDRESS.street}, ${ADDRESS.city} ${ADDRESS.zip}, India.\n\n## Company facts\n\n- Legal name: Envisys Technologies Private Limited (CIN U74900KA2014PTC073998), incorporated 6 March 2014, Bengaluru.\n- Manufacturing: SB-58, Peenya Industrial Estate, Bengaluru; ${products.length} series of environmental test chambers, standard or custom.\n- Test lab: ${LAB} (Vistara Labs), SB-118 Peenya, opened 2024, NABL-accredited to ISO/IEC 17025:2017 (certificate TC-16215, valid to June 2029). ${SITE}/verticals/testing\n- Certified: ISO 9001:2015, ISO 14001:2015, ISO 45001:2018 (to December 2027), CE.\n- Awards: ${org.award.join('; ')}.\n- Catalogue (PDF): ${SITE}/brochures/envisys-brochure.pdf\n\n## Products\n\n${products.map((p) => `- [${p.name}](${SITE}${productPath(p.slug)}): ${p.tagline} ${clip(p.intro, 200)}`).join('\n')}\n\n## Test standards\n\n${standards.map((s) => `- [${s.family}: ${s.title}](${SITE}/standards/${s.slug}): ${s.what}`).join('\n')}\n\n## Ways to work with us\n\n${verticals.map((v) => `- [${v.name}](${v.external || `${SITE}${verticalPath(v.id)}`}): ${v.short}`).join('\n')}\n\n## Guides\n\n${list.filter((p) => p.path.startsWith('/blog/')).map((p) => `- [${p.title.replace(/ \| Envisys$/, '')}](${SITE}${p.path})`).join('\n')}\n`)
    console.log(`seo: ${list.length} pages, 404.html, sitemap.xml, robots.txt, llms.txt`)
  },
}
