<template>
  <!-- /privacy and /terms, from config/legal.ts -->
  <PageShell :title="doc?.title ?? 'Legal'" blue>
    <article v-if="doc" class="lg">
      <span class="lg-l rv">Envisys Technologies</span>
      <h1 class="lg-h rv" style="--d: 0.06s">{{ doc.title }}</h1>
      <p class="lg-lead rv" style="--d: 0.1s">{{ doc.lead }}</p>
      <p class="lg-date rv" style="--d: 0.12s">Last updated {{ doc.updated }}</p>
      <section v-for="s in doc.sections" :key="s.h" class="lg-s rv">
        <h2>{{ s.h }}</h2>
        <p v-for="p in s.p" :key="p">{{ p }}</p>
      </section>
    </article>
  </PageShell>
</template>

<script setup lang="ts">
import PageShell from '../components/PageShell.vue'
import { legal } from '../config/legal'

const doc = legal.find((d) => d.path === location.pathname.replace(/\/+$/, ''))
</script>

<style scoped>
.lg { max-width: 860px; padding: 22vh 5vw 14vh; color: #0d2340; }
.lg-l { font-family: var(--font-body); font-size: 13px; letter-spacing: 0.14em; text-transform: uppercase; opacity: 0.7; }
.lg-h { margin: 3vh 0 2vh; font-weight: 400; font-family: var(--font-display); font-size: clamp(36px, 5vw, 88px); line-height: 1; letter-spacing: -0.055em; }
.lg-lead { margin: 0; font-family: 'Geist', sans-serif; font-size: 19px; line-height: 1.55; opacity: 0.85; }
.lg-date { margin: 1.5vh 0 6vh; font-family: var(--font-body); font-size: 13px; letter-spacing: 0.06em; opacity: 0.6; }
.lg-s { padding: 4vh 0; border-top: 1px solid rgba(13, 35, 64, 0.14); }
.lg-s h2 { margin: 0 0 2vh; font-weight: 400; font-family: var(--font-display); font-size: clamp(22px, 2vw, 32px); letter-spacing: -0.045em; }
.lg-s p { margin: 0 0 1.6vh; font-family: 'Geist', sans-serif; font-size: 17px; line-height: 1.65; opacity: 0.85; }
</style>
