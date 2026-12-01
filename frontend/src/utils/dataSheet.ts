import { LOGO } from '../config/logo'
import { PER_MODEL } from '../config/details'
import type { Studio, StudioModel } from '../config/details'

const esc = (v: string) => v.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string))

/**
 * A one-page data sheet for one model, branded and ready to save as a PDF: it opens in a new tab and the print dialog comes up
 * (choose "Save as PDF"). Built from the same data as the page, so it can never disagree with it; anything not yet known reads
 * "On request" rather than being left out.
 */
// sheet: rows taken straight from the company's own data sheet (ET series), used as they are instead of the brochure figures
export type SheetData = { code: string; model: string; meaning: string; image?: string; source?: string; sections: [string, [string, string][]][]; notes: string[] }

type SheetArgs = { series: string; s?: Studio; m?: StudioModel; brochure?: string; sheet?: SheetData }

/** the data sheet's page (also printed to PDF files by tools/datasheets.mjs, with origin = where its fonts and photos are) */
export function dataSheetHtml(o: SheetArgs, origin = location.origin) {
  const { s, m } = o
  const name = o.sheet?.code ?? m!.name
  const rows: [string, string][] = !s || !m ? [] : [
    ['Model', m.name],
    [`${s.space ?? 'Interior'}, W × D × H`, `${m.w} × ${m.d} × ${m.h} mm`],
    [s.rating ?? 'Nominal volume', m.volume],
    ...s.common.filter(([l]) => !s.perModel?.[m.name]?.some((r) => r[0] === l)),
    ...(s.perModel?.[m.name] ?? []),
    ...PER_MODEL.map((p) => [p.label, m[p.key] ?? 'On request'] as [string, string]),
    ...Object.entries(s.extra ?? {}).map(([k, v]) => [({ door: 'Door opening and swing', shelves: 'Shelves', ports: 'Cable ports', utilities: 'Drain, water and air', floor: 'Floor loading', clearance: 'Clearance', ambient: 'Ambient limits', heat: 'Heat to the room' } as Record<string, string>)[k] ?? k, v as string] as [string, string])
  ]
  const logo = `<svg viewBox="${LOGO.viewFull}" width="160" xmlns="http://www.w3.org/2000/svg"><g fill="#002868">${LOGO.ink.letters.map((l) => `<path d="${l.d}"/>`).join('')}<path d="${LOGO.ink.dot.d}"/><path d="${LOGO.tag.d}" fill-rule="evenodd"/><path d="${LOGO.reg.d}" fill-rule="evenodd"/></g><g fill="#08d0e0">${LOGO.blue.letters.map((l) => `<path d="${l.d}"/>`).join('')}${LOGO.blue.dots.map((d) => `<path d="${d.d}"/>`).join('')}</g></svg>`
  const html = o.sheet ? sheetHtml(o.series, o.sheet, logo, o.brochure, origin) : `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(name)} data sheet · Envisys</title>
<style>
  @page { size: A4; margin: 16mm 15mm }
  * { box-sizing: border-box }
  :root { color-scheme: light }
  body { margin: 0; background: #fff; font: 14px/1.5 Helvetica, Arial, sans-serif; color: #0d2340 }
  header { display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: 14px; border-bottom: 2px solid #0d2340 }
  header span { font-size: 12px; letter-spacing: .14em; text-transform: uppercase; opacity: .7 }
  h1 { margin: 26px 0 2px; font-size: 34px; letter-spacing: -.02em }
  h2 { margin: 0 0 22px; font-size: 16px; font-weight: 400; opacity: .75 }
  table { width: 100%; border-collapse: collapse }
  td { padding: 9px 4px; border-top: 1px solid #c9d4e2; vertical-align: top }
  td:first-child { width: 42%; opacity: .72 }
  td:last-child { font-weight: 600 }
  tr:last-child td { border-bottom: 1px solid #c9d4e2 }
  .note { margin-top: 20px; font-size: 12px; opacity: .7 }
  footer { margin-top: 28px; padding-top: 12px; border-top: 2px solid #0d2340; display: flex; justify-content: space-between; font-size: 12px }
  @media screen { body { max-width: 780px; margin: 30px auto; padding: 0 24px } }
</style></head><body>
<header>${logo}<span>Data sheet</span></header>
<h1>${esc(name)}</h1><h2>${esc(o.series)}</h2>
<table>${rows.map((r) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</table>
<p class="note">Dimensions in millimetres. Figures are from the Envisys brochure (2025) and may change with the specification you order; "On request" items are confirmed with the quotation.${o.brochure ? ` Full brochure: ${esc(o.brochure)}` : ''}</p>
<footer><span>Envisys Technologies Pvt. Ltd., Peenya Industrial Estate, Bengaluru</span><span>enquiry@envisystech.com · +91 99000 14150</span></footer>
</body></html>`
  return { name, html }
}

