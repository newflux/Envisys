# Envisys blog editor (Sanity, free plan)

The SEO team writes blog posts here; publishing a post rebuilds the website and the post appears at `/blog/<address>` about a
minute later, with its search title, description, image and structured data, exactly like the posts already on the site.

## How it fits together

```
SEO team ── writes and publishes ──> Sanity Studio (https://envisys.sanity.studio)
                                          │ webhook on publish
                                          ▼
                               Vercel deploy hook ──> site build
                                          │ frontend/tools/sanity-pull.mjs
                                          ▼
              public/blog/<slug>.json + src/data/blogs.json + images ──> static blog pages (seo.ts)
```

Nothing on the site changes when Sanity is down: the last build keeps serving every page.

## One-time setup (the site owner, about 15 minutes)

1. Create a free account at https://www.sanity.io (Google or GitHub sign-in is fine).
2. In this folder:
   ```
   npm install
   npx sanity login
   npx sanity init --env        # choose "Create new project", name it Envisys, dataset "production", public
   ```
   This writes the project id into `.env` (the id is not a secret).
3. Publish the editor: `npm run deploy` (it asks for a studio name; `envisys` gives https://envisys.sanity.studio).
4. Copy the existing 40 posts in: `npm run import-blog`. Open the Studio and check a few.
5. In Vercel (project `envisys`, Settings, Environment Variables), add for Production:
   - `SANITY_PROJECT_ID` = the project id from step 2
   - `SANITY_DATASET` = `production`
6. Vercel, Settings, Git, Deploy Hooks: create a hook named "Sanity publish" on branch `main` and copy its URL.
   (The project must be connected to the GitHub repository for this; until then, posts appear on the next deploy.)
7. https://www.sanity.io/manage, the project, API, Webhooks: add a webhook with that URL, dataset `production`,
   trigger on Create, Update and Delete, filter `_type == "post"`, HTTP method POST.
8. Same page, Members: invite the team (see below).

## Access for the SEO team

The free plan has two roles only: **Administrator** (can do everything, including inviting people and deleting content) and
**Viewer** (read only, free and unlimited). Up to 20 people in total.

| Who | Role | Why |
|---|---|---|
| Site owner (you) | Administrator | owns the project, the webhook and the members |
| SEO lead | Administrator | writes, reviews and publishes |
| Writers | Administrator | the free plan has no "writer" role; see the house rules |
| Company reviewers (management, engineers) | Viewer | read drafts and comment, cannot change anything |

If the team grows or a writer must not be able to publish, Sanity's Growth plan adds Editor and Contributor roles
(about $15 per seat per month); nothing in this setup has to change.

### House rules (because every writer is an administrator)

- Writers save drafts; only the SEO lead presses **Publish**.
- Never change a published post's address (slug): the old link breaks. Ask the site owner for a redirect if it must change.
- Never delete a post: unpublish it instead, and tell the site owner (deleted posts keep their old page until it is removed).
- Do not invite or remove members, or touch API or webhook settings; that is the site owner's job.
- Every change has a history (the clock icon on each post): anything can be restored.
- Weekly backup by the site owner: `npm run backup` (writes `backups/production.tar.gz`).

## How to write a post

1. Blog posts, then the pencil icon (new post).
2. **Content** tab: title (30 to 65 characters, main phrase early), address (press Generate), date, category, main image with its
   alternative text (what the image shows), summary (one or two sentences), then the text: headings, sub-headings, bullets,
   bold, links, images (each with alternative text) and tables.
3. **SEO** tab: search description (120 to 160 characters) and the main search phrase (for the team only).
4. Yellow warnings are advice (length targets); red errors must be fixed before publishing.
5. The SEO lead reviews and presses **Publish**. The post is live about a minute later.

Links to Envisys pages: use the short form, e.g. `/products/et` or `/standards/iec-60068-2-1`, not the full address.
