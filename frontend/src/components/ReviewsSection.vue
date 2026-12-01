<template>
  <!-- Home, on black after the customer cards: the Google reviews running past in two rows (opposite directions, pause on hover),
       and a way to read them all on Google. Reduced motion: the rows sit still and scroll by hand. -->
  <section class="gr-root" aria-labelledby="gr-h">
    <div class="gr-top">
      <div>
        <span class="gr-eye"><i></i>Google reviews</span>
        <h2 id="gr-h" class="gr-h">What our customers say.</h2>
        <p v-if="googleRating" class="gr-rate"><b>{{ googleRating.stars.toFixed(1) }}</b><span class="gr-stars" :aria-label="`${googleRating.stars} out of 5`">★★★★★</span>{{ googleRating.count }} reviews on Google</p>
      </div>
      <a class="gr-all" :href="googleReviewsUrl" target="_blank" rel="noopener" data-cursor="">Read all reviews on Google <span>↗</span></a>
    </div>

    <div v-for="(row, ri) in rows" :key="ri" class="gr-lane" :class="{ rev: ri === 1 }">
      <ul class="gr-track" :style="{ '--dur': `${row.length * 11}s` }">
        <!-- the list twice: the track moves by half its width and loops without a seam; the copy is hidden from screen readers -->
        <li v-for="(r, k) in [...row, ...row]" :key="k" class="gr-card" :aria-hidden="k >= row.length ? 'true' : undefined">
          <i class="gr-q" aria-hidden="true">“</i>
          <blockquote>{{ r.text }}</blockquote>
          <footer><b>{{ r.name }}</b><span>{{ r.sector }}</span><em>Google review</em></footer>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import { reviews, googleRating, googleReviewsUrl } from '../config/reviews'
// two lanes, each with every review, the second starting further along so the same quote never sits above itself
const rows = [reviews, [...reviews.slice(2), ...reviews.slice(0, 2)]]
</script>

<style scoped>
.gr-root { padding: 18vh 0 14vh; color: #e9eef5; overflow: hidden; }
.gr-top { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 3vh 4vw; margin: 0 5vw 7vh; }
.gr-eye { display: inline-flex; align-items: center; gap: 10px; font-family: var(--font-body); font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; opacity: 0.7; }
.gr-eye i { width: 7px; height: 7px; border-radius: 50%; background: #ff6a1a; }
.gr-h { margin: 2vh 0 0; font-family: var(--font-display); font-weight: 400; font-size: clamp(32px, 4.4vw, 84px); line-height: 1.04; letter-spacing: -0.02em; }
.gr-rate { display: flex; align-items: center; gap: 10px; margin: 2vh 0 0; font-family: 'Geist', sans-serif; font-size: 17px; opacity: 0.85; }
.gr-rate b { font-size: 26px; font-weight: 400; }
.gr-stars { color: #fbbc04; letter-spacing: 2px; }
.gr-all { margin: 0; padding: 15px 26px; border-radius: 40px; border: 1px solid rgba(255, 255, 255, 0.35); color: #fff; text-decoration: none; font-family: 'Geist', sans-serif; font-size: 16px; white-space: nowrap; transition: background 0.3s ease, color 0.3s ease, border-color 0.3s ease; }
.gr-all span { display: inline-block; transition: transform 0.3s ease; }
.gr-all:hover { background: #fff; color: #0a0a0c; border-color: #fff; }
.gr-all:hover span { transform: translate(2px, -2px); }

/* the lanes: an endless drift; edges fade into the black */
.gr-lane { overflow: hidden; -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent); mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent); }
.gr-lane + .gr-lane { margin-top: 18px; }
.gr-track { list-style: none; margin: 0; padding: 0; display: flex; gap: 18px; width: max-content; animation: gr-run var(--dur) linear infinite; }
.gr-lane.rev .gr-track { animation-direction: reverse; }
.gr-lane:hover .gr-track { animation-play-state: paused; }
@keyframes gr-run { to { transform: translateX(calc(-50% - 9px)); } }
.gr-card { position: relative; flex: none; width: clamp(300px, 30vw, 460px); display: flex; flex-direction: column; gap: 3vh; padding: 34px 32px 28px; border-top: 1px solid rgba(255, 255, 255, 0.22); background: linear-gradient(180deg, rgba(255, 255, 255, 0.045), rgba(255, 255, 255, 0)); transition: background 0.4s ease, border-color 0.4s ease; }
.gr-card:hover { background: linear-gradient(180deg, rgba(255, 106, 26, 0.12), rgba(255, 106, 26, 0)); border-color: #ff6a1a; }
.gr-q { display: block; height: 0.5em; margin-bottom: -1vh; font: 400 72px/1 var(--font-brand); color: #ff6a1a; font-style: normal; }
.gr-card blockquote { margin: 0; font-family: var(--font-display); font-weight: 400; font-size: clamp(18px, 1.35vw, 23px); line-height: 1.38; letter-spacing: -0.01em; color: #f2f5f9; }
.gr-card footer { margin-top: auto; display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 14px; font-family: var(--font-body); font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; }
.gr-card footer b { font-weight: 400; color: #fff; }
.gr-card footer span { color: rgba(255, 255, 255, 0.55); }
.gr-card footer em { margin-left: auto; font-style: normal; color: rgba(255, 255, 255, 0.45); }
@media (prefers-reduced-motion: reduce) { .gr-track { animation: none; } .gr-lane { overflow-x: auto; } }
html.tier-low .gr-track { animation: none; } html.tier-low .gr-lane { overflow-x: auto; }
@media (max-width: 800px) {
  .gr-root { padding: 12vh 0 10vh; }
  .gr-top { margin: 0 6vw 5vh; }
  .gr-card { width: 78vw; padding: 26px 22px 22px; }
  .gr-card blockquote { font-size: 18px; }
}
</style>
