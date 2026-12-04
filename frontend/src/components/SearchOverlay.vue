<template>
  <!-- Site search: a sheet that drops from the top. Searches every product series, model code and spec offline, so a chamber that is
       not on the main products page (a salt spray cabinet, an IPX9K rig) still takes you straight to its page. -->
  <Teleport to="body">
    <div class="so" :class="{ open }" :aria-hidden="!open" @keydown.esc="$emit('close')">
      <div class="so-scrim" @click="$emit('close')"></div>
      <div class="so-sheet" role="dialog" aria-label="Search products">
        <div class="so-in">
          <button class="so-x" aria-label="Close search" @click="$emit('close')"><svg viewBox="0 0 12 12"><path d="M1 1l10 10M11 1L1 11" stroke="currentColor" stroke-width="1.2" fill="none" /></svg></button>

          <h2 class="so-h">Find your chamber</h2>
          <label class="so-field">
            <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="1.4" /><path d="M13 13l5 5" stroke="currentColor" stroke-width="1.4" /></svg>
            <input ref="inp" v-model="q" type="text" placeholder="Ask anything, or type a model or standard: damp heat, ET950, IEC 60529" autocomplete="off" spellcheck="false" @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.enter.prevent="enter" />
            <kbd>Esc</kbd>
          </label>

          <!-- a question (three words or more, or a question mark): Envisys AI answers above the product matches, with links into this
               site and a way to carry on the conversation at envisys.ai (the key stays on the server: api/ask.js) -->
          <section v-if="ai.state !== 'off'" class="so-ai" aria-live="polite">
            <header>
              <span class="so-ai-badge"><i></i>Envisys AI</span>
              <a class="so-ai-go" :href="`https://envisys.ai/?q=${encodeURIComponent(ai.q)}`" target="_blank" rel="noopener" data-cursor="">Continue with AI <span>↗</span></a>
            </header>
            <div v-if="ai.state === 'loading'" class="so-ai-sk" aria-label="Thinking"><span></span><span></span><span></span></div>
            <template v-else>
              <p class="so-ai-sum" :class="{ out: !ai.inScope }">{{ typed }}</p>
              <div v-if="ai.links.length" class="so-ai-links"><a v-for="l in ai.links" :key="l.url" :href="l.url" data-cursor="">{{ l.title }}</a></div>
            </template>
          </section>

          <!-- with nothing typed: a guided pick (what you test, and to which standard) -->
          <div v-if="!q.trim()" class="so-find">
            <span class="so-lab">Or pick what you test</span>
            <div class="so-chips">
              <button v-for="t in tests" :key="t.t" :class="{ on: test === t.t }" :aria-pressed="test === t.t" data-cursor="" @click="test = test === t.t ? '' : t.t">{{ t.t }}</button>
            </div>
            <label class="so-std"><span class="so-lab">To a standard</span>
              <select v-model="std" data-cursor=""><option value="">Any standard</option><option v-for="f in stdFamilies" :key="f" :value="f">{{ f }}</option></select>
            </label>
            <div v-if="!test && !std" class="so-try">
              <span>Or try a search</span>
              <button v-for="s in suggestions" :key="s" data-cursor="" @click="q = s">{{ s }}</button>
            </div>
          </div>

          <ul v-if="q.trim() || test || std" class="so-res">
            <li v-for="(h, i) in hits" :key="h.product.slug" :class="{ on: sel === i }" @mouseenter="sel = i" @click="go(i)" data-cursor="">
              <div class="so-th"><img :src="img(h.product, 'hero')" alt="" /></div>
              <div class="so-tx">
                <b>{{ h.product.name }}</b>
                <small>{{ h.product.group }} · {{ h.product.tier === 'main' ? 'Main range' : 'Catalogue' }}</small>
                <span v-if="h.models.length"><i v-for="m in h.models" :key="m">{{ m }}</i></span>
                <em v-else>{{ h.product.tagline }}</em>
              </div>
              <svg class="so-ar" viewBox="0 0 10 10"><path d="M1 9L9 1M3 1h6v6" fill="none" stroke="currentColor" stroke-width="1.2" /></svg>
            </li>
            <li v-if="!hits.length" class="so-none">{{ q.trim() ? `Nothing matches “${q}”. Try a chamber type, like salt spray or thermal shock, or a model code like ET950.` : 'No standard chamber for that pair yet. We build to order: tell us the test.' }}</li>
          </ul>

          <a class="so-all" href="/products" data-cursor="">Browse all products <span>→</span></a>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { productPath } from '../config/urls'
import { ref, computed, watch, nextTick } from 'vue'
import { searchProducts, suggestions, img, products, stdFamilies, stdFamily } from '../config/products'

