<template>
  <!-- How every chamber is qualified before it ships, from a real report: the tests, what was measured, what it is built from -->
  <section class="ql">
    <div class="ql-top rv"><span>{{ num }}</span><span>Qualification</span><span>Before delivery</span></div>
    <div class="ql-row">
      <div class="ql-l">
        <h2 class="rv">{{ q.title }}</h2>
        <p class="rv">{{ q.intro }}</p>
        <dl class="ql-facts rv">
          <div v-for="f in q.facts" :key="f[0]"><dt>{{ f[0] }}</dt><dd>{{ f[1] }}</dd></div>
        </dl>
        <div class="ql-parts rv">
          <span>Built with</span>
          <ul><li v-for="p in q.parts" :key="p[0]"><b>{{ p[1] }}</b>{{ p[0] }}</li></ul>
        </div>
      </div>
      <ol class="ql-tests">
        <li v-for="(t, i) in q.tests" :key="t[0]" class="rv" :style="{ '--d': i * 0.04 + 's' }"><i>{{ String(i + 1).padStart(2, '0') }}</i><div><b>{{ t[0] }}</b><span>{{ t[1] }}</span></div></li>
      </ol>
    </div>
    <small class="ql-note rv">{{ q.note }}</small>
  </section>
</template>

<script setup lang="ts">
import type { Qual } from '../config/details'
defineProps<{ q: Qual; num: string }>()
</script>

<style scoped>
.ql { padding: 12vh 2.2vw 8vh; color: #0d2340; }
.ql-top { position: relative; display: grid; grid-template-columns: 8.333vw 1fr auto; gap: 2vw; padding-top: 14px; font-family: var(--font-body); font-size: 13px; letter-spacing: 0.08em; opacity: 0.7; }
.ql-top::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 1px; background: currentColor; opacity: 0.35; }
.ql-row { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr); gap: 5vw; margin-top: 6vh; }
.ql-l h2 { margin: 0 0 2.4vh; font-size: clamp(28px, 3vw, 52px); line-height: 1.05; }
.ql-l > p { margin: 0 0 4vh; max-width: 32em; font: 17px/1.6 'Geist', sans-serif; }
.ql-facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin: 0 0 4vh; }
.ql-facts div { padding: 14px 16px; border-radius: 14px; background: rgba(255, 255, 255, 0.6); }
.ql-facts dt { font: 13px 'Geist', sans-serif; opacity: 0.65; }
.ql-facts dd { margin: 4px 0 0; font: 700 19px/1.25 'Envisys Display', 'Geist', sans-serif; }
.ql-parts span { display: block; margin-bottom: 12px; font: 12px 'Geist Mono', monospace; letter-spacing: 0.1em; text-transform: uppercase; opacity: 0.6; }
.ql-parts ul { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; list-style: none; }
.ql-parts li { padding: 8px 14px; border: 1px solid rgba(13, 35, 64, 0.2); border-radius: 40px; font: 14px 'Geist', sans-serif; opacity: 0.9; }
.ql-parts li b { margin-right: 6px; font-weight: 600; }
.ql-tests { margin: 0; padding: 0; list-style: none; border-top: 1px solid rgba(13, 35, 64, 0.15); }
.ql-tests li { display: grid; grid-template-columns: 44px 1fr; gap: 12px; padding: 2vh 0; border-bottom: 1px solid rgba(13, 35, 64, 0.15); }
.ql-tests i { font-style: normal; font: 13px 'Geist Mono', monospace; color: #ff6a1a; padding-top: 4px; }
.ql-tests b { display: block; font: 700 19px 'Envisys Display', 'Geist', sans-serif; }
.ql-tests span { display: block; margin-top: 2px; font: 15.5px/1.5 'Geist', sans-serif; opacity: 0.8; }
.ql-note { display: block; margin-top: 3vh; font: 13px 'Geist', sans-serif; opacity: 0.55; }
@media (max-width: 800px) { .ql { padding: 9vh 5vw 4vh; } .ql-top { grid-template-columns: 14vw 1fr auto; } .ql-row { grid-template-columns: 1fr; gap: 5vh; } }
</style>
