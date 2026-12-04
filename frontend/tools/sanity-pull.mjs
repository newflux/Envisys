// Before every build: the published blog posts from Sanity (the SEO team's editor, cms/) become the files the site already uses,
// public/blog/<slug>.json (one per post, with its HTML) and src/data/blogs.json (the list), images downloaded into public/blog/cms/.
// So the blog pages, their static HTML and SEO tags (seo.ts) work exactly as before. Without SANITY_PROJECT_ID it does nothing and
// the files already in the repo are used. Env: SANITY_PROJECT_ID, SANITY_DATASET (default production), SANITY_READ_TOKEN (only
// if the dataset is private).
import { toHTML, escapeHTML } from '@portabletext/to-html'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { MOVED } from '../src/config/urls.ts'

// a link to an address that moved (keyword URLs) points straight at the new one, so no post sends readers through a redirect
const relink = (h) => MOVED.reduce((s, [from, to]) => s.replaceAll(`href="${from}"`, `href="${to}"`).replaceAll(`href="${from}#`, `href="${to}#`), h)

const ID = process.env.SANITY_PROJECT_ID ?? 'jlrkowzd', DS = process.env.SANITY_DATASET || 'production'
if (!ID) { console.log('sanity: SANITY_PROJECT_ID empty, using the blog files in the repo'); process.exit(0) }
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const BLOG = join(ROOT, 'public/blog'), IMG = join(BLOG, 'cms'), INDEX = join(ROOT, 'src/data/blogs.json')

const Q = `*[_type == "post" && defined(slug.current) && !(_id in path("drafts.**"))] | order(publishedAt desc){
  title, "slug": slug.current, publishedAt, category, excerpt, metaDescription, heroImage{alt, asset->{_id, metadata{dimensions}}},
  body[]{..., _type == "image" => {..., asset->{_id, metadata{dimensions}}}}
}`
const res = await fetch(`https://${ID}.api.sanity.io/v2025-01-01/data/query/${DS}?query=${encodeURIComponent(Q)}`,
  { headers: process.env.SANITY_READ_TOKEN ? { Authorization: `Bearer ${process.env.SANITY_READ_TOKEN}` } : {} })
if (!res.ok) throw new Error(`sanity: ${res.status} ${await res.text()}`) // a failed pull stops the build rather than publishing an empty blog
const posts = (await res.json()).result

// image-<id>-<w>x<h>-<ext> -> a WebP copy in public/blog/cms, at most `w` pixels wide
mkdirSync(IMG, { recursive: true })
async function image(asset, w) {
  const [, id, size, ext] = asset._id.split('-')
  const name = `${id}-${w}.webp`, file = join(IMG, name)
  if (!existsSync(file)) {
    const r = await fetch(`https://cdn.sanity.io/images/${ID}/${DS}/${id}-${size}.${ext}?w=${w}&fm=webp&q=80&fit=max`)
    if (!r.ok) throw new Error(`sanity: image ${asset._id} ${r.status}`)
    writeFileSync(file, Buffer.from(await r.arrayBuffer()))
  }
  const d = asset.metadata?.dimensions ?? { width: w, height: Math.round(w / 2.8) }, k = Math.min(1, w / d.width)
  return { src: `/blog/cms/${name}`, w: Math.round(d.width * k), h: Math.round(d.height * k) }
}

const date = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) // 15 Oct 2026, as the site writes it
const index = existsSync(INDEX) ? JSON.parse(readFileSync(INDEX, 'utf8')) : []
for (const p of posts) {
  const imgs = new Map()
  for (const b of p.body ?? []) if (b._type === 'image' && b.asset) imgs.set(b._key, await image(b.asset, 1200))
  const hero = p.heroImage?.asset ? await image(p.heroImage.asset, 1400) : null
  const html = toHTML(p.body ?? [], {
    components: {
      types: {
        image: ({ value }) => { const i = imgs.get(value._key); return i ? `<figure><img src="${i.src}" width="${i.w}" height="${i.h}" alt="${escapeHTML(value.alt ?? '')}" loading="lazy">${value.caption ? `<figcaption>${escapeHTML(value.caption)}</figcaption>` : ''}</figure>` : '' },
        table: ({ value }) => { const [head, ...rows] = value.rows ?? []; const cells = (r, t) => (r?.cells ?? []).map((c) => `<${t}>${escapeHTML(c).replace(/\n/g, '<br>')}</${t}>`).join(''); return `<table>${head ? `<thead><tr>${cells(head, 'th')}</tr></thead>` : ''}<tbody>${rows.map((r) => `<tr>${cells(r, 'td')}</tr>`).join('')}</tbody></table>` },
      },
      marks: { link: ({ children, value }) => { const raw = String(value?.href ?? ''); const href = escapeHTML(/^(https?:|mailto:|tel:|\/(?!\/)|#)/i.test(raw) ? raw : '#'); /* never a javascript: or other scheme, whatever the editor allowed */ const ext = /^https?:/.test(href) && !href.includes('envisystech.com'); return `<a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}>${children}</a>` } },
    },
  })
  const entry = { title: p.title, url: `/blog/${p.slug}`, date: date(p.publishedAt), cat: p.category, excerpt: p.excerpt, img: hero?.src ?? '' }
  writeFileSync(join(BLOG, `${p.slug}.json`), JSON.stringify({ ...entry, slug: p.slug, src: `/blog/${p.slug}`, html: relink(html), imgW: String(hero?.w ?? ''), imgH: String(hero?.h ?? ''), ...(p.metaDescription ? { metaDesc: p.metaDescription } : {}) }))
  const at = index.findIndex((e) => e.url === entry.url)
  at >= 0 ? (index[at] = entry) : index.push(entry)
}
index.sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
writeFileSync(INDEX, JSON.stringify(index, null, 2) + '\n')
console.log(`sanity: ${posts.length} posts pulled`)
