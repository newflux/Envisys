<template>
  <PageShell :title="p ? p.name : 'Products'" blue v-slot="{ contact }">
    <section v-if="!p" class="pd-miss">
      <h1>That product is not in the range.</h1>
      <a class="ps-pill" href="/products"><span>All products</span></a>
    </section>

    <template v-else>
      <!-- 1 · the product: its photograph standing over its own name in giant type (after intrepidautomation.com),
           credits on the left, two lines from clients on the right (after a24.raviklaassens.com) -->
      <section class="pd-hero" :class="{ in: ready }" ref="heroRef">
        <div class="pd-giant" ref="giantRef" aria-hidden="true" :style="{ fontSize: giantSize }">
          <span v-for="(ch, k) in p.name.toUpperCase()" :key="k" :style="{ '--k': k }">{{ ch === ' ' ? '\u00a0' : ch }}</span>
        </div>
        <div class="pd-shot" ref="shotRef"><img class="pd-photo" :class="{ photo: p.photo }" :src="img(p, 'hero')" :alt="p.name" fetchpriority="high" />
        </div>

        <div class="pd-card">
          <nav class="pd-crumb"><a href="/products" data-cursor="">Products</a><i>/</i><span>{{ p.group }}</span></nav>
          <component :is="copy?.h1 ? 'div' : 'h1'" class="pd-h"><span class="pd-h1-name">{{ p.name }}</span><h1 v-if="copy?.h1" class="pd-kw">{{ copy.h1 }}</h1></component>
          <dl>
            <div><dt>Series</dt><dd>{{ p.code }}</dd></div>
            <div v-for="c in credits" :key="c[0]"><dt>{{ c[0] }}</dt><dd>{{ c[1] }}<small v-if="c[2]">{{ c[2] }}</small></dd></div>
          </dl>
        </div>

        <div class="pd-q">
          <figure v-for="q in quotesFor(i)" :key="q.who">
            <figcaption>{{ q.who }} · Google review</figcaption>
            <blockquote>“{{ q.q }}”</blockquote>
          </figure>
        </div>

        <div class="pd-act">
          <button class="ps-pill" data-cursor="" @click="contact(ask())"><span>{{ sel ? `Ask about ${sel}` : 'Request a quote' }}</span><svg viewBox="0 0 10 10"><path d="M1 9L9 1M3 1h6v6" fill="none" stroke="currentColor" stroke-width="1.3" /></svg></button>
          <a v-if="p.brochure" :href="p.brochure" target="_blank" rel="noopener" data-cursor="">Brochure</a>
          <a :href="`${productPath(next.slug)}`" data-cursor="">Next · {{ next.name }}</a>
        </div>
      </section>

      <!-- phones only: the key figures get their own section, so nothing sits over the chamber in the hero -->
      <section class="pd-keys">
        <div class="pd-top"><span>(00)</span><span>Key figures</span><span>{{ p.code }}</span></div>
        <dl>
          <div v-for="c in credits" :key="c[0]"><dt>{{ c[0] }}</dt><dd>{{ c[1] }}<small v-if="c[2]">{{ c[2] }}</small></dd></div>
        </dl>
      </section>

      <!-- 2 · what it is -->
      <section id="overview" class="pd-sec pd-about">
        <div class="pd-top rv hl"><span>(01)</span><span>About</span><span>{{ p.group }}</span></div>
        <div class="pd-about-row">
          <component :is="copy?.h2 ? 'div' : 'h2'" class="pd-tag rv">{{ p.tagline }}<h2 v-if="copy?.h2" class="pd-kw">{{ copy.h2 }}</h2></component>
          <p class="rv" style="--d: 0.08s">{{ p.intro }}</p>
        </div>
      </section>

      <!-- explore: the chamber with numbered points beside a list of what they are (one point highlighted at a time) -->
      <section v-if="p.hotspots" id="explore" class="pd-sec pd-ex">
        <div class="pd-top rv hl"><span>(02)</span><span>Explore the chamber</span><span>{{ p.hotspots.length }} details</span></div>
        <div class="pd-ex-row">
          <div class="pd-ex-pic rv">
            <div class="pd-ex-img">
              <img :src="img(p, 'hero')" :alt="p.name" />
              <button v-for="(h, k) in p.hotspots" :key="h[2]" class="pd-hp" :class="{ on: hs === k }" :style="{ left: h[0] + '%', top: h[1] + '%' }" :aria-label="h[2]" data-cursor="" @mouseenter="hs = k" @click="hs = k"><span>{{ k + 1 }}</span></button>
            </div>
          </div>
          <ol class="pd-ex-list">
            <li v-for="(h, k) in p.hotspots" :key="'l' + h[2]" class="rv" :class="{ on: hs === k }" :style="{ '--d': k * 0.05 + 's' }" @mouseenter="hs = k" @click="hs = k">
              <i>{{ String(k + 1).padStart(2, '0') }}</i>
              <div><b>{{ h[2] }}</b><p>{{ h[3] }}</p></div>
            </li>
          </ol>
        </div>
      </section>

      <!-- what it can do, as graphs anyone can read: text and graph alternate sides after Explore (picture left), one screen each -->
      <EnvelopeChart v-if="studio?.envelope" :e="studio.envelope" />
      <MeasuredChart v-if="studio?.measured ?? detail?.measured" :m="(studio?.measured ?? detail?.measured)!" flip />
      <QualSection v-if="studio?.qual" :q="studio.qual" num="(QA)" />

      <!-- 3 · the specification, straight after what it is -->
      <SpecStudio v-if="studio" :s="studio" :lineup="detail?.lineup" :features="p.features" :group="p.group" :series="p.name" :brochure="p.brochure" :num="two(0)" :sel="sel" @pick="sel = $event" @ask="contact(ask())" />
      <section v-else id="specification" class="pd-sec pd-spec">
        <div class="pd-top rv hl"><span>{{ two(0) }}</span><span>Specification</span><span></span></div>
        <div class="pd-spec-row">
          <dl v-if="p.specs.length">
            <div v-for="(s, k) in p.specs" :key="s[0]" class="rv hl" :style="{ '--d': k * 0.06 + 's' }"><dt>{{ s[0] }}</dt><dd>{{ s[1] }}</dd></div>
          </dl>
          <p v-else class="pd-note rv">The full specification for this series is sent on request.</p>
          <ul v-if="p.features.length" class="rv" style="--d: 0.08s">
            <li v-for="f in p.features" :key="f">{{ f }}</li>
          </ul>
        </div>
        <!-- the models are a line here, not a gallery; pick one and the quote asks about it -->
        <div v-for="m in p.models" :key="m.label" class="pd-mrow rv hl">
          <span>{{ m.label }}</span>
          <div class="pd-chips">
            <button v-for="it in m.items" :key="it" :class="{ on: sel === it }" data-cursor="" @click="sel = sel === it ? '' : it">{{ it }}</button>
          </div>
        </div>
      </section>

      <SheetCompare v-if="sheetSrc" :src="sheetSrc" :series="p.name" :brochure="p.brochure" :num="two(1)" />
      <SpecCompare v-else-if="studio && studio.models.length > 1" :s="studio" :series="p.name" :brochure="p.brochure" :num="two(1).slice(1, -1)" />
      <SpecDetail v-if="detail" :d="detail" :brochure="p.brochure" :start="3 + cmp + ex" @ask="contact(ask())" />
      <ProductFacts :p="p" :num="num(0)" />

      <!-- last · the photographs (after the specification, which is what buyers come for): the section pins and slides them sideways as you scroll, each moving a little inside its
           frame; phones swipe a plain strip -->
      <section v-if="shots.length > 1" id="photographs" class="pd-gal" ref="galRef" :style="{ height: galH }">
        <div class="pd-gal-pin">
          <div class="pd-top"><span>{{ photoNum }}</span><span>Photographs</span><span class="pd-count">{{ String(shotAt + 1).padStart(2, '0') }} / {{ String(shots.length).padStart(2, '0') }}</span></div>
          <div class="pd-track" ref="trackRef">
            <figure v-for="(s, k) in shots" :key="s" :class="{ photo: scenePhotos.has(s) || (k === 0 && p.photo) }"><img :src="s" :alt="`${p.name}, view ${k + 1}`" draggable="false" /></figure>
          </div>
        </div>
      </section>


      <ProductFaq :p="p" :num="num(2)" />

      <NextUp label="Next chamber" :title="next.name" :text="next.tagline" :href="`${productPath(next.slug)}`" />

      <!-- the sections, a pill at the foot of the screen once the hero has gone (after the "Explore" bar on nvidia.com) -->
      <nav class="pd-nav" :class="{ on: navOn }" aria-label="On this page">
        <button v-for="n in navs" :key="n.id" :class="{ on: navAt === n.id }" data-cursor="" @click="goTo(n.id)">{{ n.t }}</button>
        <button class="pd-nav-q" data-cursor="" @click="contact(ask())">{{ sel ? `Ask about ${sel}` : 'Quote' }}</button>
      </nav>

      <!-- phones: the quote stays in reach -->
      <button class="ps-pill pd-sticky" data-cursor="" @click="contact(ask())"><span>{{ sel ? `Ask about ${sel}` : 'Request a quote' }}</span></button>
    </template>
  </PageShell>
