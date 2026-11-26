<template>
  <!-- /contact, from config/contact.ts: the two units, a line per department, the regional offices and the distributors -->
  <PageShell title="Contact" blue v-slot="{ contact }">
    <section class="ct">
      <span class="ct-l rv">Contact</span>
      <h1 class="ct-h rv" style="--d: 0.06s">Talk to the people who build it.</h1>
      <p class="ct-p rv" style="--d: 0.1s">Write or call the team you need. For a quotation, tell us what you test and the standard it runs to.</p>
      <button class="ps-pill rv" style="--d: 0.14s" data-cursor="" @click="contact()"><span>Send an enquiry</span><svg viewBox="0 0 10 10"><path d="M1 9L9 1M3 1h6v6" fill="none" stroke="currentColor" stroke-width="1.3" /></svg></button>
    </section>

    <section class="ct-sec">
      <h2 class="rv">Bengaluru</h2>
      <div class="ct-grid two">
        <div v-for="u in units" :key="u.name" class="ct-card rv"><b>{{ u.name }}</b><span>{{ u.addr }}</span></div>
      </div>
    </section>

    <section class="ct-sec">
      <h2 class="rv">Who to call</h2>
      <div class="ct-grid">
        <div v-for="(l, k) in lines" :key="l.what" class="ct-card rv" :style="{ '--d': k * 0.04 + 's' }">
          <b>{{ l.what }}</b>
          <a :href="`tel:${l.phone.replace(/\s/g, '')}`" data-cursor="">{{ l.phone }}</a>
          <a :href="`mailto:${l.email}`" data-cursor="">{{ l.email }}</a>
        </div>
      </div>
    </section>

    <section class="ct-sec">
      <h2 class="rv">Regional offices</h2>
      <div class="ct-grid">
        <div v-for="(r, k) in regional" :key="r.city" class="ct-card rv" :style="{ '--d': k * 0.04 + 's' }">
          <b>{{ r.city }} · {{ r.region }}</b><span>{{ r.addr }}</span><span>{{ r.phone }}</span>
        </div>
      </div>
    </section>

    <section class="ct-sec">
      <h2 class="rv">Distributors</h2>
      <div class="ct-grid">
        <div v-for="(d, k) in distributors" :key="d.area" class="ct-card rv" :style="{ '--d': k * 0.04 + 's' }">
          <b>{{ d.area }}</b><span v-if="d.phone">{{ d.phone }}</span><a :href="`mailto:${d.email}`" data-cursor="">{{ d.email }}</a>
        </div>
      </div>
    </section>

    <section class="ct-sec ct-end">
      <h2 class="rv">Follow</h2>
      <div class="ct-soc rv"><a v-for="s in socials" :key="s.n" :href="s.href" target="_blank" rel="noopener" data-cursor="">{{ s.n }} ↗</a></div>
    </section>
  </PageShell>
</template>

<script setup lang="ts">
import PageShell from '../components/PageShell.vue'
import { units, lines, regional, distributors, socials } from '../config/contact'
</script>

<style scoped>
.ct { display: flex; flex-direction: column; align-items: flex-start; gap: 3vh; padding: 22vh 5vw 6vh; color: #0d2340; }
.ct-l { font-family: var(--font-body); font-size: 13px; letter-spacing: 0.14em; text-transform: uppercase; opacity: 0.7; }
.ct-h { margin: 0; max-width: 13em; font-weight: 400; font-family: var(--font-display); font-size: clamp(36px, 5.4vw, 98px); line-height: 1; letter-spacing: -0.055em; }
.ct-p { margin: 0; max-width: 36em; font-family: 'Geist', sans-serif; font-size: 18px; line-height: 1.55; opacity: 0.85; }
.ct-sec { padding: 7vh 5vw 2vh; color: #0d2340; }
.ct-sec h2 { margin: 0 0 3vh; font-weight: 400; font-family: var(--font-display); font-size: clamp(26px, 2.8vw, 48px); letter-spacing: -0.05em; }
.ct-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.2vw; }
.ct-grid.two { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.ct-card { display: flex; flex-direction: column; gap: 1vh; padding: 3.2vh 1.6vw; border-radius: 22px; background: rgba(255, 255, 255, 0.6); border: 1px solid rgba(13, 35, 64, 0.08); font-family: 'Geist', sans-serif; font-size: 16px; line-height: 1.45; }
.ct-card b { font-family: var(--font-display); font-weight: 400; font-size: clamp(18px, 1.4vw, 24px); letter-spacing: -0.04em; line-height: 1.15; margin-bottom: 0.6vh; }
.ct-card a { color: inherit; text-decoration: none; border-bottom: 1px solid rgba(13, 35, 64, 0.25); align-self: flex-start; }
.ct-card a:hover { color: #ff6a1a; border-color: #ff6a1a; }
.ct-soc { display: flex; flex-wrap: wrap; gap: 12px; }
.ct-soc a { padding: 12px 20px; border-radius: 40px; border: 1px solid rgba(13, 35, 64, 0.25); color: #0d2340; text-decoration: none; font-family: var(--font-body); font-size: 14px; letter-spacing: 0.04em; }
.ct-soc a:hover { background: #0d2340; color: #fff; }
.ct-end { padding-bottom: 14vh; }
@media (max-width: 900px) {
  .ct-grid, .ct-grid.two { grid-template-columns: 1fr; gap: 12px; }
  .ct-card { padding: 22px; }
}
</style>
