// The data-sheet builder shared by the page and the PDF generator (src/utils/officialSheets.ts), against the company's real sheets,
// and the swipe detector (src/utils/swipe.ts).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { meaning, short, sheetFor, everySheet, sheetFile } from '../src/utils/officialSheets.ts'
import { onSwipe } from '../src/utils/swipe.ts'

const et = JSON.parse(readFileSync(new URL('../src/data/et-specs.json', import.meta.url), 'utf8'))

test('model codes read in plain words', () => {
  assert.equal(meaning('ET150-40H-5K'), '150 litres · down to −40 °C · temperature and humidity · 5 °C/min')
  assert.equal(meaning('EM64-30T-D'), '64 litres · down to −30 °C · temperature only · bench top')
  assert.equal(meaning('EVS-090-450-W-96K'), '90 kN sine force · 450 mm armature · water-cooled')
  assert.equal(meaning('ETC7.5'), '7.5 TR cooling · 75 LPM of water')
  assert.equal(meaning('nonsense'), '')
  assert.equal(short('ET150-40H-10K'), 'ET150')
})

test('every ET model gets exactly one sheet, and each has a PDF on disk', () => {
  const all = everySheet('et', et, {})
  const codes = all.map((s) => s.code)
  assert.equal(new Set(codes).size, codes.length)
  assert.equal(codes.length, 96)
  for (const c of codes) assert.ok(existsSync(new URL(`../public${sheetFile(c)}`, import.meta.url)), `missing PDF for ${c}`)
})

test('a T model never shows humidity rows; its H twin does', () => {
  const sheet = Object.values(Object.values(et)[0])[0]
  const t = sheetFor('et', sheet, 0, false, {})
  const h = sheetFor('et', sheet, 0, true, {})
  const rows = (s) => s.sections.flatMap(([title, r]) => r.map(([l]) => `${title} ${l}`))
  assert.equal(rows(t).some((r) => /humidity/i.test(r)), false)
  assert.equal(rows(h).some((r) => /humidity/i.test(r)), true)
  assert.notEqual(t.code, h.code)
})

test('a missing value reads "On request", never blank', () => {
  const s = sheetFor('et', { models: ['X1'], hmodels: [], sections: [['Sec', [['Row', ['']]]]], notes: [] }, 0, false, {})
  assert.deepEqual(s.sections, [['Sec', [['Row', 'On request']]]])
})

test('swipe: a clear sideways flick counts, a vertical scroll does not', async () => {
  const h = {}
  globalThis.addEventListener = (k, f) => (h[k] = f) // the detector listens on the window
  globalThis.removeEventListener = (k) => delete h[k]
  const el = { getBoundingClientRect: () => ({ left: 0, right: 390, top: 100, bottom: 800 }) }
  const got = []
  const off = onSwipe(el, (d) => got.push(d))
  const flick = (x0, y0, x1, y1) => { h.touchstart({ touches: [{ clientX: x0, clientY: y0 }] }); h.touchend({ changedTouches: [{ clientX: x1, clientY: y1 }] }) }
  flick(300, 400, 150, 410) // left: next
  flick(100, 400, 260, 395) // right: previous
  flick(200, 600, 210, 200) // a scroll
  flick(200, 600, 270, 200) // a scroll that drifts 70 px sideways: still a scroll, mostly vertical
  flick(200, 400, 230, 400) // too short
  flick(300, 50, 100, 50) // starts outside the section
  assert.deepEqual(got, []) // the move waits until every other touchend handler has run
  await new Promise((r) => setTimeout(r))
  assert.deepEqual(got, [1, -1])
  off(); assert.equal(Object.keys(h).length, 0)
})

test('tier: only a dedicated graphics chip counts as strong', async () => {
  const { isStrongGpu } = await import('../src/utils/gpu.ts')
  for (const g of ['ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Laptop GPU Direct3D11 vs_5_0 ps_5_0, D3D11)', 'ANGLE (AMD, AMD Radeon RX 6600 Direct3D11 vs_5_0 ps_5_0, D3D11)', 'ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)', 'Apple GPU', 'ANGLE (Intel, Intel(R) Arc(TM) A370M Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)'])
    assert.equal(isStrongGpu(g), true, g)
  for (const g of ['ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0, D3D11)', 'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)', 'ANGLE (AMD, AMD Radeon(TM) Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)', 'Adreno (TM) 650', 'Mali-G78', ''])
    assert.equal(isStrongGpu(g), false, g)
})
