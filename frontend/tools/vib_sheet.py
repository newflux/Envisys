"""The EVS vibration shaker systems as site data: src/data/vib-specs.json, the same shape as et-specs.json.
Source: company-data/VIB/specs/Vibration Shaker Machine - Technical Specfication.pdf (model pages, shaker + matched DSA amplifier).
EVS-200-590-W has no model page there, so its figures come from the leaflet table (Electrodynamic Vibration Shaker Leaflet.pdf).
usage: python tools/vib_sheet.py "../company-data/VIB/specs/Vibration Shaker Machine - Technical Specfication   .pdf"
Shape: { "<force range>": { "all": { models, hmodels, sections: [[title, [[label, [value per model]]]]], notes } } }"""
import json, os, re, sys
from pypdf import PdfReader

OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'data', 'vib-specs.json')

# label as printed (start of line) -> label on the site, and the section it belongs to
ROWS = [
    ('Armature Diameter', 'Armature diameter', 'Performance'), ('Sine Force', 'Sine force (peak)', 'Performance'),
    ('Random Force', 'Random force (rms)', 'Performance'), ('Shock Force', 'Shock force (rms)', 'Performance'),
    ('Acceleration', 'Acceleration (sine)', 'Performance'), ('Velocity', 'Velocity (sine peak)', 'Performance'),
    ('Displacement', 'Displacement (pk-pk)', 'Performance'), ('Axial Resonance', 'Axial resonance (±5 %)', 'Performance'),
    ('Useful Frequency Range', 'Useful frequency range', 'Performance'),
    ('Moving Element Mass', 'Moving element mass', 'Shaker'), ('Internal Load Capability', 'Internal load capability', 'Shaker'),
    ('Suspension Axial Stiffness', 'Suspension axial stiffness', 'Shaker'), ('Suspension Cross-Axial', 'Suspension cross-axial stiffness', 'Shaker'),
    ('Stray Magnetic Field', 'Stray magnetic field (150 mm above the armature)', 'Shaker'), ('Cooling Air Flow', 'Cooling air flow', 'Shaker'),
    ('Compressed Air', 'Compressed air (from the site)', 'Shaker'), ('Shaker Body Mass', 'Shaker body mass', 'Shaker'),
    ('Dimensions', 'Shaker dimensions, L × W × H', 'Shaker'),
    ('Power Output', 'Amplifier power output', 'Amplifier'), ('Total Harmonic Distortion', 'Total harmonic distortion', 'Amplifier'),
    ('Input Impedance', 'Input impedance', 'Amplifier'), ('Input Sensitivity', 'Input sensitivity', 'Amplifier'),
    ('Signal-to-Noise Ratio', 'Signal-to-noise ratio', 'Amplifier'), ('Power Efficiency', 'Power efficiency', 'Amplifier'),
]
STOP = ('Protection Interlocks', 'Safety Compliance', 'SHAKER CHARACTERISTICS', 'AMPLIFIER CHARACTERISTICS', 'TECHNICAL SPECIFICATIONS',
        'Armature Insert Pattern', 'Notes:', 'Cooling', 'A dedicated', 'distilled', 'SYSTEM PERFORMANCE', 'Mains Input', 'Phase,', 'User Safety',
        'System complies', 'w.r.t.', 'Input', 'Cooling,', 'customer', 'requirements')

def unspace(line):
    """'6 0 0  k g f  ( 6  k N )' -> '600 kgf (6 kN)'; ordinary lines are left alone."""
    parts = line.split('  ')
    if len(line) > 3 and all(len(w) <= 1 for p in parts for w in p.split(' ')):
        return ' '.join(p.replace(' ', '') for p in parts)
    return re.sub(r'(?<=\S) (?=\S)', '', line).replace('  ', ' ') if re.search(r'(\S ){5,}', line) else line

def tidy(v):
    v = re.sub(r'(\d) m m', r'\1 mm', v).replace('gau ss', 'gauss').replace('contr ollers', 'controllers').replace('m/sec', 'm/s').replace('kgf(', 'kgf (').replace('(mm)', 'mm')
    v = re.sub(r'(\d)(kg|kN\))', r'\1 \2', v).replace('  ', ' ').strip()
    return v.replace(' x ', ' × ')

def model_pages(pages):
    """Yield (codes, lines) for every model sheet: the codes before SYSTEM PERFORMANCE, then the lines up to the notes."""
    i = 0
    while i < len(pages):
        ls = [unspace(l.strip()) for l in pages[i].split('\n') if l.strip()]
        if 'SYSTEM PERFORMANCE' in ls:
            k = ls.index('SYSTEM PERFORMANCE')
            codes = [re.sub(r'\s*[–—-]\s*', '-', c).replace('EVS ', 'EVS-') for c in ls[:k] if re.match(r'^EVS\s*[–—-]?\s*\d{3}\s*[–—-]', c)]  # a code, not the 'EVS 180 SERIES' heading
            body = ls[k + 1:]
            nxt = [unspace(l.strip()) for l in pages[i + 1].split('\n') if l.strip()]
            yield codes, body + nxt
            i += 2
        else:
            i += 1

