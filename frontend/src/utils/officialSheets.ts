// The company's own data sheets (src/data/<src>-specs.json, each made by tools/<src>_sheet(s).py), turned into one data sheet per model.
// Shared by the page's comparison table (components/SheetCompare.vue) and the PDF generator (tools/datasheets.mjs), so a downloaded
// PDF always says exactly what the page says.
import type { SheetData } from './dataSheet'

export type Src = 'et' | 'em' | 'vib' | 'etfs' | 'etc'
export type Sheet = { models: string[]; hmodels: string[]; sections: [string, [string, string[]][]][]; notes: string[] }
export type SheetFile = Record<string, Record<string, Sheet>> // option (ramp rate, format, ...) -> lowest temperature -> sheet

export const SRC_INFO: Record<Src, { axis: string; unit: string; tag: string; source: string; img: string }> = {
  et: { axis: 'Ramp rate', unit: ' °C/min', tag: 'Official data sheets · revision 1', source: 'the Envisys ET-series data sheet, revision 1', img: '/p/et/hero.webp' },
  em: { axis: 'Format', unit: '', tag: 'Official data sheet', source: 'the Envisys EM-series model sheet', img: '/p/mini/hero.webp' },
  vib: { axis: 'Force range', unit: '', tag: 'Official technical specification', source: 'the Envisys electrodynamic vibration shaker technical specification', img: '/p/vibration-shakers/hero.webp' },
  etfs: { axis: 'Condenser', unit: '', tag: 'Official technical offer · V1 revision 2', source: 'the Envisys ETFS V1 technical offer, revision 2', img: '/p/temperature-forcing/hero.webp' },
  etc: { axis: 'Capacity', unit: '', tag: 'Official installation sheets', source: 'the Envisys ETC installation-requirement sheets', img: '/p/chillers/hero.webp' },
}

export const short = (code: string) => (/^E[TM]\d/.test(code) ? code.split('-')[0] : code) // ET150-40H -> ET150; shaker systems keep their full code

// ET150-40H-5K -> "150 litres · down to −40 °C · temperature and humidity · 5 °C/min"; EM64-30T-D -> "... · bench top"
export function meaning(c: string) {
  const v = c.match(/^EVS-(\d{3})-(\d{3})(-W)?/) // EVS-090-450-W-96K -> "90 kN sine force · 450 mm armature · water-cooled"
  if (v) return `${+v[1]} kN sine force · ${v[2]} mm armature · ${v[3] ? 'water' : 'air'}-cooled`
  const f = c.match(/^ETFS(\d+)$/)
  if (f) return `${f[1]} W cooling at 0 °C · +50 to −40 °C at the chip`
  const ch = c.match(/^ETC([\d.]+)$/) // ETC7.5 -> "7.5 TR cooling · 75 LPM of water"
  if (ch) return `${ch[1]} TR cooling · ${+ch[1] * 10} LPM of water`
  const m = c.match(/^E([TM])(\d+)-(\d+)([TH])(?:-(\d+)K)?(-D)?$/)
  if (!m) return ''
  const tail = m[1] === 'T' ? `${m[5] ?? 3} °C/min` : m[6] ? 'bench top' : 'floor model'
  return `${m[2]} litres · down to −${m[3]} °C · ${m[4] === 'H' ? 'temperature and humidity' : 'temperature only'} · ${tail}`
}

// humidity rows only belong to the H models (ET and EM sheets list both in one table)
const HUM = /humidity|water/i
export const rowsFor = (src: Src, sheet: Sheet, isH: boolean) =>
  sheet.sections.map(([t, rows]) => [t, isH || !(src === 'et' || src === 'em') ? rows : rows.filter(([l]) => !HUM.test(t + ' ' + l))] as [string, [string, string[]][]])

/** the data sheet of the model in column c of a sheet (its H code when isH and the sheet lists one) */
export function sheetFor(src: Src, sheet: Sheet, c: number, isH: boolean, shots: Record<string, string>, origin = ''): SheetData {
  const h = isH && !!sheet.hmodels[c]
  const code = (h && sheet.hmodels[c]) || sheet.models[c]
  return {
    code, model: short(code), meaning: meaning(code), image: origin + (shots[short(code)] ?? SRC_INFO[src].img), source: SRC_INFO[src].source,
    sections: rowsFor(src, sheet, h).map(([t, rows]) => [t, rows.map(([l, v]) => [l, v[c] || 'On request'] as [string, string])] as [string, [string, string][]]).filter(([, r]) => r.length),
    notes: sheet.notes,
  }
}

/** every model in a sheet file, once each (a code can appear under several lowest temperatures only once in practice) */
export function everySheet(src: Src, file: SheetFile, shots: Record<string, string>, origin = '') {
  const out = new Map<string, SheetData>()
  for (const byLow of Object.values(file)) for (const sheet of Object.values(byLow))
    sheet.models.forEach((_, c) => {
      for (const isH of [false, true]) {
        if (isH && !sheet.hmodels[c]) continue
        const d = sheetFor(src, sheet, c, isH, shots, origin)
        if (!out.has(d.code)) out.set(d.code, d)
      }
    })
  return [...out.values()]
}

/** the file name a model's PDF has in public/datasheets */
export const sheetFile = (code: string) => `/datasheets/${code.replace(/[^A-Za-z0-9.-]+/g, '-')}.pdf`
