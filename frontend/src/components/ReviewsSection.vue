<template>
  <!-- Home, on black after the customer cards: the Google band. The cards above carry each review in full; here one short line
       from each runs past in large type (pause on hover), with the way to every review on Google. Reduced motion: the row sits
       still and scrolls by hand. -->
  <section class="gr-root" aria-labelledby="gr-h">
    <div class="gr-top">
      <div>
        <span class="gr-eye"><i></i>Google reviews</span>
        <h2 id="gr-h" class="gr-h">In our customers’ words.</h2>
      </div>
      <div class="gr-side">
        <p v-if="googleRating" class="gr-rate"><b>{{ googleRating.stars.toFixed(1) }}</b><span class="gr-stars" :aria-label="`${googleRating.stars} out of 5`">★★★★★</span>{{ googleRating.count }} reviews</p>
        <p v-else class="gr-note">Every review is public, on the company’s Google listing.</p>
        <a class="gr-all" :href="googleReviewsUrl" target="_blank" rel="noopener" data-cursor="">Read all reviews on Google <span>↗</span></a>
      </div>
    </div>

    <div class="gr-lane">
      <ul class="gr-track" :style="{ '--dur': `${reviews.length * 9}s` }">
        <!-- the list twice: the track moves by half its width and loops without a seam; the copy is hidden from screen readers -->
        <li v-for="(r, k) in [...reviews, ...reviews]" :key="k" class="gr-item" :aria-hidden="k >= reviews.length ? 'true' : undefined">
          <blockquote><i aria-hidden="true">“</i>{{ r.pull }}<i aria-hidden="true">”</i></blockquote>
          <span class="gr-who">{{ r.name }} · {{ r.sector }}</span>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import { reviews, googleRating, googleReviewsUrl } from '../config/reviews'
</script>

<style scoped>
.gr-root { padding: 16vh 0 14vh; color: #e9eef5; overflow: hidden; }
.gr-top { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 3vh 4vw; margin: 0 5vw 9vh; }
.gr-eye { display: inline-flex; align-items: center; gap: 10px; font-family: var(--font-body); font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; opacity: 0.7; }
.gr-eye i { width: 7px; height: 7px; border-radius: 50%; background: #ff6a1a; }
.gr-h { margin: 2vh 0 0; font-family: var(--font-display); font-weight: 400; font-size: clamp(32px, 4.4vw, 84px); line-height: 1.04; letter-spacing: -0.02em; }
.gr-side { display: flex; flex-direction: column; align-items: flex-start; gap: 2vh; max-width: 360px; }
.gr-note { margin: 0; font-family: 'Geist', sans-serif; font-size: 17px; line-height: 1.45; color: rgba(233, 238, 245, 0.72); }
.gr-rate { display: flex; align-items: center; gap: 10px; margin: 0; font-family: 'Geist', sans-serif; font-size: 17px; opacity: 0.85; }
.gr-rate b { font-size: 26px; font-weight: 400; }
.gr-stars { color: #fbbc04; letter-spacing: 2px; }
.gr-all { margin: 0; padding: 15px 26px; border-radius: 40px; border: 1px solid rgba(255, 255, 255, 0.35); color: #fff; text-decoration: none; font-family: 'Geist', sans-serif; font-size: 16px; white-space: nowrap; transition: background 0.3s ease, color 0.3s ease, border-color 0.3s ease; }
.gr-all span { display: inline-block; transition: transform 0.3s ease; }
.gr-all:hover { background: #fff; color: #0a0a0c; border-color: #fff; }
.gr-all:hover span { transform: translate(2px, -2px); }

/* one endless line of large quotes between two hairlines; the edges fade into the black */
.gr-lane { overflow: hidden; padding: 6vh 0; border-top: 1px solid rgba(255, 255, 255, 0.14); border-bottom: 1px solid rgba(255, 255, 255, 0.14); -webkit-mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent); mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent); }
.gr-track { list-style: none; margin: 0; padding: 0; display: flex; gap: 7vw; width: max-content; animation: gr-run var(--dur) linear infinite; }
.gr-lane:hover .gr-track { animation-play-state: paused; }
@keyframes gr-run { to { transform: translateX(calc(-50% - 3.5vw)); } }
.gr-item { flex: none; display: flex; flex-direction: column; gap: 2.4vh; max-width: 46vw; }
.gr-item blockquote { margin: 0; font-family: var(--font-display); font-weight: 400; font-size: clamp(28px, 3.3vw, 62px); line-height: 1.08; letter-spacing: -0.02em; color: #f2f5f9; }
.gr-item blockquote i { font-style: normal; color: #ff6a1a; }
.gr-who { font-family: var(--font-body); font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(233, 238, 245, 0.6); }
@media (prefers-reduced-motion: reduce) { .gr-track { animation: none; } .gr-lane { overflow-x: auto; } }
html.tier-low .gr-track { animation: none; } html.tier-low .gr-lane { overflow-x: auto; }
@media (max-width: 800px) {
  .gr-root { padding: 12vh 0 10vh; }
  .gr-top { margin: 0 6vw 6vh; }
  .gr-item { max-width: 80vw; }
  .gr-item blockquote { font-size: 26px; }
}
</style>
