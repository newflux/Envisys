<template>
  <!-- Home, on black after the customer cards: the Google reviews as cards, and a way to read them all on Google -->
  <section class="gr-root" aria-labelledby="gr-h">
    <div class="gr-top">
      <div>
        <span class="gr-eye"><i></i>Google reviews</span>
        <h2 id="gr-h" class="gr-h">What our customers say.</h2>
        <p v-if="googleRating" class="gr-rate"><b>{{ googleRating.stars.toFixed(1) }}</b><span class="gr-stars" :aria-label="`${googleRating.stars} out of 5`">★★★★★</span>{{ googleRating.count }} reviews on Google</p>
      </div>
      <a class="gr-all" :href="googleReviewsUrl" target="_blank" rel="noopener" data-cursor="">Read all reviews on Google ↗</a>
    </div>
    <ul class="gr-row">
      <li v-for="r in reviews" :key="r.name" class="gr-card">
        <header>
          <span class="gr-av" :style="{ background: tint(r.name) }" aria-hidden="true">{{ r.name[0] }}</span>
          <span class="gr-who"><b>{{ r.name }}</b><small>Posted on Google</small></span>
        </header>
        <blockquote>{{ r.text }}</blockquote>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { reviews, googleRating, googleReviewsUrl } from '../config/reviews'
// a steady colour per reviewer for the initial, like Google's own avatars
const tints = ['#1a73e8', '#e8710a', '#188038', '#a142f4', '#d93025']
const tint = (n: string) => tints[[...n].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0) % tints.length]
</script>

<style scoped>
.gr-root { padding: 18vh 5vw 14vh; color: #e9eef5; }
.gr-top { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 3vh 4vw; margin-bottom: 6vh; }
.gr-eye { display: inline-flex; align-items: center; gap: 10px; font-family: var(--font-body); font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; opacity: 0.7; }
.gr-eye i { width: 7px; height: 7px; border-radius: 50%; background: #ff6a1a; }
.gr-h { margin: 2vh 0 0; font-family: var(--font-display); font-weight: 400; font-size: clamp(32px, 4.4vw, 84px); line-height: 1.04; letter-spacing: -0.02em; }
.gr-rate { display: flex; align-items: center; gap: 10px; margin: 2vh 0 0; font-family: 'Geist', sans-serif; font-size: 17px; opacity: 0.85; }
.gr-rate b { font-size: 26px; font-weight: 400; }
.gr-stars { color: #fbbc04; letter-spacing: 2px; }
.gr-all { margin: 0; padding: 14px 24px; border-radius: 40px; background: #fff; color: #0a0a0c; text-decoration: none; font-family: 'Geist', sans-serif; font-size: 16px; white-space: nowrap; transition: background 0.3s ease; }
.gr-all:hover { background: #ff6a1a; }
.gr-row { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 1.2vw; }
.gr-card { display: flex; flex-direction: column; gap: 2.4vh; padding: 3.4vh 1.6vw; border-radius: 20px; background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1); }
.gr-card header { display: flex; align-items: center; gap: 12px; }
.gr-av { flex: none; display: grid; place-items: center; width: 42px; height: 42px; border-radius: 50%; color: #fff; font: 18px 'Geist', sans-serif; }
.gr-who { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.gr-who b { font-family: 'Geist', sans-serif; font-weight: 400; font-size: 17px; line-height: 1.25; }
.gr-who small { font-family: var(--font-body); font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; opacity: 0.55; }
.gr-card blockquote { margin: 0; font-family: 'Geist', sans-serif; font-size: 16.5px; line-height: 1.6; opacity: 0.88; }
.gr-card blockquote::before { content: '“'; } .gr-card blockquote::after { content: '”'; }
@media (max-width: 1200px) { .gr-row { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; } }
/* phones: a row you swipe through, one card and a peek of the next */
@media (max-width: 800px) {
  .gr-root { padding: 12vh 0 10vh; }
  .gr-top { padding: 0 6vw; }
  .gr-row { display: flex; gap: 14px; overflow-x: auto; scroll-snap-type: x mandatory; padding: 0 6vw 6px; scrollbar-width: none; }
  .gr-row::-webkit-scrollbar { display: none; }
  .gr-card { flex: 0 0 82vw; scroll-snap-align: center; padding: 24px; }
  .gr-card blockquote { font-size: 17px; }
}
</style>
