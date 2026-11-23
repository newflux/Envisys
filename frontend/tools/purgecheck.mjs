// node tools/purgecheck.mjs -> the selectors the production build's PurgeCSS step removes from the legacy stylesheets
import { PurgeCSS } from 'purgecss'
import fs from 'fs'
for (const f of ['src/assets/icomat.css', 'src/assets/style.css']) {
  const [r] = await new PurgeCSS().purge({ content: ['src/**/*.vue', 'src/**/*.ts', 'index.html'], css: [{ raw: fs.readFileSync(f, 'utf8') }], keyframes: false, fontFace: false, variables: false, rejected: true })
  console.log(`== ${f}: ${r.rejected.length} selectors removed`)
  console.log(r.rejected.join('\n'))
}
