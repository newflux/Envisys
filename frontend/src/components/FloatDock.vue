<template>
  <!-- Bottom right, every page: ask Envisys AI (opens the search sheet, where the answer appears) and WhatsApp the sales line. It comes
       in once the visitor scrolls past the first screen (where every page keeps its own buttons, bottom right) and steps aside while
       an element marked data-no-dock is on screen (the products page's 3D show). Phones: the AI button shows its icon only. -->
  <Teleport to="body">
    <div class="fd" :class="{ on: show }">
      <button class="fd-ai" type="button" data-cursor="" aria-label="Ask Envisys AI" @click="$emit('ask')">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l1.9 5.6 5.6 1.9-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9z" /><path d="M18.5 14.5l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z" /></svg>
        <b>Ask Envisys AI</b>
      </button>
      <a class="fd-wa" :href="wa" target="_blank" rel="noopener" data-cursor="" aria-label="Chat with Envisys on WhatsApp" @click="greet">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="WA" /></svg>
      </a>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { socials } from '../config/contact'

defineEmits<{ (e: 'ask'): void }>()
const base = socials.find((s) => s.n === 'WhatsApp')!.href
const wa = ref(base)
// the chat opens with a first line naming the page the visitor was on
const greet = () => { wa.value = `${base}?text=${encodeURIComponent(`Hello Envisys, I have a question about ${document.title.split('|')[0].trim()}.`)}` }
// the WhatsApp mark (Simple Icons, CC0)
const WA = 'M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.28-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 7c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.41z'
const ready = ref(false), scrolled = ref(false), avoid = ref(0)
const show = computed(() => ready.value && scrolled.value && !avoid.value)
// the landing scrolls its own element (#scroller), other pages the window: one listener in the capture phase hears both
const onScroll = (e: Event) => { const el = (e.target === document ? document.scrollingElement : e.target) as HTMLElement | null; if (el?.scrollTop !== undefined) scrolled.value = el.scrollTop > innerHeight * 0.8 }
let io: IntersectionObserver | null = null
onMounted(() => {
  addEventListener('scroll', onScroll, { capture: true, passive: true })
  const landing = location.pathname === '/' || location.pathname === ''
  if (landing) { addEventListener('preloader:done', () => (ready.value = true), { once: true }); setTimeout(() => (ready.value = true), 15000) } else ready.value = true
  // pages mount after the navbar: look for the marked elements once they exist
  setTimeout(() => {
    const els = document.querySelectorAll('[data-no-dock]')
    if (!els.length) return
    const seen = new Set<Element>()
    io = new IntersectionObserver((es) => { es.forEach((x) => (x.isIntersecting ? seen.add(x.target) : seen.delete(x.target))); avoid.value = seen.size })
    els.forEach((el) => io!.observe(el))
  }, 1500)
})
onUnmounted(() => { removeEventListener('scroll', onScroll, { capture: true }); io?.disconnect() })
</script>

<style scoped>
.fd { position: fixed; right: 22px; bottom: 22px; z-index: 2500; display: flex; align-items: center; gap: 10px; opacity: 0; transform: translateY(16px); pointer-events: none; transition: opacity 0.5s ease, transform 0.6s cubic-bezier(0.2, 0.9, 0.2, 1); }
.fd.on { opacity: 1; transform: none; pointer-events: auto; }
.fd-ai { margin: 0; display: inline-flex; align-items: center; gap: 10px; height: 52px; padding: 0 20px 0 16px; border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 40px; background: rgba(10, 10, 12, 0.88); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); color: #f4f4f2; box-shadow: 0 14px 34px rgba(0, 0, 0, 0.28); cursor: pointer; transition: background 0.3s ease, border-color 0.3s ease; }
.fd-ai:hover { background: #0a0a0c; border-color: rgba(255, 138, 74, 0.7); }
.fd-ai svg { width: 20px; height: 20px; fill: #ff6a1a; flex: none; }
.fd-ai b { font: 500 15px 'Geist', sans-serif; white-space: nowrap; }
.fd-wa { width: 52px; height: 52px; flex: none; display: grid; place-items: center; border-radius: 50%; background: #25d366; color: #fff; box-shadow: 0 14px 34px rgba(0, 0, 0, 0.25); transition: transform 0.4s cubic-bezier(0.2, 0.9, 0.2, 1); }
.fd-wa:hover { transform: scale(1.06); }
.fd-wa svg { width: 26px; height: 26px; fill: currentColor; }
html.tier-low .fd-ai { -webkit-backdrop-filter: none; backdrop-filter: none; background: #0a0a0c; }
@media (max-width: 700px) {
  .fd { right: 14px; bottom: 14px; gap: 8px; }
  .fd-ai { width: 48px; height: 48px; padding: 0; justify-content: center; }
  .fd-ai b { display: none; }
  .fd-wa { width: 48px; height: 48px; }
}
@media print { .fd { display: none; } }
</style>
