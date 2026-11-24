<template>
  <!-- Technical data from the company's own data sheets (src/data/<src>-specs.json, each made by tools/<src>_sheet(s).py):
       choose the first option (ET: ramp rate, EM: format, vibration: force range, ETFS: condenser) and, where there is a choice, the lowest
       temperature, then compare up to three models, each with its data sheet. -->
  <section :id="src === 'et' || src === 'em' ? 'technical' : 'official'" class="sc">
    <div class="sc-top rv"><span>{{ num }}</span><span>Technical data</span><span>{{ cfg.tag }}</span></div>
    <div v-if="data" class="sc-ctl">
      <div class="sc-seg" role="radiogroup" :aria-label="axis">
        <span>{{ axis }}</span>
        <button v-for="r in rates" :key="r" role="radio" :aria-checked="rate === r" :class="{ on: rate === r }" data-cursor="" @click="rate = r">{{ r + cfg.unit }}</button>
      </div>
      <div v-if="lows.length > 1" class="sc-seg" role="radiogroup" aria-label="Lowest temperature">
        <span>Lowest temperature</span>
        <button v-for="l in lows" :key="l" role="radio" :aria-checked="low === l" :class="{ on: low === l }" data-cursor="" @click="low = l">{{ l.replace('-', '−') }} °C</button>
      </div>
      <div v-if="cur?.hmodels.length" class="sc-seg" role="radiogroup" aria-label="Type">
        <span>Type</span>
        <button v-for="t in (['T', 'H'] as const)" :key="t" role="radio" :aria-checked="kind === t" :class="{ on: kind === t }" data-cursor="" @click="kind = t">{{ t === 'T' ? 'Temperature (T)' : 'Temperature + humidity (H)' }}</button>
      </div>
    </div>
    <div v-if="cur" class="sc-wrap">
      <table :style="{ '--n': cols.length }">
        <thead>
          <tr>
            <th class="sc-lab" scope="col"><span class="sr">Specification</span></th>
            <th v-for="(c, i) in cols" :key="i" scope="col">
              <label class="sc-pick"><span class="sr">Model {{ i + 1 }}</span>
                <select v-model.number="cols[i]" data-cursor=""><option v-for="(m, k) in cur.models" :key="m" :value="k">{{ short(m) }}</option></select>
              </label>
              <small v-if="code(c) !== short(code(c))" class="sc-code">{{ code(c) }}</small>
              <small class="sc-mean">{{ meaning(code(c)) }}</small>
            </th>
          </tr>
        </thead>
        <tbody v-for="[title, rows] in shown" :key="title">
          <tr v-if="all" class="sc-sec"><th :colspan="cols.length + 1" scope="rowgroup">{{ title }}</th></tr>
          <tr v-for="[label, vals] in rows" :key="label">
            <th scope="row">{{ label }}</th>
            <td v-for="(c, i) in cols" :key="i" :class="{ na: !vals[c] }">{{ vals[c] || 'On request' }}</td>
          </tr>
        </tbody>
        <tbody>
          <tr class="sc-more">
            <th scope="row"></th>
            <td :colspan="cols.length"><button data-cursor="" :aria-expanded="all" @click="all = !all">{{ all ? 'Show the key figures only' : `Show all ${total} specifications` }}</button></td>
          </tr>
          <tr class="sc-act">
            <th scope="row"></th>
            <td v-for="(c, i) in cols" :key="i"><button class="sc-dl" data-cursor="" @click="sheet(c)">Data sheet <svg viewBox="0 0 10 10"><path d="M5 1v7M2 5.5L5 8.5 8 5.5" fill="none" stroke="currentColor" stroke-width="1.2" /></svg></button></td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-if="cur" class="sc-note">{{ cur.notes.join(' ') }}</p>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { openDataSheet } from '../utils/dataSheet'
import { modelShots } from '../config/products'

