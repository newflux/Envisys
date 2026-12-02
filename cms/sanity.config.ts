import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { schemaTypes } from './schemaTypes'
import { isApprover } from './schemaTypes/approvers'

// The Envisys editor: blog posts only. The site build turns each published post into a static page with its SEO tags
// (frontend/tools/sanity-pull.mjs). Writers save drafts; approvers (schemaTypes/approvers.ts) publish.
export default defineConfig({
  name: 'envisys',
  title: 'Envisys',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'jlrkowzd', // public id, not a secret
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  plugins: [structureTool({
    structure: (S) => S.list().title('Content').items([
      S.listItem().title('Blog posts').child(S.documentTypeList('post').title('Blog posts').defaultOrdering([{ field: 'publishedAt', direction: 'desc' }])),
    ]),
  })],
  schema: { types: schemaTypes },
  // writers: no publish, unpublish or delete buttons (drafts only)
  document: { actions: (prev, ctx) => (isApprover(ctx.currentUser) ? prev : prev.filter((a) => !['publish', 'unpublish', 'delete'].includes(a.action ?? ''))) },
})
