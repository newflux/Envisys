<template>
  <!-- A film: it fades in once it is actually playing, so there is no jump from a still to a different first frame. With a poster,
       the photograph shows until then (and stays if the clip is missing); without one, the frame stays dark until the film starts.
       In development a tag says which file to drop in. -->
  <div class="vs">
    <img v-if="poster" :src="poster" alt="" />
    <video v-if="ok" :class="{ on: playing }" :src="src" muted loop playsinline autoplay preload="metadata" @playing="playing = true" @error="ok = false"></video>
    <span v-else-if="dev" class="vs-tag">Video placeholder · {{ label }} → public{{ src }}</span>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
defineProps<{ src: string; poster?: string; label: string }>()
const ok = ref(true), playing = ref(false)
const dev = import.meta.env.DEV
</script>

<style scoped>
.vs { background: #08090c; }
.vs > img, .vs > video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.vs > video { opacity: 0; transition: opacity 0.6s ease; }
.vs > video.on { opacity: 1; }
/* phones: a landscape film in a tall frame would be cut to a sliver; show it whole, letterboxed on black */
@media (max-width: 800px) { .vs { background: #000; } .vs > img, .vs > video { object-fit: contain; } }
.vs-tag { position: absolute; left: 50%; top: 50%; translate: -50% -50%; z-index: 1; padding: 8px 14px; border: 1px dashed rgba(255, 255, 255, 0.6); border-radius: 30px; background: rgba(0, 0, 0, 0.45); color: #fff; font-family: var(--font-body); font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; white-space: nowrap; pointer-events: none; }
</style>