</template>

<script setup lang="ts">
import { productIdOf, productPath } from '../config/urls'
import { ref, computed, onMounted, onUnmounted } from 'vue'
import gsap from 'gsap'
import PageShell from '../components/PageShell.vue'
import NextUp from '../components/NextUp.vue'
import SpecDetail from '../components/SpecDetail.vue'
import SpecStudio from '../components/SpecStudio.vue'
import { details } from '../config/details'
import SpecCompare from '../components/SpecCompare.vue'
import SheetCompare from '../components/SheetCompare.vue'
import ProductFacts from '../components/ProductFacts.vue'
import ProductFaq from '../components/ProductFaq.vue'
import EnvelopeChart from '../components/EnvelopeChart.vue'
import MeasuredChart from '../components/MeasuredChart.vue'
import QualSection from '../components/QualSection.vue'
import { products, bySlug, img, quotesFor, scenePhotos } from '../config/products'
import { seoCopy } from '../config/seoCopy'

const slug = decodeURIComponent(location.pathname.replace(/\/+$/, '').split('/').pop() ?? '')
const p = bySlug(productIdOf(slug)) // the address carries the keyword slug; the product keeps its short id
const copy = p ? seoCopy[productPath(p.slug)] : undefined // the keyword lines under the name and the first heading (SEO plan)
const i = p ? products.indexOf(p) : 0
const next = products[(i + 1) % products.length]
// the credits: a main chamber's headline figures, otherwise the first lines of its specification
const credits = computed(() => (p?.hud ?? (p?.specs ?? []).slice(0, 4).map(([k, v]) => [k, v, ''])) as string[][])
const shots = p ? [img(p, 'hero'), ...Array.from({ length: p.gallery }, (_, k) => img(p, `g${k + 1}`))] : []
// a model picked from the list, or named in the link (?m=ET950)
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
const asked = norm(new URLSearchParams(location.search).get('m') ?? '')
const hitItem = p?.models.flatMap((m) => m.items).find((it) => asked && norm(it) === asked)
const sel = ref(hitItem ?? '')
const ask = () => (p ? `Quote for the ${sel.value ? `${sel.value} (${p.name})` : p.name}. ` : '')