def parse(lines, n):
    out, cur, vals = {}, None, []
    def flush():
        if cur is None: return
        v = [x for x in vals if not x.endswith('*') or len(x) > 2]
        if n > 1 and len(v) % n == 0 and len(v) >= n:
            k = len(v) // n
            out[cur] = [tidy(' '.join(v[j * k:(j + 1) * k])) for j in range(n)]
        elif v:
            out[cur] = [tidy(' '.join(v))] * n
    for l in lines:
        hit = next((r for r in ROWS if l.startswith(r[0])), None)
        if l == 'ness': continue  # the end of 'Suspension Cross-Axial Stiff-ness', wrapped onto its own line
        if hit or l.startswith(STOP):
            flush(); cur, vals = (hit[1] if hit else None), []
            continue
        if cur: vals.append(l)
    flush()
    return out

pdf = sys.argv[1] if len(sys.argv) > 1 else '../company-data/VIB/specs/Vibration Shaker Machine - Technical Specfication   .pdf'
pages = [p.extract_text() or '' for p in PdfReader(pdf).pages]
models, data = [], {}
for codes, lines in model_pages(pages):
    rows = parse(lines, len(codes))
    for j, c in enumerate(codes):
        models.append(c); data[c] = {k: v[j] for k, v in rows.items()}

# fixes for what the PDF text run-together loses (checked against the printed pages)
fix = {
    'EVS-006-180': {'Armature diameter': '180 mm'},  # not on its model page; from the leaflet
    'EVS-050-450-48K': {'Acceleration (sine)': '100 g', 'Velocity (sine peak)': '1.8 m/s'},
    'EVS-060-450-52K': {'Acceleration (sine)': '100 g', 'Velocity (sine peak)': '1.8 m/s'},
    'EVS-040-450-40K': {'Velocity (sine peak)': '1.8 m/s'},
}
for c, f in fix.items():
    if c in data: data[c].update(f)
# EVS-200-590-W: leaflet only (no model page)
models.append('EVS-200-590-W')
data['EVS-200-590-W'] = {'Armature diameter': '590 mm', 'Sine force (peak)': '20000 kgf (200 kN)', 'Random force (rms)': '20000 kgf (200 kN)',
    'Shock force (rms)': '40000 kgf (400 kN)', 'Displacement (pk-pk)': '38 mm / 51 mm', 'Moving element mass': '200 kg',
    'Internal load capability': '1000 kg', 'Compressed air (from the site)': '6–7 bar', 'Amplifier power output': '280 kVA'}

def force_range(c):
    kn = int(c.split('-')[1])
    return 'Low force' if kn <= 15 else 'Medium force' if kn <= 60 else 'High force'

NOTES = ['Shock force is for transient shock operation; the higher displacement figure applies to transient shock.',
         'Compressed air is supplied by the customer at the installation site. Amplifier distortion is measured on a pure resistive load.',
         'Shakers up to 60 kN are air-cooled; 90 kN and above are water-cooled, with a dedicated distilled-water cooling system.',
         'Specifications may be tailored on request. Contact Envisys for the optimum system for your test.']
out = {}
for rng in ['Low force', 'Medium force', 'High force']:
    ms = [m for m in models if force_range(m) == rng]
    secs = []
    for title in ['Performance', 'Shaker', 'Amplifier']:
        rows = [[lab, [data[m].get(lab, '') for m in ms]] for _, lab, t in ROWS if t == title]
        secs.append([title, [r for r in rows if any(r[1])]])
    out[rng] = {'all': {'models': ms, 'hmodels': [], 'sections': secs, 'notes': NOTES}}

# checks: every documented system is here, and the key figures are filled for each
assert len(models) == 14, models  # 13 model pages + EVS-200 from the leaflet
for m in models:
    for k in ['Sine force (peak)', 'Random force (rms)', 'Shock force (rms)', 'Displacement (pk-pk)', 'Moving element mass', 'Internal load capability', 'Amplifier power output']:
        assert data[m].get(k), (m, k)
    assert re.fullmatch(r'\d+ kgf \(.*\d kN\)', data[m]['Sine force (peak)']), (m, data[m]['Sine force (peak)'])
json.dump(out, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('wrote', os.path.normpath(OUT), len(models), 'systems')
for m in models: print(m, '|', ' | '.join(f"{k.split(' (')[0]}={v}" for k, v in data[m].items()))