type Sheet = { models: string[]; hmodels: string[]; sections: [string, [string, string[]][]][]; notes: string[] }
const props = defineProps<{ src: 'et' | 'em' | 'vib' | 'etfs' | 'etc'; series: string; brochure?: string; num: string }>()
const data = ref<Record<string, Record<string, Sheet>> | null>(null)
// each series loads only its own sheets
const SRC = {
  et: { file: () => import('../data/et-specs.json'), axis: 'Ramp rate', unit: ' °C/min', tag: 'Official data sheets · revision 1', source: 'the Envisys ET-series data sheet, revision 1', img: '/p/et/hero.webp' },
  em: { file: () => import('../data/em-specs.json'), axis: 'Format', unit: '', tag: 'Official data sheet', source: 'the Envisys EM-series model sheet', img: '/p/mini/hero.webp' },
  vib: { file: () => import('../data/vib-specs.json'), axis: 'Force range', unit: '', tag: 'Official technical specification', source: 'the Envisys electrodynamic vibration shaker technical specification', img: '/p/vibration-shakers/hero.webp' },
  etfs: { file: () => import('../data/etfs-specs.json'), axis: 'Condenser', unit: '', tag: 'Official technical offer · V1 revision 2', source: 'the Envisys ETFS V1 technical offer, revision 2', img: '/p/temperature-forcing/hero.webp' },
  etc: { file: () => import('../data/etc-specs.json'), axis: 'Capacity', unit: '', tag: 'Official installation sheets', source: 'the Envisys ETC installation-requirement sheets', img: '/p/chillers/hero.webp' },
}
const cfg = SRC[props.src]
const axis = cfg.axis
const rate = ref(''), low = ref(''), all = ref(false), kind = ref<'T' | 'H'>('H')
cfg.file().then((m) => { data.value = m.default as any; rate.value = rates.value[0] })
// ramp rates in number order; formats in the order the sheet gives them
const rates = computed(() => { const k = Object.keys(data.value ?? {}); return k.every((x) => !isNaN(+x)) ? k.sort((a, b) => +a - +b) : k })
const lows = computed(() => Object.keys(data.value?.[rate.value] ?? {}))
watch(lows, (l) => { if (!l.includes(low.value)) low.value = l[0] })
const cur = computed(() => data.value?.[rate.value]?.[low.value])
const n = matchMedia('(max-width: 640px)').matches ? 2 : 3   // phones compare two
const cols = ref<number[]>([])
watch(cur, (s) => { if (s) cols.value = s.models.slice(0, n).map((_, i) => i) }, { immediate: true })
const short = (code: string) => (/^E[TM]\d/.test(code) ? code.split('-')[0] : code) // ET150-40H -> ET150; shaker systems keep their full code
// the exact product: the T code, or the H code when the sheet lists one
const isH = computed(() => kind.value === 'H' && !!cur.value?.hmodels.length)
const code = (c: number) => (isH.value && cur.value?.hmodels[c]) || cur.value!.models[c]
// ET150-40H-5K -> "150 litres · down to −40 °C · temperature and humidity · 5 °C/min"; EM64-30T-D -> "... · bench top"
function meaning(c: string) {
  const v = c.match(/^EVS-(\d{3})-(\d{3})(-W)?/) // EVS-090-450-W-96K -> "90 kN sine force · 450 mm armature · water-cooled"
  if (v) return `${+v[1]} kN sine force · ${v[2]} mm armature · ${v[3] ? 'water' : 'air'}-cooled`
  const f = c.match(/^ETFS(\d+)$/)
  if (f) return `${f[1]} W cooling at 0 °C · +50 to −40 °C at the chip`
  const ch = c.match(/^ETC([\d.]+)$/) // ETC7.5 -> "7.5 TR cooling · 75 LPM of water"
  if (ch) return `${ch[1]} TR cooling · ${+ch[1] * 10} LPM of water`
  const m = c.match(/^E([TM])(\d+)-(\d+)([TH])(?:-(\d+)K)?(-D)?$/)
  if (!m) return ''
  const tail = m[1] === 'T' ? `${m[5] ?? 3} °C/min` : m[6] ? 'bench top' : 'floor model'
  return `${m[2]} litres · down to −${m[3]} °C · ${m[4] === 'H' ? 'temperature and humidity' : 'temperature only'} · ${tail}`
}
// humidity rows only belong to the H models
const HUM = /humidity|water/i
// key figures first; "show all" opens every section of the sheet
const KEY = /^(Working Volume|Temperature Range|Control accuracy|Temperature Uniformity|Temperature (Heating|Cooling) Rate|Live load|Relative Humidity Range|Interior|Exterior|Chamber weight|Total weight|Connected Load|Condenser|Max Noise|Armature|Sine force|Random force|Shock force|Acceleration|Velocity|Displacement|Useful frequency|Moving element|Internal load|Amplifier power|Shaker body|Shaker dimensions|Cooling power|Thermal head|External dimensions|Net weight|Temperature transition|Maximum power|Cooling capacity|Water flow|DM water tank|Max heat rejected)/i
const forKind = computed(() => (cur.value?.sections ?? []).map(([t, rows]) => [t, isH.value || !(props.src === 'et' || props.src === 'em') ? rows : rows.filter(([l]) => !HUM.test(t + ' ' + l))] as [string, [string, string[]][]]))
const shown = computed(() => forKind.value.map(([t, rows]) => [t, all.value ? rows : rows.filter(([l]) => KEY.test(l))] as [string, [string, string[]][]]).filter(([, r]) => r.length))
const total = computed(() => forKind.value.reduce((a, [, r]) => a + r.length, 0))
const sheet = (c: number) => {
  const s = forKind.value
  openDataSheet({ series: props.series, brochure: props.brochure, sheet: {
    code: code(c), model: short(code(c)), meaning: meaning(code(c)), image: location.origin + (modelShots[short(code(c))] ?? cfg.img), source: cfg.source,
    sections: s.map(([t, rows]) => [t, rows.map(([l, v]) => [l, v[c] || 'On request'] as [string, string])] as [string, [string, string][]]).filter(([, r]) => r.length),
    notes: cur.value!.notes
  } })
}
</script>