export function openDataSheet(o: SheetArgs) {
  const { name, html } = dataSheetHtml(o)
  const w = window.open('', '_blank')
  if (!w) {
    // pop-ups blocked: hand over the sheet as a file instead
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
    a.download = `${name.replace(/[^A-Za-z0-9-]+/g, '-')}-data-sheet.html`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 4000)
    return
  }
  w.document.open(); w.document.write(html); w.document.close()
  setTimeout(() => w.print(), 500)
}

/** The ET data sheet as a designed A4 page: where the model sits in the range, the code explained, key figures, then every section. */
function sheetHtml(series: string, d: SheetData, logo: string, brochure: string | undefined, origin: string) {
  const find = (re: RegExp) => d.sections.flatMap(([, r]) => r).find(([l]) => re.test(l))?.[1]
  const lead = (v?: string) => (v ?? '').replace(/\s*\(.*$/, '').replace(/\s+/g, ' ').trim()
  const tiles = ([['Working volume', lead(find(/^Working Volume/i))], ['Temperature range', lead(find(/^Temperature Range/i))], ['Humidity range', find(/^Relative Humidity Range/i)?.replace(/\s*@.*/, '') ?? ''],
    ['Ramp rate', lead(find(/^Temperature (Heating|Cooling) Rate/i)).replace(/K\s*\/\s*min\.?/i, '°C/min')], ['Inside, W × D × H', find(/^Interior/i) ?? ''], ['Heat load it removes', find(/^Live load/i)?.replace('Watts', 'W') ?? ''],
    // shakers and temperature forcing systems (rows other series do not have)
    ['Sine force', find(/^Sine force/i) ?? ''], ['Acceleration', find(/^Acceleration/i) ?? ''], ['Displacement', find(/^Displacement/i) ?? ''], ['Frequency range', find(/^Useful frequency/i) ?? ''],
    ['Cooling power', find(/^Cooling power/i) ?? ''], ['Transition time', find(/^Temperature transition/i) ?? '']] as [string, string][]).filter(([, v]) => v && v !== 'N/A')
  const m = d.code.match(/^E([TM])(\d+)-(\d+)([TH])(?:-(\d+)K)?(-D)?$/)
  const last = !m ? [] : m[1] === 'T' ? [m[5] ? `${m[5]}K` : '—', `Ramp rate, ${m[5] ?? 3} °C/min${m[5] ? '' : ' (standard)'}`] : [m[6] ? 'D' : '—', m[6] ? 'Bench-top (desk) model' : 'Floor model']
  const key = m ? [[`E${m[1]}`, 'Series'], [m[2], 'Volume, litres'], [`${m[3]}${m[4]}`, `Down to −${m[3]} °C, ${m[4] === 'H' ? 'temperature and humidity' : 'temperature only'}`], last] : []
  const notes = d.notes.join(' ').split(/\s(?=\*)/).filter(Boolean)
  const font = (f: string, w: number) => `@font-face{font-family:'${f.split('-')[0]}';src:url('${origin}/fonts/${f}.woff2') format('woff2');font-weight:${w}}`
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(d.code)} · data sheet · Envisys</title>
<style>
  ${font('Geist-SemiBold', 600)}${font('Geist-Bold', 700)}
  @page { size: A4; margin: 13mm 13mm 14mm }
  * { box-sizing: border-box }
  :root { color-scheme: light; --ink: #0d2340; --line: #d5dde8; --or: #e2601a }
  body { margin: 0; background: #fff; font: 12.5px/1.5 Helvetica, Arial, sans-serif; color: var(--ink); -webkit-print-color-adjust: exact; print-color-adjust: exact }
  header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 10px; border-bottom: 2px solid var(--ink) }
  header b { font: 600 12px Geist, Helvetica, sans-serif; letter-spacing: .16em; text-transform: uppercase }
  .crumb { margin: 16px 0 4px; font: 600 13px Geist, Helvetica, sans-serif; letter-spacing: .04em; color: #5a6b82 }
  .crumb i { font-style: normal; margin: 0 6px; color: var(--or) }
  .hero { display: grid; grid-template-columns: 1fr 150px; gap: 18px; align-items: end }
  h1 { margin: 0; font: 600 54px/0.95 Geist, Helvetica, sans-serif; letter-spacing: .01em }
  .mean { margin: 4px 0 0; font-size: 14px; color: #3b4d66 }
  .hero img { width: 150px; height: 190px; object-fit: contain; justify-self: end }
  .key { display: grid; grid-template-columns: repeat(4, 1fr); margin: 14px 0 16px; border: 1px solid var(--line); border-radius: 8px; overflow: hidden }
  .key div { padding: 8px 10px; border-left: 1px solid var(--line) } .key div:first-child { border-left: 0 }
  .key b { display: block; font: 700 20px Geist, Helvetica, sans-serif; color: var(--or) } .key span { font-size: 10.5px; color: #5a6b82 }
  .tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 18px }
  .tiles div { padding: 10px 12px; border-radius: 8px; background: #eef3f9 }
  .tiles span { display: block; font-size: 10.5px; letter-spacing: .06em; text-transform: uppercase; color: #5a6b82 }
  .tiles b { display: block; margin-top: 2px; font: 700 17px/1.2 Geist, Helvetica, sans-serif }
  h2 { margin: 16px 0 4px; padding-bottom: 4px; border-bottom: 1.5px solid var(--or); font: 600 20px Geist, Helvetica, sans-serif; letter-spacing: .02em; break-after: avoid }
  table { width: 100%; border-collapse: collapse }
  tr { break-inside: avoid }
  td { padding: 5px 4px; border-bottom: 1px solid var(--line); vertical-align: top }
  td:first-child { width: 38%; color: #4a5b73 } td:last-child { font-weight: 600 }
  .notes { margin-top: 14px; font-size: 10px; line-height: 1.5; color: #5a6b82 } .notes p { margin: 0 0 3px }
  footer { margin-top: 16px; padding-top: 8px; border-top: 2px solid var(--ink); display: flex; justify-content: space-between; font-size: 10.5px }
  @media screen { body { max-width: 820px; margin: 24px auto; padding: 0 22px } }
</style></head><body>
<header>${logo}<b>Technical data sheet</b></header>
<div class="crumb">${esc(series)}<i>›</i>${esc(d.model)}<i>›</i>${esc(d.code)}</div>
<div class="hero"><div><h1>${esc(d.code)}</h1><p class="mean">${esc(d.meaning)}</p></div>${d.image ? `<img src="${esc(d.image)}" alt="">` : ''}</div>
${key.length ? `<div class="key">${key.map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div>` : ''}
<div class="tiles">${tiles.map(([l, v]) => `<div><span>${esc(l)}</span><b>${esc(v)}</b></div>`).join('')}</div>
${d.sections.map(([t, rows]) => `<h2>${esc(t)}</h2><table>${rows.map(([l, v]) => `<tr><td>${esc(l)}</td><td>${esc(v)}</td></tr>`).join('')}</table>`).join('')}
<div class="notes">${notes.map((n) => `<p>${esc(n)}</p>`).join('')}<p>Figures from ${esc(d.source ?? 'the Envisys data sheet')}. Specifications may change; the quotation confirms the final figures.${brochure ? ` Brochure: ${esc(brochure)}` : ''}</p></div>
<footer><span>Envisys Technologies Pvt. Ltd. · Peenya Industrial Estate, Bengaluru</span><span>enquiry@envisystech.com · +91 99000 14150</span></footer>
</body></html>`
}

const logoSvg = (w = 160) => `<svg viewBox="${LOGO.viewFull}" width="${w}" xmlns="http://www.w3.org/2000/svg"><g fill="#002868">${LOGO.ink.letters.map((l) => `<path d="${l.d}"/>`).join('')}<path d="${LOGO.ink.dot.d}"/><path d="${LOGO.tag.d}" fill-rule="evenodd"/><path d="${LOGO.reg.d}" fill-rule="evenodd"/></g><g fill="#08d0e0">${LOGO.blue.letters.map((l) => `<path d="${l.d}"/>`).join('')}${LOGO.blue.dots.map((d) => `<path d="${d.d}"/>`).join('')}</g></svg>`

/**
 * A model's data sheet as a PDF file (public/datasheets, made by tools/datasheets.mjs from this same code). The tab opens at once
 * (inside the click, so no pop-up blocker); a model without a PDF yet gets the printable page in it instead.
 */
export function openSheetPdf(code: string, o: SheetArgs) {
  const url = `/datasheets/${code.replace(/[^A-Za-z0-9.-]+/g, '-')}.pdf`
  const w = window.open('', '_blank')
  if (!w) { location.href = url; return }
  w.document.write('<!doctype html><title>Data sheet</title><p style="font:14px Helvetica,Arial,sans-serif;padding:24px">Opening the data sheet…</p>')
  fetch(url, { method: 'HEAD' }).then((r) => {
    if (r.ok && (r.headers.get('content-type') ?? '').includes('pdf')) { w.location.href = url; return }
    const { html } = dataSheetHtml(o)
    w.document.open(); w.document.write(html); w.document.close(); setTimeout(() => w.print(), 500)
  }).catch(() => { w.location.href = url })
}

/**
 * Models side by side, as chosen on the page, on an A4 landscape sheet; the print dialog saves it as a PDF. Made on the spot
 * because any mix of models can be compared.
 */
export function openComparison(o: { series: string; title: string; source?: string; models: { code: string; meaning?: string }[]; sections: [string, [string, string[]][]][]; notes?: string[] }) {
  const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  const font = (f: string, w: number) => `@font-face{font-family:'${f.split('-')[0]}';src:url('${location.origin}/fonts/${f}.woff2') format('woff2');font-weight:${w}}`
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(o.models.map((m) => m.code).join(' vs '))} · comparison · Envisys</title>
<style>
  ${font('Geist-SemiBold', 600)}${font('Geist-Bold', 700)}
  @page { size: A4 landscape; margin: 12mm 12mm 13mm }
  * { box-sizing: border-box }
  :root { color-scheme: light; --ink: #0d2340; --line: #d5dde8; --or: #e2601a }
  body { margin: 0; background: #fff; font: 11.5px/1.45 Helvetica, Arial, sans-serif; color: var(--ink); -webkit-print-color-adjust: exact; print-color-adjust: exact }
  header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 8px; border-bottom: 2px solid var(--ink) }
  header b { font: 600 11px Geist, Helvetica, sans-serif; letter-spacing: .16em; text-transform: uppercase }
  h1 { margin: 12px 0 10px; font: 600 26px Geist, Helvetica, sans-serif }
  table { width: 100%; border-collapse: collapse; table-layout: fixed }
  thead th { padding: 8px 6px; text-align: left; vertical-align: top; background: #eef3f9 }
  thead th b { display: block; font: 700 16px Geist, Helvetica, sans-serif } thead th span { font-size: 10px; font-weight: 400; color: #4a5b73 }
  th.lab { width: 26% }
  tr { break-inside: avoid }
  td, tbody th { padding: 5px 6px; border-bottom: 1px solid var(--line); vertical-align: top; text-align: left }
  tbody th { font-weight: 400; color: #4a5b73 } td { font-weight: 600 }
  .sec th { padding-top: 12px; color: var(--or); font: 600 11px Geist, Helvetica, sans-serif; letter-spacing: .1em; text-transform: uppercase; border-bottom: 1.5px solid var(--or) }
  .notes { margin-top: 10px; font-size: 9.5px; color: #5a6b82 } .notes p { margin: 0 0 2px }
  footer { margin-top: 12px; padding-top: 6px; border-top: 2px solid var(--ink); display: flex; justify-content: space-between; font-size: 10px }
  @media screen { body { max-width: 1100px; margin: 24px auto; padding: 0 22px } }
</style></head><body>
<header>${logoSvg(150)}<b>Model comparison · ${esc(date)}</b></header>
<h1>${esc(o.title)}</h1>
<table><thead><tr><th class="lab"></th>${o.models.map((m) => `<th><b>${esc(m.code)}</b>${m.meaning ? `<span>${esc(m.meaning)}</span>` : ''}</th>`).join('')}</tr></thead>
${o.sections.map(([t, rows]) => `<tbody>${t ? `<tr class="sec"><th colspan="${o.models.length + 1}">${esc(t)}</th></tr>` : ''}${rows.map(([l, v]) => `<tr><th>${esc(l)}</th>${v.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody>`).join('')}
</table>
<div class="notes">${(o.notes ?? []).map((n) => `<p>${esc(n)}</p>`).join('')}<p>Figures from ${esc(o.source ?? 'the Envisys brochure (2025)')}. Specifications may change; the quotation confirms the final figures.</p></div>
<footer><span>Envisys Technologies Pvt. Ltd. · Peenya Industrial Estate, Bengaluru</span><span>enquiry@envisystech.com · +91 99000 14150</span></footer>
</body></html>`
  const w = window.open('', '_blank')
  if (!w) return
  w.document.open(); w.document.write(html); w.document.close()
  setTimeout(() => w.print(), 600)
}
