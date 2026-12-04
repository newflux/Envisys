// `npm run deploy`: puts the committed code on this computer live. It first records that commit as GitHub's `live` branch, which
// is what a blog publish rebuilds (.github/workflows/publish.yml), so a publish never ships half-finished work pushed to main and
// never undoes a deploy. Force push: deploying an older commit (a rollback) moves `live` back too.
import { execSync } from 'node:child_process'
const sh = (c) => execSync(c, { stdio: 'inherit' })
// the blog files are rewritten from Sanity by every build, so they are not "uncommitted work"
const dirty = execSync('git status --porcelain -- . ":!public/blog" ":!src/data/blogs.json"').toString().trim()
if (dirty) { console.error(`deploy: commit these first, so the live branch holds exactly what goes live:\n${dirty}`); process.exit(1) }
sh('git push origin HEAD:live --force')
sh('npm run build:cf')
sh('npx wrangler pages deploy dist --project-name envisys --branch main --commit-dirty=true')