<style scoped>
.sc { padding: 12vh 2.2vw 6vh; color: #0d2340; }
.sc-top { position: relative; display: grid; grid-template-columns: 8.333vw 1fr auto; gap: 2vw; padding-top: 14px; font-family: var(--font-body); font-size: 13px; letter-spacing: 0.08em; opacity: 0.7; }
.sc-top::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 1px; background: currentColor; opacity: 0.35; }
.sc-ctl { display: flex; flex-wrap: wrap; gap: 14px 40px; margin-top: 4vh; }
.sc-seg { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.sc-seg span { margin-right: 6px; font-family: 'Geist', sans-serif; font-size: 14px; opacity: 0.65; }
.sc-seg button { padding: 9px 15px; border: 1px solid rgba(13, 35, 64, 0.25); border-radius: 40px; background: rgba(255, 255, 255, 0.5); color: #0d2340; font: 500 15px 'Geist', sans-serif; cursor: pointer; transition: background 0.25s ease, color 0.25s ease, border-color 0.25s ease; }
.sc-seg button.on { background: #0d2340; border-color: #0d2340; color: #fff; }
.sc-wrap { margin-top: 3vh; overflow-x: auto; border-radius: 22px; background: rgba(255, 255, 255, 0.6); }
table { width: 100%; min-width: 720px; table-layout: fixed; border-collapse: collapse; font-family: 'Geist', sans-serif; }
thead th { position: sticky; top: 0; padding: 16px 20px 12px; background: rgba(13, 35, 64, 0.06); text-align: left; vertical-align: top; }
.sc-lab { width: 30%; }
.sc-pick select { width: 100%; padding: 8px 34px 8px 0; border: 0; border-bottom: 1.5px solid #0d2340; background: transparent url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'><path d='M1 1l4 4 4-4' fill='none' stroke='%230d2340' stroke-width='1.3'/></svg>") no-repeat right 4px center / 11px; color: #0d2340; font: 600 17px 'Geist', sans-serif; appearance: none; cursor: pointer; }
.sc-code { display: block; margin-top: 10px; font: 600 13px 'Geist Mono', monospace; color: #c94e0b; }
.sc-mean { display: block; margin-top: 4px; font: 13px/1.4 'Geist', sans-serif; font-weight: 400; opacity: 0.65; }
tbody th { padding: 11px 20px; font-weight: 400; font-size: 15px; text-align: left; opacity: 0.72; vertical-align: top; }
tbody td { padding: 11px 20px; font-size: 15.5px; line-height: 1.45; vertical-align: top; }
tbody tr + tr th, tbody tr + tr td { border-top: 1px solid rgba(13, 35, 64, 0.1); }
.sc-sec th { padding-top: 22px; font-weight: 600; font-size: 13px; letter-spacing: 0.1em; text-transform: uppercase; opacity: 0.9; color: #c94e0b; }
td.na { opacity: 0.45; }
.sc-more button { padding: 0; border: 0; background: none; color: #c94e0b; font: 600 15px 'Geist', sans-serif; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
.sc-act td { padding-top: 18px; padding-bottom: 22px; }
.sc-dl { display: inline-flex; align-items: center; gap: 10px; padding: 12px 20px; border: 0; border-radius: 40px; background: #0d2340; color: #fff; font: 13px 'Geist Mono', monospace; letter-spacing: 0.06em; cursor: pointer; }
.sc-dl:hover { background: #ff6a1a; }
.sc-dl svg { width: 10px; height: 10px; }
.sc-note { margin: 2.4vh 0 0; max-width: 70em; font: 13px/1.6 'Geist', sans-serif; opacity: 0.6; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
@media (max-width: 640px) {
  .sc { padding: 9vh 4vw 4vh; } .sc-top { grid-template-columns: 14vw 1fr; } .sc-top span:nth-child(3) { display: none; }
  table { min-width: 0; }
  tr { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); }
  thead th.sc-lab, .sc-act th, .sc-more th { display: none; }
  tbody th { grid-column: 1 / -1; padding: 14px 16px 0; font-size: 14px; }
  .sc-sec th { padding-top: 24px; }
  thead th, tbody td { padding: 6px 16px 14px; font-size: 16px; }
  thead th { padding-top: 16px; }
  tbody tr + tr td { border-top: 0; }
  .sc-more td { grid-column: 1 / -1; }
  .sc-dl { padding: 11px 14px; }
}
</style>
