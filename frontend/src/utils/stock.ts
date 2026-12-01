// Live stock, read from the company's Google Sheet (published to anyone with the link). Change the sheet and the In Stock page
// and the Express board show it on the next visit; nothing to rebuild. Columns are found by their header text, so they can be
// moved or added in the sheet. gviz/tq answers the browser directly (CORS allowed); the CSP allows docs.google.com.
import { products } from '../config/products'

const SHEET = '1c3GUTRk_2WbCEmvDvkekX6_Vho_ixWfqnzbRBm5p3_I'
export const STOCK_CSV = `https://docs.google.com/spreadsheets/d/${SHEET}/gviz/tq?tqx=out:csv`

export interface StockRow { product: string; model: string; volume: string; temp: string; humidity: boolean; ramp: string; days: number | null; qty: number; slug?: string }

/** RFC 4180 CSV: quoted fields may hold commas, quotes ("") and line breaks (the sheet's headers wrap). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], f = '', q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++ } else q = false } else f += c }
    else if (c === '"') q = true
    else if (c === ',') { row.push(f); f = '' }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = '' }
    else f += c
  }
  if (f || row.length) { row.push(f); rows.push(row) }
  return rows
}

// the series a model belongs to: the longest product code it starts with (ETS150 is ETS, not ET)
// (first product per code wins: the ET chamber page, not the solar-PV page that shares its code)
const codes = [...new Map(products.map((p) => [p.code, p.slug] as [string, string]).reverse()).entries()].sort((a, b) => b[0].length - a[0].length)
const slugOf = (model: string) => codes.find(([c]) => model.toUpperCase().startsWith(c))?.[1]
const tidy = (s: string) => s.replace(/\s+/g, ' ').trim().replace(/Envirnomental/i, 'Environmental')

export function rowsFrom(csv: string): StockRow[] {
  const [head, ...body] = parseCsv(csv).filter((r) => r.some((c) => c.trim()))
  if (!head) return []
  const col = (re: RegExp) => head.findIndex((h) => re.test(h))
  const c = { product: col(/product/i), model: col(/model/i), volume: col(/volume/i), temp: col(/temperature/i), hum: col(/humid/i), ramp: col(/ramp/i), days: col(/dispatch|days/i), qty: col(/qty|quantity|stock/i) }
  const get = (r: string[], i: number) => (i >= 0 ? tidy(r[i] ?? '') : '')
  return body.map((r) => {
    const model = get(r, c.model), days = parseInt(get(r, c.days), 10)
    return { product: get(r, c.product), model, volume: get(r, c.volume), temp: get(r, c.temp), humidity: /^(yes|ava[il]+able|available|y)$/i.test(get(r, c.hum)),
      ramp: get(r, c.ramp).replace(/^na$/i, ''), days: Number.isFinite(days) ? days : null, qty: parseInt(get(r, c.qty), 10) || 0, slug: slugOf(model) }
  }).filter((r) => r.model)
}

let pending: Promise<StockRow[]> | null = null
/** The live rows, fetched once per page view. Rejects if the sheet cannot be read, so the page can say so. */
export const loadStock = () => (pending ??= fetch(STOCK_CSV, { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error(`sheet ${r.status}`); return r.text() }).then(rowsFrom))

if (import.meta.env?.DEV) {
  const t = rowsFrom('S. No,PRODUCT,Model,"Test space volume \n (in Liters)",Ramp rate,Humidity Option,Ready for Dispatch (in Days),Stock Qty\n1,Envirnomental Chamber,ETS150-75T,150,NA,Avaliable,30,2\n')
  console.assert(t.length === 1 && t[0].slug === 'ets' && t[0].humidity && t[0].qty === 2 && t[0].days === 30 && t[0].ramp === '' && t[0].product === 'Environmental Chamber', 'stock.ts self-check', t)
}