// the explore bar: which sections exist, which one is being read, and whether the bar shows at all
const hs = ref(0) // the highlighted point in Explore
const detail = p ? details[p.slug] : undefined // the full technical file, where the series has one
const studio = detail?.studio // the redesigned specification (ET first); the rest still use the plain list
// the series with an official model table from the company's data sheets (src/data/<src>-specs.json)
const sheetSrc = ({ et: 'et', mini: 'em', 'vibration-shakers': 'vib', 'temperature-forcing': 'etfs', chillers: 'etc' } as Record<string, 'et' | 'em' | 'vib' | 'etfs' | 'etc' | undefined>)[p?.slug ?? '']
const navs = [{ id: 'overview', t: 'Overview' }, { id: 'specification', t: 'Specification' }, ...(sheetSrc === 'vib' || sheetSrc === 'etfs' || sheetSrc === 'etc' ? [{ id: 'official', t: 'Models' }] : []), ...(detail?.headline || detail?.chart ? [{ id: 'performance', t: 'Performance' }] : []), ...(detail?.lineup ? [{ id: 'models', t: 'Models' }] : []), ...(detail?.tables ? [{ id: 'data', t: 'Data' }] : []), ...(detail?.build ? [{ id: 'build', t: 'Build' }] : []), ...(shots.length > 1 ? [{ id: 'photographs', t: 'Photographs' }] : []), { id: 'faq', t: 'FAQ' }]
// the photographs come last, numbered after the technical sections
// sections after the specification count on from it: uses and standards, photographs, questions
// section numbers run (00), (01), ... down the page: Explore the chamber (02) only where a product has hotspots, then the rest
// shift by one. The SpecDetail count mirrors SpecDetail's own sections (its model list is hidden when the spec studio shows models).
const ex = p?.hotspots ? 1 : 0
const cmp = sheetSrc || (studio && studio.models.length > 1) ? 1 : 0 // a model comparison follows the specification
const two = (k: number) => `(${String(2 + ex + k).padStart(2, '0')})`
const shown = [!!(p?.uses?.length || p?.standards?.length || p?.options?.length), shots.length > 1] // uses and standards, photographs: either can be missing
const num = (k: number) => `(${String(3 + ex + shown.slice(0, k).filter(Boolean).length + cmp + (detail ? [detail.headline || detail.chart, detail.lineup && !detail.studio, detail.tables, detail.build].filter(Boolean).length : 0)).padStart(2, '0')})`
const photoNum = num(1)
const navAt = ref('')
const navOn = ref(false)
const goTo = (id: string) => {
  const el = document.getElementById(id)!, sc = document.querySelector('#scroller') as HTMLElement
  ;(window as any).lenisInstance?.scrollTo(el.getBoundingClientRect().top + sc.scrollTop + (id === 'photographs' ? 0 : -60), { duration: 1.2 })
}