const props = defineProps<{ open: boolean }>()
defineEmits<{ (e: 'close'): void }>()

const q = ref('')
const sel = ref(0)
const inp = ref<HTMLInputElement | null>(null)
// the guided pick: what is tested, mapped to the series built for it
const tests = [
  { t: 'Temperature and humidity', s: ['et', 'mini', 'walk-in', 'solar-pv'] },
  { t: 'Fast hot-to-cold', s: ['ets'] },
  { t: 'Altitude', s: ['eta', 'vacuum'] },
  { t: 'Water and dust', s: ['rain', 'dust'] },
  { t: 'Corrosion', s: ['salt-spray'] },
  { t: 'Vibration and drops', s: ['vibration-chambers', 'vibration-shakers', 'drop-test'] },
  { t: 'Batteries and EVs', s: ['battery', 'e-motor'] },
  { t: 'Sunlight and UV', s: ['solar-radiation', 'uv', 'xenon'] }
]
const test = ref('')
const std = ref('')
const picked = computed(() => products.filter((p) => (!test.value || tests.find((t) => t.t === test.value)!.s.includes(p.slug)) && (!std.value || p.standards?.some((s) => stdFamily(s) === std.value))))
const hits = computed(() => (q.value.trim() ? searchProducts(q.value) : test.value || std.value ? picked.value.map((product) => ({ product, score: 0, models: [] as string[] })) : []).slice(0, 7))
watch([q, test, std], () => { sel.value = 0 })

// Envisys AI: asked when the visitor pauses on something that reads as a question; answers are kept for the visit
type Answer = { summary: string; links: { title: string; url: string }[]; in_scope: boolean }
const ai = ref<{ state: 'off' | 'loading' | 'done'; q: string; summary: string; links: Answer['links']; inScope: boolean }>({ state: 'off', q: '', summary: '', links: [], inScope: true })
const typed = ref('')
const asked = new Map<string, Answer>()
const isQuestion = (s: string) => s.includes('?') || s.split(/\s+/).filter(Boolean).length >= 3
let timer = 0, seq = 0
async function ask(question: string) {
  const id = ++seq
  ai.value = { state: 'loading', q: question, summary: '', links: [], inScope: true }
  try {
    const d: Answer = asked.get(question) ?? await fetch('/api/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question }) }).then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    if (!asked.has(question)) (window as any).gtag?.('event', 'ai_question', { search_term: question.slice(0, 100) })
    asked.set(question, d)
    if (id !== seq) return
    ai.value = { state: 'done', q: question, summary: d.summary, links: d.links ?? [], inScope: d.in_scope !== false }
    reveal(d.summary)
  } catch { if (id === seq) ai.value.state = 'off' } // not configured (local dev) or unavailable: the product search alone, no error box
}
// the answer types itself out (about 25 ms a word); reduced motion shows it at once
function reveal(text: string) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { typed.value = text; return }
  const words = text.split(' '), id = seq
  let n = 0
  const step = () => { if (id !== seq) return; typed.value = words.slice(0, ++n).join(' '); if (n < words.length) setTimeout(step, 25) }
  step()
}
watch(q, (v) => {
  clearTimeout(timer)
  const s = v.trim()
  if (!isQuestion(s)) { seq++; ai.value.state = 'off'; return }
  timer = window.setTimeout(() => ask(s), 700)
})
// Enter: open the highlighted product; a question nobody has asked yet is asked straight away instead
function enter() {
  const s = q.value.trim()
  if (hits.value.length && !(isQuestion(s) && ai.value.state === 'off')) return go(sel.value)
  if (isQuestion(s)) { clearTimeout(timer); ask(s) }
}
watch(() => props.open, async (v) => {
  const l = (window as any).lenisInstance
  if (v) { l?.stop(); await nextTick(); setTimeout(() => inp.value?.focus(), 250) } else { l?.start(); q.value = ''; test.value = ''; std.value = ''; seq++; ai.value.state = 'off' }
})
const move = (d: number) => { if (hits.value.length) sel.value = (sel.value + d + hits.value.length) % hits.value.length }
function go(i: number) {
  const h = hits.value[i]
  if (!h) return
  location.href = `${productPath(h.product.slug)}${h.models[0] ? `?m=${encodeURIComponent(h.models[0])}` : ''}`
}
</script>

