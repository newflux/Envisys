// How much the device can take, decided once at load. Low-end: few cores, little memory, Data Saver, reduced motion, or WebGL
// running in software (no GPU). The landing's 3D gets lighter settings and html.low-end drops costly effects (backdrop blur).
import { defineAsyncComponent } from 'vue'

const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
const softwareGl = (() => {
  try {
    const gl = document.createElement('canvas').getContext('webgl')
    if (!gl) return true
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const r = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : ''
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(r)
  } catch { return true }
})()

export const lowEnd = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4 || !!nav.connection?.saveData
  || matchMedia('(prefers-reduced-motion: reduce)').matches || softwareGl
document.documentElement.classList.toggle('low-end', lowEnd)

// the custom cursor only means something with a mouse: touch screens never download it
export const Cursor = matchMedia('(hover: hover) and (pointer: fine)').matches ? defineAsyncComponent(() => import('../components/ReticleCursor.vue')) : null