const heroRef = ref<HTMLElement | null>(null)
const giantRef = ref<HTMLElement | null>(null)
const shotRef = ref<HTMLElement | null>(null)
const galRef = ref<HTMLElement | null>(null)
const trackRef = ref<HTMLElement | null>(null)
const ready = ref(false)
const shotAt = ref(0)
// the giant name fills the width: shorter names get bigger letters
const giantSize = p ? `min(13vw, ${(92 / Math.max(6, p.name.length)).toFixed(2)}vw)` : '0'
const galH = `${100 + shots.length * 55}vh` // how long the gallery stays pinned
let small = false

function tick() {
  const H = window.innerHeight
  // hero: as it scrolls away the name drifts up faster than the photograph, which sinks a little
  const h = heroRef.value?.getBoundingClientRect()
  if (h && h.bottom > 0) {
    const u = Math.min(1, Math.max(0, -h.top / h.height))
    if (giantRef.value) giantRef.value.style.transform = `translate3d(-50%, ${(-u * 22).toFixed(2)}vh, 0)`
    if (shotRef.value) shotRef.value.style.transform = `translate3d(-50%, ${(u * 8).toFixed(2)}vh, 0) scale(${(1 - u * 0.06).toFixed(4)})`
  }
  // the explore bar shows between the hero and the next-chamber teaser, and lights the section in view
  const hb = heroRef.value?.getBoundingClientRect().bottom ?? 0
  const end = document.querySelector('.nu-sec')?.getBoundingClientRect().top ?? Infinity
  navOn.value = hb < H * 0.4 && end > H * 0.85
  let at = ''
  for (const n of navs) if ((document.getElementById(n.id)?.getBoundingClientRect().top ?? H) < H * 0.5) at = n.id
  navAt.value = at
  // gallery: progress through the pinned stretch moves the track sideways; each photograph pans inside its frame
  const g = galRef.value, t = trackRef.value
  if (!small && g && t) {
    const r = g.getBoundingClientRect()
    if (r.top < H && r.bottom > 0) {
      const u = Math.min(1, Math.max(0, -r.top / (r.height - H)))
      const max = t.scrollWidth - t.clientWidth
      t.style.transform = `translate3d(${(-u * max).toFixed(1)}px, 0, 0)`
      const figs = t.children
      for (let k = 0; k < figs.length; k++) {
        const f = figs[k] as HTMLElement, fr = f.getBoundingClientRect()
        const c = (fr.left + fr.width / 2 - window.innerWidth / 2) / window.innerWidth // -0.5 … 0.5 across the screen
        ;(f.firstElementChild as HTMLElement).style.transform = `translate3d(${(-c * 2.5).toFixed(2)}%, 0, 0)` // a small drift only: the picture stays whole inside its mat
      }
      shotAt.value = Math.min(shots.length - 1, Math.round(u * (shots.length - 1)))
    }
  }
}
onMounted(() => {
  small = window.matchMedia('(max-width: 900px)').matches
  requestAnimationFrame(() => (ready.value = true))
  gsap.ticker.add(tick)
})
onUnmounted(() => gsap.ticker.remove(tick))
</script>