<style scoped>
.so { position: fixed; inset: 0; z-index: 3000; pointer-events: none; }
.so.open { pointer-events: auto; }
.so-scrim { position: absolute; inset: 0; background: rgba(0, 0, 0, 0.55); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); opacity: 0; transition: opacity 0.5s ease; }
.so.open .so-scrim { opacity: 1; }
.so-sheet { position: absolute; left: 0; right: 0; top: 0; max-height: 92vh; overflow: auto; background: #0a0a0c; color: #f4f4f2; border-bottom: 1px solid rgba(255, 255, 255, 0.1); transform: translateY(-102%); transition: transform 0.7s cubic-bezier(0.2, 0.9, 0.2, 1); }
.so.open .so-sheet { transform: none; }
.so-in { position: relative; width: min(980px, 90vw); margin: 0 auto; padding: 11vh 0 6vh; }
.so-x { position: absolute; right: 0; top: 4vh; width: 40px; height: 40px; display: grid; place-items: center; border: 0; border-radius: 50%; background: rgba(255, 255, 255, 0.08); color: inherit; cursor: pointer; transition: background 0.3s ease, transform 0.5s ease; }
.so-x:hover { background: rgba(255, 255, 255, 0.18); transform: rotate(90deg); }
.so-x svg { width: 11px; height: 11px; }
.so-h { margin: 0 0 4vh; text-align: center; font-family: var(--font-display); font-weight: 400; font-size: clamp(26px, 3vw, 52px); letter-spacing: -0.02em; line-height: 1.05; }
.so-field { display: flex; align-items: center; gap: 16px; padding: 0 22px; height: 68px; border-radius: 14px; background: #101013; border: 1px solid rgba(255, 138, 74, 0.55); box-shadow: 0 0 0 4px rgba(255, 106, 26, 0.08), 0 20px 50px rgba(0, 0, 0, 0.45); transition: box-shadow 0.4s ease, border-color 0.4s ease; }
.so-field:focus-within { border-color: #ff8a4a; box-shadow: 0 0 0 5px rgba(255, 106, 26, 0.16), 0 20px 50px rgba(0, 0, 0, 0.45); }
.so-field svg { width: 20px; height: 20px; flex: none; opacity: 0.75; }
.so-field input { flex: 1; min-width: 0; height: 100%; border: 0; outline: 0; background: transparent; color: inherit; font-family: var(--font-body); font-size: clamp(14px, 1.2vw, 18px); }
.so-field input::placeholder { color: rgba(244, 244, 242, 0.38); }
.so-field kbd { font-family: var(--font-body); font-size: 10px; letter-spacing: 0.1em; padding: 5px 8px; border-radius: 5px; border: 1px solid rgba(255, 255, 255, 0.2); opacity: 0.55; }

/* Envisys AI: a panel a step lighter than the sheet, an orange thread down its left edge */
.so-ai { position: relative; margin-top: 3vh; padding: 22px 26px 22px 30px; border-radius: 14px; background: linear-gradient(180deg, #16161b, #111114); border: 1px solid rgba(255, 255, 255, 0.08); overflow: hidden; }
.so-ai::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: linear-gradient(180deg, #ff6a1a, rgba(255, 106, 26, 0.15)); }
.so-ai header { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 14px; }
.so-ai-badge { display: inline-flex; align-items: center; gap: 9px; font-family: var(--font-body); font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: #ffb48a; }
.so-ai-badge i { width: 7px; height: 7px; border-radius: 50%; background: #ff6a1a; box-shadow: 0 0 12px #ff6a1a; animation: so-pulse 1.6s ease-in-out infinite; }
@keyframes so-pulse { 50% { opacity: 0.35; } }
.so-ai-go { margin: 0; padding: 9px 16px; border-radius: 40px; background: #f4f4f2; color: #0a0a0c; text-decoration: none; font: 500 14px 'Geist', sans-serif; white-space: nowrap; transition: background 0.3s ease; }
.so-ai-go:hover { background: #ff8a4a; }
.so-ai-go span { display: inline-block; margin-left: 4px; }
.so-ai-sum { margin: 0; font-family: 'Geist', sans-serif; font-size: clamp(16px, 1.3vw, 19px); line-height: 1.55; color: #f4f4f2; }
.so-ai-sum.out { color: rgba(244, 244, 242, 0.6); }
.so-ai-links { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.so-ai-links a { padding: 8px 14px; border-radius: 40px; border: 1px solid rgba(255, 255, 255, 0.18); color: inherit; text-decoration: none; font: 14px 'Geist', sans-serif; transition: border-color 0.3s ease, background 0.3s ease; }
.so-ai-links a:hover { border-color: #ff8a4a; background: rgba(255, 106, 26, 0.1); }
.so-ai-sk { display: flex; flex-direction: column; gap: 10px; }
.so-ai-sk span { height: 14px; border-radius: 7px; background: linear-gradient(90deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0.06)); background-size: 200% 100%; animation: so-sk 1.2s linear infinite; }
.so-ai-sk span:nth-child(2) { width: 88%; } .so-ai-sk span:nth-child(3) { width: 56%; }
@keyframes so-sk { to { background-position: -200% 0; } }
@media (prefers-reduced-motion: reduce) { .so-ai-badge i, .so-ai-sk span { animation: none; } }
@media (max-width: 700px) { .so-ai { padding: 18px 18px 18px 22px; } .so-ai header { flex-wrap: wrap; } }

.so-find { display: flex; flex-direction: column; align-items: center; gap: 14px; margin-top: 4vh; }
.so-lab { font-family: var(--font-body); font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase; opacity: 0.5; }
.so-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px 10px; max-width: 900px; margin: 0 auto; }
/* the template's global reset gives every button a -0.4rem margin, which ate the gap between the chips */
.so-chips button, .so-try button { margin: 0; }
.so-chips button { padding: 11px 18px; border-radius: 40px; border: 1px solid rgba(255, 255, 255, 0.22); background: transparent; color: inherit; font: 15px 'Geist', sans-serif; cursor: pointer; transition: background 0.3s ease, color 0.3s ease, border-color 0.3s ease; }
.so-chips button:hover { border-color: rgba(255, 255, 255, 0.6); }
.so-chips button.on { background: #ff6a1a; border-color: #ff6a1a; color: #0a0a0c; }
.so-std { display: flex; align-items: center; gap: 14px; margin-top: 4px; }
.so-std select { padding: 9px 14px; border-radius: 40px; border: 1px solid rgba(255, 255, 255, 0.22); background: #101013; color: inherit; font: 15px 'Geist', sans-serif; }
.so-try { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px; margin-top: 2vh; }
.so-try span { width: 100%; text-align: center; margin-bottom: 4px; font-family: var(--font-body); font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase; opacity: 0.5; }
.so-try button { padding: 10px 16px; border-radius: 40px; border: 1px solid rgba(255, 255, 255, 0.2); background: transparent; color: inherit; font-family: var(--font-body); font-size: 11px; letter-spacing: 0.08em; cursor: pointer; transition: background 0.3s ease, color 0.3s ease, border-color 0.3s ease; }
.so-try button:hover { background: #f4f4f2; color: #0a0a0c; border-color: #f4f4f2; }

.so-res { list-style: none; margin: 3vh 0 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.so-res li { display: flex; align-items: center; gap: 18px; padding: 10px 18px 10px 10px; border-radius: 12px; border: 1px solid rgba(255, 255, 255, 0.06); background: rgba(255, 255, 255, 0.03); cursor: pointer; transition: background 0.3s ease, border-color 0.3s ease, transform 0.4s cubic-bezier(0.2, 0.9, 0.2, 1); }
.so-res li.on { background: rgba(255, 255, 255, 0.09); border-color: rgba(255, 138, 74, 0.5); transform: translateX(4px); }
.so-th { width: 74px; height: 74px; flex: none; border-radius: 8px; background: linear-gradient(180deg, #d9d9d6, #f1f1ef); display: grid; place-items: center; overflow: hidden; }
.so-th img { max-width: 86%; max-height: 86%; object-fit: contain; }
.so-tx { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.so-tx b { font-weight: 400; font-family: var(--font-display); font-size: clamp(16px, 1.4vw, 22px); letter-spacing: -0.02em; }
.so-tx small { font-family: var(--font-body); font-size: 9px; letter-spacing: 0.14em; text-transform: uppercase; opacity: 0.5; }
.so-tx span { display: flex; flex-wrap: wrap; gap: 6px; }
.so-tx span i { font-style: normal; font-family: var(--font-body); font-size: 10px; letter-spacing: 0.08em; padding: 3px 8px; border-radius: 4px; background: rgba(255, 138, 74, 0.16); color: #ffb48a; }
.so-tx em { font-style: normal; font-family: var(--font-body); font-size: 12px; opacity: 0.6; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.so-ar { width: 12px; height: 12px; flex: none; opacity: 0.4; transition: transform 0.4s ease, opacity 0.3s ease; }
.so-res li.on .so-ar { opacity: 1; transform: translate(3px, -3px); }
.so-none { justify-content: center; padding: 28px 18px !important; cursor: default !important; font-family: var(--font-body); font-size: 13px; line-height: 1.6; opacity: 0.7; text-align: center; }

.so-all { display: inline-flex; gap: 10px; margin-top: 4vh; font-family: var(--font-body); font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: inherit; text-decoration: none; opacity: 0.65; transition: opacity 0.3s ease, gap 0.4s ease; }
.so-all:hover { opacity: 1; gap: 16px; }

@media (max-width: 700px) { .so-th { width: 56px; height: 56px; } .so-field { height: 58px; } .so-field kbd { display: none; } }
</style>
