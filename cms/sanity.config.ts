import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { schemaTypes } from './schemaTypes'

// The Envisys editor: blog posts only. Publishing a post rebuilds the website (a Sanity webhook calls a Vercel deploy hook, see
// README.md); the build turns each post into a static page with its SEO tags (frontend/tools/sanity-pull.mjs).
export default defineConfig({
  name: 'envisys',
  title: 'Envisys',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID!,
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  plugins: [structureTool({
    structure: (S) => S.list().title('Content').items([
      S.listItem().title('Blog posts').child(S.documentTypeList('post').title('Blog posts').defaultOrdering([{ field: 'publishedAt', direction: 'desc' }])),
    ]),
  })],
  schema: { types: schemaTypes },
})