<style scoped>
.pd-miss { min-height: 100vh; display: grid; place-content: center; justify-items: start; gap: 3vh; padding: 0 8vw; }
.pd-miss h1 { margin: 0; font-family: var(--font-display); font-weight: 400; font-size: clamp(28px, 3.4vw, 60px); letter-spacing: -0.02em; }

/* ───────── the hero: one chamber, credits, quotes ───────── */
.pd-hero { position: relative; height: 100vh; min-height: 640px; overflow: hidden; color: #0d2340; }
/* the giant name sits behind the photograph; both arrive on load, the letters rising one after another */
.pd-giant { position: absolute; left: 50%; top: 12vh; z-index: 0; margin: 0; padding-top: 0.06em; overflow: hidden; transform: translate3d(-50%, 0, 0); white-space: nowrap; font-weight: 400; font-family: var(--font-brand); line-height: 0.85; letter-spacing: -0.06em; color: #0d2340; opacity: 0.92; pointer-events: none; }
.pd-giant span { display: inline-block; transform: translateY(105%); clip-path: inset(0 0 0 0); transition: transform 1.1s cubic-bezier(0.2, 0.9, 0.2, 1) calc(var(--k) * 0.03s + 0.15s); }
.pd-hero.in .pd-giant span { transform: none; }
.pd-shot { position: absolute; left: 50%; bottom: 7vh; z-index: 1; height: 66vh; transform: translate3d(-50%, 0, 0); will-change: transform; }
.pd-photo { display: block; height: 100%; width: auto; max-width: 46vw; object-fit: contain; filter: drop-shadow(0 34px 34px rgba(13, 35, 64, 0.3)); clip-path: inset(100% 0 0 0); transform: translateY(6vh) scale(0.96); transition: clip-path 1.4s cubic-bezier(0.7, 0, 0.2, 1) 0.35s, transform 1.6s cubic-bezier(0.2, 0.9, 0.2, 1) 0.35s; }
.pd-hero.in .pd-photo { clip-path: inset(-60% -60% -60% -60%); transform: none; } /* wide open, or it crops the soft shadow */
.pd-photo.photo { height: 80%; border-radius: 16px; object-fit: cover; filter: none; }
.pd-card, .pd-q, .pd-act { position: absolute; z-index: 2; }

.pd-card { left: 2.2vw; bottom: 6vh; width: min(400px, 28vw); } /* bottom left: the top belongs to the giant name */
.pd-crumb { display: flex; gap: 10px; margin-bottom: 2vh; font-family: var(--font-body); font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; }
.pd-crumb a { color: inherit; opacity: 0.6; text-decoration: none; transition: opacity 0.3s ease; }
.pd-crumb a:hover { opacity: 1; }
.pd-crumb i { font-style: normal; opacity: 0.35; }
.pd-crumb span { opacity: 0.6; }
.pd-card .pd-h { margin: 0 0 1.4vh; font-weight: 400; font-family: var(--font-display); font-size: clamp(22px, 2.3vw, 40px); line-height: 0.98; letter-spacing: -0.02em; text-transform: uppercase; }
/* desktop shows the name giant above, so the name here stays for screen readers (phones show it, see below); the keyword line
   under it is visible, small, at the top of the card */
.pd-card .pd-h .pd-h1-name { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.pd-card .pd-h:not(:has(.pd-kw)) { margin: 0; }
.pd-kw { display: block; margin: 0.7em 0 0; font: 400 clamp(14px, 1vw, 17px)/1.4 'Geist', sans-serif; letter-spacing: 0; text-transform: none; opacity: 0.72; }
.pd-card .pd-h .pd-kw { margin: 0 0 0.4em; }
.pd-card dl { margin: 0; }
.pd-card dl div { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding: 7px 0 8px; border-top: 1px solid currentColor; }
.pd-card dt { font-family: var(--font-body); font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase; }
.pd-card dd { margin: 0; font-family: var(--font-display); font-size: clamp(16px, 1.3vw, 21px); letter-spacing: -0.02em; text-align: right; }
.pd-card dd small { margin-left: 4px; font-family: var(--font-body); font-size: 12px; opacity: 0.6; }

.pd-q { right: 2.2vw; bottom: calc(6vh + 150px); display: flex; flex-direction: column; align-items: flex-end; gap: 4vh; pointer-events: none; } /* in the right column, clear of the chamber and its floor */
.pd-q figure { margin: 0; width: min(290px, 21vw); text-align: right; }
.pd-q figcaption { font-family: var(--font-body); font-size: 11.5px; letter-spacing: 0.16em; text-transform: uppercase; opacity: 0.7; }
.pd-q blockquote { margin: 8px 0 0; font-family: var(--font-display); font-size: clamp(16px, 1.3vw, 22px); line-height: 1.02; letter-spacing: -0.02em; text-transform: uppercase; }

.pd-act { right: 2.2vw; bottom: 6vh; display: flex; flex-direction: column; align-items: flex-end; gap: 12px; }
.pd-act a { padding: 0 0 2px; border-bottom: 1px solid currentColor; color: inherit; text-decoration: none; font-family: var(--font-body); font-size: 12.5px; letter-spacing: 0.12em; text-transform: uppercase; opacity: 0.7; transition: opacity 0.3s ease; }
.pd-act a:hover { opacity: 1; }
.pd-act .ps-pill:hover { background: #ff6a1a; }

/* ───────── the sections below: hairline headers, big type, a strip of photographs ───────── */
.pd-sec { padding: 14vh 2.2vw 0; }
.pd-top { position: relative; display: grid; grid-template-columns: 8.333vw 1fr auto; gap: 2vw; padding-top: 14px; font-family: var(--font-body); font-size: 13px; letter-spacing: 0.04em; }
.pd-top > span { opacity: 0.6; }
.pd-about-row { display: grid; grid-template-columns: repeat(12, 1fr); gap: 0 1vw; margin-top: 6vh; align-items: start; }
.pd-about .pd-tag { grid-column: 1 / span 7; margin: 0; font-weight: 400; font-family: var(--font-display); font-size: clamp(26px, 3.2vw, 58px); line-height: 1.02; letter-spacing: -0.02em; }
.pd-about p { grid-column: 9 / span 4; margin: 0.6em 0 0; font-family: 'Geist', sans-serif; font-size: clamp(16px, 1.2vw, 20px); line-height: 1.6; }

/* the pinned gallery */
.pd-gal { position: relative; margin-top: 14vh; }
.pd-gal-pin { position: sticky; top: 0; height: 100vh; overflow: hidden; display: flex; flex-direction: column; gap: 4vh; padding: 12vh 2.2vw 0; } /* clear of the header */
.pd-gal-pin .pd-top { border-top: 1px solid rgba(13, 35, 64, 0.35); } /* pinned, so it has no reveal */
.pd-count { opacity: 1 !important; font-variant-numeric: tabular-nums; }
.pd-track { display: flex; gap: 2vw; will-change: transform; }
.pd-track figure { flex: none; height: min(62vh, 42vw); margin: 0; display: flex; align-items: flex-end; } /* the cut-outs stand free on the page, all the same height */
.pd-track img { display: block; height: 100%; width: auto; max-width: 40vw; object-fit: contain; filter: drop-shadow(0 30px 24px rgba(13, 35, 64, 0.28)); user-select: none; will-change: transform; }
.pd-track figure.photo img { aspect-ratio: 5 / 4; object-fit: cover; border-radius: 18px; filter: none; box-shadow: 0 30px 50px -26px rgba(13, 35, 64, 0.5); }

.pd-spec-row { display: grid; grid-template-columns: repeat(12, 1fr); gap: 0 1vw; margin-top: 4vh; }
.pd-spec dl { grid-column: 1 / span 7; margin: 0; }
.pd-spec dl div { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.6fr); gap: 2vw; padding: 1.7vh 0; }
.pd-spec dl div:last-child { border-bottom: 1px solid rgba(13, 35, 64, 0.18); }
.pd-spec dl div:hover { padding-left: 0.6vw; }
.pd-spec dt { font-family: var(--font-body); font-size: 13px; letter-spacing: 0.14em; text-transform: uppercase; opacity: 0.55; align-self: center; }
.pd-spec dd { margin: 0; font-family: var(--font-display); font-size: clamp(18px, 1.5vw, 24px); letter-spacing: -0.02em; line-height: 1.25; overflow-wrap: anywhere; }
.pd-spec ul { grid-column: 9 / span 4; list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 1.6vh; }
.pd-spec li { position: relative; padding-left: 18px; font-family: 'Geist', sans-serif; font-size: 16px; line-height: 1.6; }
.pd-spec li::before { content: ''; position: absolute; left: 0; top: 0.6em; width: 7px; height: 7px; border-radius: 50%; background: #ff6a1a; }
.pd-note { grid-column: 1 / span 7; margin: 0; font-family: 'Geist', sans-serif; font-size: 16px; opacity: 0.6; }

.pd-spec { padding-bottom: 14vh; }
.pd-mrow { display: grid; grid-template-columns: 8.333vw 1fr; gap: 2vw; padding: 3vh 0; border-bottom: 1px solid rgba(13, 35, 64, 0.18); }
.pd-mrow > span { font-family: var(--font-body); font-size: 13px; letter-spacing: 0.14em; text-transform: uppercase; opacity: 0.55; padding-top: 9px; }
.pd-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.pd-chips button { padding: 9px 14px; border: 1px solid rgba(13, 35, 64, 0.25); border-radius: 40px; background: transparent; color: inherit; font-family: var(--font-body); font-size: 14px; letter-spacing: 0.04em; cursor: pointer; transition: background 0.3s ease, color 0.3s ease, border-color 0.3s ease; }
.pd-chips button:hover { border-color: #0d2340; }
.pd-chips button.on { background: #ff6a1a; border-color: #ff6a1a; color: #fff; }

.pd-sticky { display: none; }
.pd-nav { position: fixed; left: 50%; bottom: 22px; z-index: 40; display: flex; align-items: center; gap: 2px; padding: 5px; border-radius: 40px; background: rgba(13, 35, 64, 0.88); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); box-shadow: 0 14px 40px rgba(13, 35, 64, 0.25); translate: -50% 0; opacity: 0; transform: translateY(24px); pointer-events: none; transition: opacity 0.5s ease, transform 0.7s var(--ease); }
.pd-nav.on { opacity: 1; transform: none; pointer-events: auto; }
.pd-nav button { padding: 9px 14px; border: 0; border-radius: 40px; background: transparent; color: rgba(255, 255, 255, 0.6); font-family: var(--font-body); font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; cursor: pointer; white-space: nowrap; transition: color 0.3s ease, background 0.3s ease; }
.pd-nav button:hover { color: #fff; }
.pd-nav button.on { background: rgba(255, 255, 255, 0.12); color: #fff; }
.pd-nav .pd-nav-q { margin-left: 6px; background: #ff6a1a; color: #fff; }

@media (max-width: 900px) {
  .pd-hero { height: 100svh; min-height: 0; }
  .pd-card { left: 5vw; right: 5vw; top: 11svh; bottom: auto; width: auto; }
  .pd-card .pd-h .pd-h1-name { position: static; width: auto; height: auto; overflow: visible; clip-path: none; }
  .pd-card .pd-h { font-size: 26px; }
  .pd-card .pd-h .pd-kw { margin-top: 0.5em; }
  .pd-card dl { display: grid; grid-template-columns: 1fr 1fr; column-gap: 16px; }
  .pd-card dd { font-size: 15px; }
  .pd-giant { display: none; } /* the credits carry the name on phones */
  .pd-shot { bottom: 24svh; height: 36svh; }
  .pd-photo { max-width: 80vw; }
  .pd-photo.photo { height: 30svh; }
  .pd-q { left: 5vw; right: 5vw; bottom: calc(14svh + 20px); translate: none; } /* above the sticky quote button */
  .pd-q figure { width: 100%; text-align: center; }
  .pd-q figure + figure { display: none; }
  .pd-q blockquote { font-size: 17px; }
  .pd-act { display: none; }
  .pd-sec { padding: 10vh 5vw 0; }
  .pd-top { grid-template-columns: 14vw 1fr auto; }
  .pd-about .pd-tag, .pd-about p, .pd-spec dl, .pd-spec ul, .pd-note { grid-column: 1 / -1; }
  .pd-about p, .pd-spec ul { margin-top: 4vh; }
  /* phones: no pin, a strip to swipe */
  .pd-gal { height: auto !important; margin-top: 10vh; }
  .pd-gal-pin { position: static; height: auto; padding: 0 5vw; }
  .pd-track { overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; transform: none !important; }
  .pd-track figure { height: auto; width: 78vw; scroll-snap-align: start; }
  .pd-track img { height: auto; width: 100%; max-width: none; }
  .pd-mrow { grid-template-columns: 1fr; gap: 12px; }
  /* the quote button rides along at the foot of the screen */
  .pd-nav { display: none; }
  .pd-sticky { display: inline-flex; position: fixed; left: 5vw; right: 5vw; bottom: 14px; z-index: 40; justify-content: center; padding: 15px 18px; box-shadow: 0 10px 30px rgba(13, 35, 64, 0.25); }
}

.pd-keys { display: none; }
@media (max-width: 640px) {
  .pd-card dl { display: none; }
  .pd-keys { display: block; padding: 7vh 6vw 2vh; color: #0d2340; }
  .pd-keys dl { margin: 3vh 0 0; }
  .pd-keys dl div { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; padding: 14px 0; border-top: 1px solid rgba(13, 35, 64, 0.18); }
  .pd-keys dl div:last-child { border-bottom: 1px solid rgba(13, 35, 64, 0.18); }
  .pd-keys dt { font-family: var(--font-body); font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; opacity: 0.7; }
  .pd-keys dd { margin: 0; font-family: var(--font-display); font-size: 20px; letter-spacing: -0.02em; }
  .pd-keys dd small { margin-left: 4px; font-family: var(--font-body); font-size: 12px; opacity: 0.6; }
}

/* explore: the photo with numbered rings, beside the list; hovering either highlights the pair */
.pd-ex { padding: 14vh 2.2vw 4vh; color: #0d2340; }
.pd-ex-row { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr); gap: 5vw; align-items: center; margin-top: 7vh; }
.pd-ex-pic { display: flex; justify-content: center; padding: 4vh 0; border-radius: 22px; background: radial-gradient(ellipse 60% 55% at 50% 55%, rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0.25) 70%, transparent); }
.pd-ex-img { position: relative; height: min(70vh, 640px); }
.pd-ex-img img { display: block; height: 100%; width: auto; object-fit: contain; filter: drop-shadow(0 26px 30px rgba(13, 35, 64, 0.22)); }
.pd-hp { position: absolute; display: grid; place-items: center; line-height: 1; width: 30px; height: 30px; margin: -15px 0 0 -15px; padding: 0; border: 1.5px solid #0d2340; border-radius: 50%; background: rgba(255, 255, 255, 0.94); color: #0d2340; font-family: 'Geist Mono', monospace; font-size: 12px; cursor: pointer; box-shadow: 0 4px 14px rgba(13, 35, 64, 0.18); transition: background 0.25s ease, color 0.25s ease, transform 0.3s cubic-bezier(0.2, 0.9, 0.2, 1); }
.pd-hp::after { content: ''; position: absolute; inset: -6px; border-radius: 50%; border: 1px solid rgba(255, 106, 26, 0.7); opacity: 0; }
.pd-hp.on { background: #ff6a1a; border-color: #ff6a1a; color: #fff; transform: scale(1.12); }
.pd-hp.on::after { animation: pd-hp 2s ease-out infinite; }
@keyframes pd-hp { from { transform: scale(0.8); opacity: 0.9; } to { transform: scale(1.6); opacity: 0; } }
.pd-ex-list { margin: 0; padding: 0; list-style: none; border-top: 1px solid rgba(13, 35, 64, 0.15); }
.pd-ex-list li { display: grid; grid-template-columns: 48px 1fr; gap: 14px; padding: 2.4vh 0; border-bottom: 1px solid rgba(13, 35, 64, 0.15); cursor: pointer; opacity: 0.55; transition: opacity 0.3s ease; }
.pd-ex-list li.on { opacity: 1; }
.pd-ex-list i { font-style: normal; font-family: 'Geist Mono', monospace; font-size: 13px; color: #ff6a1a; padding-top: 5px; }
.pd-ex-list b { display: block; font-family: var(--font-display); font-weight: 400; font-size: clamp(18px, 1.5vw, 24px); letter-spacing: -0.02em; }
.pd-ex-list p { margin: 0; max-height: 0; overflow: hidden; font-family: 'Geist', sans-serif; font-size: 16px; line-height: 1.55; transition: max-height 0.5s cubic-bezier(0.2, 0.9, 0.2, 1), margin 0.5s ease; }
.pd-ex-list li.on p { max-height: 9em; margin-top: 8px; }
@media (prefers-reduced-motion: reduce) { .pd-hp::after { animation: none; } }
@media (max-width: 800px) {
  .pd-ex { padding: 9vh 5vw 2vh; }
  .pd-ex-row { grid-template-columns: 1fr; gap: 4vh; }
  .pd-ex-img { height: 46svh; }
  .pd-hp { width: 26px; height: 26px; margin: -13px 0 0 -13px; font-size: 11px; }
}
</style>
