<template>
  <!-- Heating and cooling as recorded on a delivered chamber (its qualification report): empty runs solid, loaded runs dashed.
       Tabs switch cooling / heating; the lines draw in once the section is on screen. `flip` puts the graph on the left. -->
  <section ref="root" class="vz" :class="{ flip, go }">
    <div class="vz-txt">
      <span class="vz-eye"><i></i>Measured performance</span>
      <h3>{{ m.title }}</h3>
      <p v-for="(t, i) in m.explain" :key="i" :style="{ '--d': 0.15 + i * 0.1 + 's' }" v-html="t"></p>
      <small>{{ m.note }}</small>
    </div>
    <figure class="vz-fig">
      <div class="mc-tabs" role="tablist" aria-label="Run">
        <button v-for="(t, i) in m.tabs" :key="t.name" role="tab" :aria-selected="tab === i" :class="{ on: tab === i }" data-cursor="" @click="tab = i">{{ t.name }}</button>
      </div>
      <svg :key="tab" :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="runs.map((r) => `${r.label}: ${r.pts.map((p) => `${p[1]} °C at ${p[0]} ${m.xu ?? 'min'}`).join(', ')}`).join('; ')">
        <g class="mc-grid">
          <line v-for="t in xt" :key="'x' + t" :x1="X(t)" :x2="X(t)" :y1="T" :y2="H - B" />
          <line v-for="t in yt" :key="'y' + t" :x1="L" :x2="W - R" :y1="Y(t)" :y2="Y(t)" />
        </g>
        <g v-for="(r, i) in runs" :key="r.label" class="mc-run" :class="{ loaded: r.loaded }" :style="{ '--i': i }">
          <path :d="r.pts.map((p, k) => `${k ? 'L' : 'M'}${X(p[0])},${Y(p[1])}`).join(' ')" pathLength="1" />
          <circle v-for="p in r.pts" :key="p.join()" :cx="X(p[0])" :cy="Y(p[1])" r="5" />
          <text v-if="!(i && last(r).join() === last(runs[0]).join())" :x="X(last(r)[0]) + (last(r)[0] > xMax * 0.8 ? -10 : 10)" :y="Y(last(r)[1]) + (i ? 26 : -14)" :text-anchor="last(r)[0] > xMax * 0.8 ? 'end' : 'start'">{{ last(r)[1] }} °C {{ m.xu ? `at ${last(r)[0]} ${m.xu}` : `in ${last(r)[0]} min` }}</text>
        </g>
        <g class="mc-ax">
          <text v-for="t in xt" :key="'xl' + t" :x="X(t)" :y="H - B + 32" text-anchor="middle">{{ t }}</text>
          <text v-for="t in yt" :key="'yl' + t" :x="L - 14" :y="Y(t) + 6" text-anchor="end">{{ t }}</text>
          <text class="mc-u" :x="W - R" :y="H - 8" text-anchor="end">{{ m.x ?? 'Time, minutes' }}</text>
          <text class="mc-u" :x="L" :y="T - 16">Temperature, °C</text>
        </g>
      </svg>
      <ul class="mc-key">
        <li v-for="r in runs" :key="'k' + r.label" :class="{ loaded: r.loaded }"><i></i>{{ r.label }}</li>
      </ul>
    </figure>
  </section>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Measured } from '../config/details'
import { useInView } from '../utils/inView'

const props = defineProps<{ m: Measured; flip?: boolean }>()
const { root, go } = useInView()
const tab = ref(0)
const W = 1000, H = 600, L = 90, R = 30, T = 50, B = 90
const runs = computed(() => props.m.tabs[tab.value].runs)
const all = computed(() => runs.value.flatMap((r) => r.pts))
const stepOf = (m: number) => (m > 600 ? 200 : m > 240 ? 60 : m > 60 ? 15 : 5) // minutes step by 5, 15 or 60 (runs over 4 h); a load axis in watts by 200
const xMax = computed(() => { const m = Math.max(...all.value.map((p) => p[0])), st = stepOf(m); return Math.ceil(m / st) * st + st })
const yMin = computed(() => Math.floor(Math.min(...all.value.map((p) => p[1])) / 20) * 20 - 20)
const yMax = computed(() => Math.ceil(Math.max(...all.value.map((p) => p[1])) / 20) * 20 + 20)
const xt = computed(() => { const st = stepOf(xMax.value); return Array.from({ length: Math.floor(xMax.value / st) + 1 }, (_, i) => i * st) })
const yt = computed(() => { const step = yMax.value - yMin.value > 160 ? 40 : 20; const out = []; for (let v = Math.ceil(yMin.value / step) * step; v <= yMax.value; v += step) out.push(v); return out })
const X = (v: number) => L + (v / xMax.value) * (W - L - R)
const Y = (v: number) => H - B - ((v - yMin.value) / (yMax.value - yMin.value)) * (H - T - B)
const last = (r: { pts: [number, number][] }) => r.pts[r.pts.length - 1]
</script>

<style scoped>
@import '../assets/viz.css';
.mc-tabs { display: flex; gap: 8px; margin-bottom: 2vh; }
.mc-tabs button { padding: 8px 16px; border: 1px solid rgba(13, 35, 64, 0.25); border-radius: 40px; background: transparent; color: #0d2340; font: 500 15px 'Geist', sans-serif; cursor: pointer; }
.mc-tabs button.on { background: #0d2340; border-color: #0d2340; color: #fff; }
.mc-grid line { stroke: rgba(13, 35, 64, 0.1); }
.mc-ax text { font-family: 'Geist Mono', monospace; font-size: 17px; fill: rgba(13, 35, 64, 0.72); }
.mc-ax .mc-u { font-size: 15px; letter-spacing: 0.08em; text-transform: uppercase; fill: rgba(13, 35, 64, 0.55); }
.mc-run path { fill: none; stroke: #ff6a1a; stroke-width: 4; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset 1.6s cubic-bezier(0.3, 0.7, 0.2, 1) calc(0.2s + var(--i) * 0.3s); }
.mc-run.loaded path { stroke: #2f74b5; stroke-width: 3; stroke-dasharray: 0.012 0.008; stroke-dashoffset: 0; opacity: 0; transition: opacity 0.8s ease 0.9s; } /* dashed: fades in after the solid line has drawn */
.mc-run circle { fill: #ff6a1a; transform-box: fill-box; transform-origin: center; transform: scale(0); transition: transform 0.4s ease calc(1.2s + var(--i) * 0.3s); }
.mc-run.loaded circle { fill: #2f74b5; }
.mc-run text { font: 600 17px 'Geist', sans-serif; fill: #c94e0b; opacity: 0; transition: opacity 0.5s ease calc(1.4s + var(--i) * 0.3s); }
.mc-run.loaded text { fill: #2f74b5; }
.go .mc-run path { stroke-dashoffset: 0; }
.go .mc-run.loaded path { opacity: 1; }
.go .mc-run circle { transform: none; }
.go .mc-run text { opacity: 1; }
.mc-key { display: flex; flex-wrap: wrap; gap: 10px 24px; margin: 2vh 0 0; padding: 0; list-style: none; font-family: 'Geist', sans-serif; font-size: 15px; }
.mc-key i { display: inline-block; width: 24px; height: 4px; margin-right: 8px; border-radius: 2px; vertical-align: 3px; background: #ff6a1a; }
.mc-key .loaded i { background: repeating-linear-gradient(90deg, #2f74b5 0 6px, transparent 6px 10px); }
@media (max-width: 800px) { .mc-ax text { font-size: 24px; } .mc-run text { font-size: 22px; } }
</style>
