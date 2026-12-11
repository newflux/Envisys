// One-time copy of the website's existing posts (frontend/public/blog/*.json) into Sanity, so the team can edit them there.
// Run from cms/ after `npx sanity login`:   npm run import-blog
// Safe to run again: each post keeps the id post-<slug>, so a second run replaces rather than duplicates.
// Images (the main one and those inside the text) are uploaded to Sanity; tables become table blocks; the rest is paragraphs,
// headings, lists, links, bold and italic.
import { getCliClient } from 'sanity/cli'
import { Schema } from '@sanity/schema'
import { htmlToBlocks } from '@portabletext/block-tools'
import { JSDOM } from 'jsdom'
import { readdirSync, readFileSync, existsSync, createReadStream } from 'node:fs'
import { join, resolve } from 'node:path'
import { schemaTypes } from '../schemaTypes'

const client = getCliClient({ apiVersion: '2025-01-01' })
const PUB = resolve(process.cwd(), '../frontend/public')
// Sanity's own image types are not in schemaTypes; stand-ins are enough here, the compiled schema only drives HTML-to-blocks
const builtIns = ['sanity.imageHotspot', 'sanity.imageCrop'].map((name) => ({ name, type: 'object', fields: [{ name: 'x', type: 'number' }] }))
const blockType = Schema.compile({ name: 'envisys', types: [...schemaTypes, ...builtIns] }).get('post').fields.find((f: any) => f.name === 'body').type

const MONTHS: Record<string, string> = { jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06', jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12' }
const isoDate = (d: string) => { const m = d.match(/(\d{1,2})\s+([A-Za-z]{3})\w*\s+(\d{4})/); return m ? `${m[3]}-${MONTHS[m[2].toLowerCase()]}-${m[1].padStart(2, '0')}` : new Date().toISOString().slice(0, 10) }
const key = () => Math.random().toString(36).slice(2, 12)
// a table cell as text; a line break inside it stays one (the site build turns \n back into <br>)
const cellText = (c: any) => { c.querySelectorAll('br').forEach((br: any) => br.replaceWith('\n')); return c.textContent.split('\n').map((l: string) => l.replace(/\s+/g, ' ').trim()).join('\n') }

const uploaded = new Map<string, string>()
async function upload(src: string) {
  const file = join(PUB, decodeURIComponent(src.replace(/^https?:\/\/[^/]+/, '')))
  if (!existsSync(file)) { console.warn('  missing image', src); return null }
  if (!uploaded.has(file)) uploaded.set(file, (await client.assets.upload('image', createReadStream(file), { filename: file.split(/[\\/]/).pop() }))._id)
  return uploaded.get(file)!
}

const rules = [{
  deserialize(el: any, _next: any, block: any) {
    if (el.tagName === 'TABLE') return block({ _type: 'table', rows: [...el.querySelectorAll('tr')].map((tr: any) => ({ _type: 'row', _key: key(), cells: [...tr.children].map(cellText) })) })
    if (el.tagName === 'IMG') return block({ _type: 'image', src: el.getAttribute('src'), alt: el.getAttribute('alt') || '' })
    return undefined
  },
}]

// slugs on the command line (npm run import-blog -- a b): only those posts, so edits made in Sanity to the others are kept
const only = process.argv.slice(2).filter((a) => !a.startsWith('-'))
for (const f of readdirSync(join(PUB, 'blog')).filter((f) => f.endsWith('.json') && (!only.length || only.includes(f.slice(0, -5))))) {
  const b = JSON.parse(readFileSync(join(PUB, 'blog', f), 'utf8'))
  console.log(b.slug)
  const body: any[] = htmlToBlocks(b.html || '', blockType, { parseHtml: (h: string) => new JSDOM(h).window.document, rules })
  for (const blk of body) {
    if (blk._type !== 'image' || !blk.src) continue
    const id = await upload(blk.src)
    Object.assign(blk, id ? { asset: { _type: 'reference', _ref: id } } : {}); delete blk.src
  }
  const hero = b.img ? await upload(b.img) : null
  await client.createOrReplace({
    _id: `post-${b.slug}`, _type: 'post',
    title: b.title, slug: { _type: 'slug', current: b.slug }, publishedAt: isoDate(b.date || ''), category: b.cat,
    excerpt: b.excerpt, metaDescription: b.metaDesc || undefined,
    heroImage: hero ? { _type: 'image', asset: { _type: 'reference', _ref: hero }, alt: b.title } : undefined,
    body: body.filter((x) => x._type !== 'image' || x.asset),
  })
}
console.log('done: every post is in Sanity; check a few in the Studio, then publish changes from there')
