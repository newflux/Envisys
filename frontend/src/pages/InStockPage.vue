<template>
  <!-- /in-stock: the live stock chart, read on every visit from the company's Google Sheet (utils/stock.ts) -->
  <PageShell title="In stock" blue v-slot="{ contact }">
    <section class="is">
      <span class="is-l rv"><i class="is-dot"></i>Live stock</span>
      <h1 class="is-h">Standard chambers, ready to ship.</h1>
      <p class="is-p rv" style="--d: 0.12s">What we have built and when it can leave Bengaluru, straight from our stock sheet. Ask for an offer on any model and an engineer confirms it the same day.</p>
    </section>

    <section class="is-board">
      <div class="is-tools">
        <div class="is-chips" role="group" aria-label="Type">
          <button v-for="t in types" :key="t" :class="{ on: type === t }" :aria-pressed="type === t" data-cursor="" @click="type = t">{{ t }}</button>
        </div>
        <span class="is-src" aria-live="polite">{{ state === 'ok' ? `Updated live · ${rows.length} models · ${inStock} in stock now` : state === 'load' ? 'Reading the stock sheet…' : '' }}</span>
      </div>

      <div v-if="state === 'err'" class="is-err">
        <b>The live stock list could not be loaded just now.</b>
        <span>Ask us what is ready today and we will tell you straight away.</span>
        <button class="ps-pill" data-cursor="" @click="contact('What standard chambers do you have in stock now?')"><span>Ask what is in stock</span></button>
      </div>

      <div v-else class="is-tab" role="table" aria-label="Standard chambers and when they can ship">
        <div class="is-tr is-th" role="row">
          <span role="columnheader">Model</span><span role="columnheader">Type</span><span role="columnheader">Volume</span><span role="columnheader">Temperature</span>
          <span role="columnheader">Humidity</span><span role="columnheader">Ramp</span><span role="columnheader">Availability</span><span role="columnheader"><span class="sr">Offer</span></span>
        </div>
        <template v-if="state === 'load'"><div v-for="k in 6" :key="k" class="is-tr is-skel" role="row" aria-hidden="true"><span v-for="c in 8" :key="c"><i></i></span></div></template>
        <div v-for="r in shown" :key="r.model" class="is-tr" role="row">
          <span role="cell" class="is-m"><a v-if="r.slug" :href="`${productPath(r.slug)}`" data-cursor="">{{ r.model }}</a><template v-else>{{ r.model }}</template></span>
          <span role="cell" data-k="Type">{{ r.product }}</span>
          <span role="cell" data-k="Volume">{{ r.volume ? `${r.volume} L` : '—' }}</span>
          <span role="cell" data-k="Temperature">{{ r.temp ? `${r.temp} °C` : '—' }}</span>
          <span role="cell" data-k="Humidity">{{ r.humidity ? 'Yes' : '—' }}</span>
          <span role="cell" data-k="Ramp">{{ r.ramp ? `${r.ramp} °C/min` : '—' }}</span>
          <span role="cell" data-k="Availability" class="is-st" :class="r.qty > 0 ? 'ok' : 'mto'">
            <b><i></i>{{ r.qty > 0 ? `In stock${r.qty > 1 ? ` · ${r.qty}` : ''}` : 'Built to order' }}</b>
            <small v-if="r.days != null">Ready to dispatch in {{ r.days }} days</small>
          </span>
          <span role="cell"><button class="is-ask" data-cursor="" @click="contact(`Please send an offer for the ${r.model} (${r.product}${r.volume ? `, ${r.volume} L` : ''}).`)">Request offer</button></span>
        </div>
        <p v-if="state === 'ok' && !shown.length" class="is-none">Nothing of this type in the list right now. Ask us, it may be on the line.</p>
      </div>
    </section>
  </PageShell>
</template>

<script setup lang="ts">
import { productPath } from '../config/urls'
import { ref, computed, onMounted } from 'vue'
import PageShell from '../components/PageShell.vue'
import { loadStock, type StockRow } from '../utils/stock'

const rows = ref<StockRow[]>([])
const state = ref<'load' | 'ok' | 'err'>('load')
const type = ref('All')
// in-stock units first, then the soonest to dispatch
const sorted = computed(() => [...rows.value].sort((a, b) => Number(b.qty > 0) - Number(a.qty > 0) || (a.days ?? 999) - (b.days ?? 999)))
const types = computed(() => ['All', ...new Set(rows.value.map((r) => r.product))])
const shown = computed(() => sorted.value.filter((r) => type.value === 'All' || r.product === type.value))
const inStock = computed(() => rows.value.filter((r) => r.qty > 0).length)
onMounted(() => loadStock().then((r) => { rows.value = r; state.value = 'ok' }, () => { state.value = 'err' }))
</script>

