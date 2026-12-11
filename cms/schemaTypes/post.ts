import { defineArrayMember, defineField, defineType } from 'sanity'
import { isApprover } from './approvers'

// The categories the site already uses (frontend/public/blog); add one here and it appears in the editor
const CATEGORIES = ['Environmental Test Chambers', 'Altitude Test Chambers', 'Battery Testing Chambers', 'Aerospace Industry', 'Test Chambers Rental', 'R&D- TECHNICAL PAPERS',
  // the old site's categories for the posts of Nov 2026 (restored from WordPress)
  'Thermal Shock Chamber', 'Automotive Industry', 'Electronics Industry', 'Defense Industry', 'News & Events']

// A blog post as the website shows it at /blog/<slug>. SEO fields give warnings (length targets), never hard blocks, except where a
// page cannot exist without them (title, address, date, category, image with its alt text, summary, text).
export const post = defineType({
  name: 'post',
  title: 'Blog post',
  type: 'document',
  groups: [{ name: 'content', title: 'Content', default: true }, { name: 'seo', title: 'SEO' }],
  fields: [
    defineField({
      name: 'title', title: 'Title', type: 'string', group: 'content',
      description: 'The page heading and the title Google shows. Aim for 30 to 65 characters, with the main search phrase early.',
      validation: (r) => [r.required(), r.min(30).warning('Under 30 characters: Google may rewrite it.'), r.max(65).warning('Over 65 characters: Google will cut it off.')],
    }),
    defineField({
      name: 'slug', title: 'Address (slug)', type: 'slug', group: 'content', options: { source: 'title', maxLength: 80 },
      description: 'The page address: envisystech.com/blog/<slug>. Lowercase words joined by hyphens. Never change it after publishing: old links would break.',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'publishedAt', title: 'Date', type: 'date', group: 'content', initialValue: () => new Date().toISOString().slice(0, 10), validation: (r) => r.required() }),
    defineField({ name: 'category', title: 'Category', type: 'string', group: 'content', options: { list: CATEGORIES }, validation: (r) => r.required() }),
    defineField({
      name: 'heroImage', title: 'Main image', type: 'image', group: 'content', options: { hotspot: true },
      description: 'Shown at the top of the post, on the blog list and when the post is shared. Landscape, at least 1400 px wide. Set by an approver.',
      readOnly: ({ currentUser }) => !isApprover(currentUser),
      fields: [defineField({ name: 'alt', title: 'Alternative text', type: 'string', description: 'What the image shows, for screen readers and Google Images.', validation: (r) => r.required() })],
      validation: (r) => r.required(),
    }),
    defineField({ name: 'excerpt', title: 'Summary', type: 'text', rows: 3, group: 'content', description: 'One or two sentences shown on the blog list.', validation: (r) => [r.required(), r.max(300).warning('Long for a summary: the list shows about two lines.')] }),
    defineField({
      name: 'body', title: 'Text', type: 'array', group: 'content', validation: (r) => r.required(),
      of: [
        defineArrayMember({
          type: 'block',
          styles: [{ title: 'Paragraph', value: 'normal' }, { title: 'Heading', value: 'h2' }, { title: 'Sub-heading', value: 'h3' }, { title: 'Quote', value: 'blockquote' }],
          lists: [{ title: 'Bullets', value: 'bullet' }, { title: 'Numbered', value: 'number' }],
          marks: {
            decorators: [{ title: 'Bold', value: 'strong' }, { title: 'Italic', value: 'em' }],
            annotations: [{ name: 'link', type: 'object', title: 'Link', fields: [{ name: 'href', type: 'url', title: 'Address', validation: (r: any) => r.uri({ allowRelative: true, scheme: ['http', 'https', 'mailto', 'tel'] }) }] }],
          },
        }),
        defineArrayMember({
          type: 'image', options: { hotspot: true },
          fields: [
            defineField({ name: 'alt', title: 'Alternative text', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'caption', title: 'Caption', type: 'string' }),
          ],
        }),
        defineArrayMember({ type: 'table' }),
      ],
    }),
    defineField({
      name: 'metaDescription', title: 'Search description', type: 'text', rows: 3, group: 'seo',
      description: 'The text under the title in Google: 120 to 160 characters, saying what the reader will learn. Left empty, the summary is used.',
      validation: (r) => [r.min(120).warning('Under 120 characters.'), r.max(160).warning('Over 160 characters: Google will cut it off.')],
    }),
    defineField({ name: 'keyword', title: 'Main search phrase', type: 'string', group: 'seo', description: 'For the team only (not shown on the site): the phrase this post should rank for.' }),
  ],
  orderings: [{ title: 'Newest first', name: 'dateDesc', by: [{ field: 'publishedAt', direction: 'desc' }] }],
  preview: { select: { title: 'title', subtitle: 'category', media: 'heroImage' } },
})
