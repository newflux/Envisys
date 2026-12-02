<template>
  <!-- The sites: the company's own map of Peenya (site-map.webp: an aerial with the Express factory, the manufacturing facility and the
       testing facility marked and labelled), shown whole and settling from a slight zoom while the section is pinned; beside it, all
       four units, each opening on Google Maps. -->
  <section class="ab2" ref="secRef">
    <div class="ab2-in">
      <div class="ab2-stage" ref="stageRef">
        <img decoding="async" class="ab2-img" src="/media/site-map.webp" srcset="/media/site-map-480.webp 480w, /media/site-map.webp 1254w" sizes="(max-width: 800px) 100vw, 88vh" width="1254" height="1254" alt="Map of the Envisys sites in Peenya Industrial Estate, Bengaluru: the Express factory and the manufacturing facility on 2nd Cross Road, and the testing facility one street away" />
      </div>

      <div class="ab2-shade"></div>
      <div class="ab2-head rv">
        <span>The sites</span>
        <p>Built here. Tested one street away.</p>
      </div>
      <ul class="ab2-units">
        <li v-for="u in units" :key="u.code">
          <a :href="maps(u.addr)" target="_blank" rel="noopener" data-cursor="MAP"><em>{{ u.code }}</em><span>{{ u.what }}</span><i>Map ↗</i></a>
        </li>
      </ul>
      <p class="ab2-credit">Satellite imagery · Google</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import gsap from 'gsap'

const units: { code: string; what: string; addr: string }[] = [
  { code: 'SB-58', what: 'Manufacturing · Environmental testing · Head office', addr: 'SB-58, 2nd Cross, 1st Stage, Peenya Industrial Estate' },
  { code: 'SB-118', what: 'Environmental test lab · Testing services', addr: 'SB-118, 3rd Cross, 1st Stage, Peenya Industrial Estate' },
  { code: 'SB-37', what: 'Manufacturing · Mechanical testing', addr: 'SB-37, 1st Cross, Peenya Industrial Estate' },
  { code: 'C-426', what: 'Rentals & refurbishment', addr: 'C-426, 1st Cross, Peenya Industrial Estate' }
]
const maps = (a: string) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`Envisys Technologies ${a}, Bengaluru 560058`)

const secRef = ref<HTMLElement | null>(null)
const stageRef = ref<HTMLElement | null>(null)
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
let pc = 0
// the map settles from a slight zoom while the section is pinned
function tick() {
  const r = secRef.value!.getBoundingClientRect(), vh = window.innerHeight
  if (r.bottom < 0 || r.top > vh) return
  const p = clamp01(-r.top / (r.height - vh))
  pc += (p - pc) * 0.1
  const e = 1 - Math.pow(1 - clamp01(pc * 1.4), 3)
  stageRef.value!.style.setProperty('--s', (1.1 - 0.1 * e).toFixed(4))
}
onMounted(() => gsap.ticker.add(tick))
onUnmounted(() => gsap.ticker.remove(tick))
</script>

<style scoped>
.ab2 { position: relative; height: 200vh; background: #000; color: #fff; }
.ab2-in { position: sticky; top: 0; height: 100vh; overflow: hidden; background: #0a0a0c; }
.rv { opacity: 0; transform: translateY(24px); transition: opacity 1s ease var(--d, 0s), transform 1.2s var(--ease, cubic-bezier(0.2, 0.9, 0.2, 1)) var(--d, 0s); }
.rv.in { opacity: 1; transform: none; }

/* the map is square and its labels sit near its edges: shown whole (never cropped), on the left, at nearly the full height */
.ab2-stage { position: absolute; left: 5vw; top: 50%; height: 88vh; aspect-ratio: 1; transform: translateY(-50%) scale(var(--s, 1.1)); transform-origin: 50% 50%; will-change: transform; }
.ab2-img { width: 100%; height: 100%; display: block; border-radius: 6px; }
.ab2-shade { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(90deg, transparent 55%, rgba(0, 0, 0, 0.35) 100%); }

.ab2-head { position: absolute; right: 2vw; top: 13vh; width: min(460px, 36vw); display: flex; flex-direction: column; gap: 1.4vh; pointer-events: none; }
.ab2-head span { font-family: var(--font-body); font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase; opacity: 0.6; }
.ab2-head p { margin: 0; font-family: var(--font-display); font-size: clamp(22px, 2.2vw, 38px); line-height: 1.15; letter-spacing: -0.02em; }
.ab2-units { position: absolute; right: 2vw; bottom: 8vh; z-index: 3; width: min(460px, 36vw); margin: 0; padding: 0; list-style: none; }
.ab2-units li { border-top: 1px solid rgba(255, 255, 255, 0.25); }
.ab2-units a { display: grid; grid-template-columns: 4.6em 1fr auto; gap: 12px; align-items: baseline; padding: 10px 0; color: inherit; text-decoration: none; transition: padding 0.5s var(--ease, ease), color 0.3s ease; }
.ab2-units a:hover { padding-left: 8px; }
.ab2-units a:hover em { color: #ff8a5a; }
.ab2-units em { font-style: normal; font-family: var(--font-display); font-size: 14px; letter-spacing: -0.02em; white-space: nowrap; }
.ab2-units span { font-family: var(--font-body); font-size: 11px; letter-spacing: 0.04em; opacity: 0.7; }
.ab2-units i { font-style: normal; font-family: var(--font-body); font-size: 9px; letter-spacing: 0.12em; text-transform: uppercase; opacity: 0.55; }
.ab2-credit { position: absolute; right: 2vw; bottom: 3vh; margin: 0; font-family: var(--font-body); font-size: 9px; letter-spacing: 0.14em; text-transform: uppercase; opacity: 0.35; pointer-events: none; }

/* phones (and tall windows): the map across the full width, the heading above it, the units below */
@media (max-width: 800px), (max-aspect-ratio: 1/1) {
  .ab2-stage { left: 0; right: 0; top: 50%; width: 100vw; height: auto; }
  .ab2-head { left: 6vw; right: 6vw; width: auto; top: 11vh; }
  .ab2-units { left: 6vw; right: 6vw; width: auto; bottom: 6vh; }
  .ab2-units span { display: none; }
  .ab2-shade { background: linear-gradient(180deg, rgba(0, 0, 0, 0.6) 0, transparent 22%, transparent 72%, rgba(0, 0, 0, 0.75) 100%); }
}
</style>
