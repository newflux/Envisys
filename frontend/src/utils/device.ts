// How much the device can take, decided once at load. Low-end: few cores, little memory, Data Saver, reduced motion, or WebGL
// running in software (no GPU). The landing's 3D gets lighter settings and html.low-end drops costly effects (backdrop blur).
import { defineAsyncComponent } from 'vue'
import { isStrongGpu } from './gpu'

const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
// the graphics chip's name ('' when the browser hides it; null when there is no WebGL at all)
const gpu = document.documentElement.dataset.gl ? (document.documentElement.dataset.gpu ?? '') : (() => {
  try {
    const gl = document.createElement('canvas').getContext('webgl')
    if (!gl) return null
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const r = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : ''
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return r
  } catch { return null }
})()
const softwareGl = document.documentElement.dataset.gl ? document.documentElement.dataset.gl === 'sw' : gpu === null || /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpu)
// a dedicated graphics chip (or Apple silicon on a Mac): the only machines that draw the full scene smoothly. Integrated graphics
// (Intel UHD/Iris, AMD "Radeon Graphics" in a laptop chip) on an 8-thread, 8 GB office laptop counted as high by cores and memory
// alone, and stuttered: that was the mid-range lag. Touch-first devices (phones, tablets) are never high.
const touchFirst = matchMedia('(pointer: coarse)').matches
const strongGpu = !touchFirst && !!gpu && isStrongGpu(gpu)

const cores = nav.hardwareConcurrency ?? 8, mem = nav.deviceMemory ?? 8
// low: no graphics chip, 2 cores, 2 GB or Data Saver: the landing opens on its still and starts the 3D on the first interaction.
// mid: 4 cores or 4 GB, reduced motion, or no dedicated graphics chip: the full experience at once, with the lighter chamber model
// and lighter settings. high: a dedicated graphics chip with more than 4 cores and 4 GB: everything as designed.
// ?tier=low|mid|high on any address previews that tier (testing on a fast machine); the same switch is read by seo.ts's head check
const forced = new URLSearchParams(location.search).get('tier') as 'low' | 'mid' | 'high' | null
export const tier: 'low' | 'mid' | 'high' = forced && ['low', 'mid', 'high'].includes(forced) ? forced : softwareGl || cores <= 2 || mem <= 2 || nav.connection?.saveData ? 'low'
  : cores <= 4 || mem <= 4 || !strongGpu || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'mid' : 'high'
export const lowEnd = tier !== 'high'
/** the chamber model: the lighter build (same parts and materials, 37 % of the geometry) below the high tier */
export const chamberModel = tier === 'high' ? '/models/et950.glb' : '/models/et950_m.glb'
document.documentElement.classList.toggle('low-end', lowEnd)
document.documentElement.classList.toggle('tier-low', tier === 'low') // CSS: no blur, no entrance animations (tokens.css)

// the custom cursor only means something with a mouse: touch screens never download it
export const Cursor = matchMedia('(hover: hover) and (pointer: fine)').matches ? defineAsyncComponent(() => import('../components/ReticleCursor.vue')) : null