<style scoped>
.is { display: flex; flex-direction: column; align-items: flex-start; gap: 3vh; padding: 22vh 5vw 6vh; color: #0d2340; }
.is-l { display: inline-flex; align-items: center; gap: 10px; font-family: var(--font-body); font-size: 13px; letter-spacing: 0.14em; text-transform: uppercase; opacity: 0.8; }
.is-dot { position: relative; width: 8px; height: 8px; border-radius: 50%; background: #ff6a1a; }
.is-dot::after { content: ''; position: absolute; inset: -3px; border-radius: 50%; border: 1px solid #ff6a1a; animation: is-live 1.8s ease-out infinite; }
@keyframes is-live { from { transform: scale(0.6); opacity: 1 } to { transform: scale(1.8); opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .is-dot::after { animation: none; } }
.is-h { margin: 0; max-width: 14em; font-weight: 400; font-family: var(--font-display); font-size: clamp(34px, 5vw, 92px); line-height: 1.02; letter-spacing: -0.02em; }
.is-p { margin: 0; max-width: 36em; font-family: 'Geist', sans-serif; font-size: 18px; line-height: 1.55; opacity: 0.85; }

.is-board { padding: 2vh 5vw 16vh; color: #0d2340; min-height: 70vh; }
.is-tools { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px; margin-bottom: 3vh; }
.is-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.is-chips button { margin: 0; padding: 11px 18px; border-radius: 40px; border: 1px solid rgba(13, 35, 64, 0.25); background: transparent; color: inherit; font: 15px 'Geist', sans-serif; cursor: pointer; transition: background 0.3s ease, color 0.3s ease; }
.is-chips button.on { background: #0d2340; border-color: #0d2340; color: #fff; }
.is-src { font-family: var(--font-body); font-size: 12px; letter-spacing: 0.08em; opacity: 0.7; }

.is-tab { border-top: 1px solid #0d2340; }
.is-tr { display: grid; grid-template-columns: 1.3fr 1.3fr 0.7fr 1fr 0.7fr 0.8fr 1.4fr auto; align-items: center; gap: 16px; padding: 2.2vh 0; border-bottom: 1px solid rgba(13, 35, 64, 0.14); font-family: 'Geist', sans-serif; font-size: 16px; }
.is-th { padding: 1.6vh 0; font-family: var(--font-body); font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; opacity: 0.65; }
.is-m { font-family: var(--font-display); font-size: 19px; }
.is-m a { color: inherit; text-decoration: none; border-bottom: 1px solid rgba(13, 35, 64, 0.3); }
.is-m a:hover { color: #ff6a1a; border-color: #ff6a1a; }
.is-st b { display: inline-flex; align-items: center; gap: 8px; font-weight: 400; }
.is-st b i { width: 8px; height: 8px; border-radius: 50%; background: #9aa6b5; }
.is-st.ok b i { background: #1f9d55; }
.is-st small { display: block; margin-top: 4px; font-size: 13.5px; opacity: 0.7; }
.is-ask { box-sizing: border-box; margin: 0; padding: 10px 18px; border-radius: 40px; border: 1px solid #0d2340; background: #0d2340; color: #fff; font: 14px 'Geist', sans-serif; cursor: pointer; white-space: nowrap; transition: background 0.3s ease; }
.is-ask:hover { background: #ff6a1a; border-color: #ff6a1a; }
.is-skel i { display: block; height: 14px; border-radius: 6px; background: linear-gradient(90deg, rgba(13, 35, 64, 0.06), rgba(13, 35, 64, 0.12), rgba(13, 35, 64, 0.06)); background-size: 200% 100%; animation: is-shine 1.4s linear infinite; }
@keyframes is-shine { to { background-position: -200% 0 } }
.is-none, .is-err { padding: 4vh 0; font-family: 'Geist', sans-serif; font-size: 17px; }
.is-err { display: flex; flex-direction: column; align-items: flex-start; gap: 1.6vh; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }

/* phones and small tablets: one card per model, labels beside the values */
@media (max-width: 900px) {
  .is-th { display: none; }
  .is-tr { grid-template-columns: 1fr 1fr; gap: 10px 16px; padding: 22px 0; }
  .is-m { grid-column: 1 / -1; font-size: 22px; }
  .is-tr > span[data-k]::before { content: attr(data-k); display: block; margin-bottom: 2px; font-family: var(--font-body); font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; opacity: 0.55; }
  .is-st { grid-column: 1 / -1; }
  .is-tr > span:last-child { grid-column: 1 / -1; }
  .is-ask { width: 100%; padding: 14px; font-size: 16px; }
  .is-skel { display: none; }
}
</style>
