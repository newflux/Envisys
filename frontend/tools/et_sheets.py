"""Read the company's ET-series data sheets (Revision folder, one workbook per ramp rate) into src/data/et-specs.json.
usage: python tools/et_sheets.py ../company-data/ET/sheets   -> rerun when a new revision arrives

Output: { "<rate>": { "<low>": { "models": [...T codes], "hmodels": [...H codes], "sections": [[title, [[label, [v per model]], ...]], ...],
          "notes": [...] } } }  rate in K/min (3, 5, 10, 15, 20), low = "-40" | "-70".
"""
import sys, os, re, json, glob
import openpyxl

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'data', 'et-specs.json')

def clean(v):
    if v is None: return ''
    s = str(v).replace('\n', ' ').strip()
    s = re.sub(r'\s+', ' ', s)
    s = re.sub(r'\(\s+', '(', re.sub(r'\s+\)', ')', s))   # '( 10 cu.ft )' -> '(10 cu.ft)'
    for a, b in [('Accurecy', 'accuracy'), ('compansation', 'compensation'), ('Requirment', 'requirement'), ('Refrigerents', 'refrigerants'),
                 ('Deminerilized', 'demineralised'), ('Continues', 'Continuous'), ('Hermitically', 'Hermetically'), ('hermatic', 'hermetic'),
                 ('sqaure', 'square'), ('requirments', 'requirements'), ('saperate', 'separate'), ('MODLES', 'MODELS')]:
        s = s.replace(a, b)
    return s

def sheet_rows(ws):
    """Cell values with merged ranges filled in, so a value spanning all models reaches every model column."""
    grid = [[c.value for c in r] for r in ws.iter_rows()]
    for rng in ws.merged_cells.ranges:
        v = grid[rng.min_row - 1][rng.min_col - 1]
        for r in range(rng.min_row - 1, rng.max_row):
            for c in range(rng.min_col - 1, rng.max_col):
                if r < len(grid) and c < len(grid[r]): grid[r][c] = v
    return [[clean(v) for v in r] for r in grid]

DIMS = ('Interior dimensions', 'Exterior dimensions')

def parse(ws):
    rows = sheet_rows(ws)
    models = hmodels = None
    sections, notes, cur, last = [], [], None, None
    for r in rows:
        label, vals = r[0], r[1:]
        if label.startswith('Temperature & Humidity') and models: hmodels = [v for v in vals if re.match(r'ET\d', v)]; continue
        if label == 'Temperature' and any(re.match(r'ET\d', v) for v in vals):
            models = [v for v in vals if re.match(r'ET\d', v)]; cur = ['Overview', []]; sections.append(cur); continue   # rows before the first title (working volume)
        if models is None: continue
        n = len(models)
        vals = vals[:n]
        if label.startswith('*'): notes.append(label); continue
        filled = [v for v in vals if v]
        if not label and filled and len(set(filled)) == 1 and not re.search(r'\d', filled[0]) and len(filled[0]) < 40:
            label, filled = filled[0], []              # some sheets put the section title in the model columns
        if label and (not filled or all(v == label for v in filled)):   # a section title (often merged across the row)
            cur = [label, []]; sections.append(cur); last = None; continue
        # continuation line of the row above (W / D / H, a second load line); the label is blank or repeated (merged down)
        if filled and last and (not label or label.rstrip('*').strip() == last[0]):
            sep = ' or ' if last[0].startswith('Connected Load') else ' · '
            last[1] = [(a + sep + b).strip(' ·') if b and b != a else a for a, b in zip(last[1], vals)]
            continue
        if not label or not filled or cur is None: continue
        if len(set(vals)) == 1 or all(v == '' for v in vals[1:]):   # one value for every model
            vals = [vals[0]] * n
        last = [label.rstrip('*').strip(), vals]
        cur[1].append(last)
    # W 650mm (25") · D 600mm (24") · H 800mm (31")  ->  650 × 600 × 800 mm
    for _, rs in sections:
        for row in rs:
            if row[0].startswith(DIMS):
                row[1] = [(' × '.join(re.findall(r'(\d+)\s*mm', v, re.I)) + ' mm') if len(re.findall(r'(\d+)\s*mm', v, re.I)) == 3 else v for v in row[1]]
    assert models, ws.title
    return {'models': models, 'hmodels': hmodels or [], 'sections': [s for s in sections if s[1]], 'notes': notes}

out = {}
for f in sorted(glob.glob(os.path.join(SRC, 'ET-SERIES *K MODELS*.xlsx'))):
    rate = re.search(r'(\d+)K MODELS', f).group(1)
    wb = openpyxl.load_workbook(f, data_only=True)
    sheets = [ws for ws in wb if 'FAQ' not in ws.title.upper()]
    # when a workbook holds an old and a revised copy, the revised (R1, R2...) one wins
    for low in ('40', '70'):
        cand = [ws for ws in sheets if re.search(r'-?\(?-?' + low + r'\b|' + low + 'T', ws.title)]
        rev = [ws for ws in cand if re.search(r'R\d', ws.title)] or cand
        assert rev, (f, low, [ws.title for ws in sheets])
        out.setdefault(rate, {})['-' + low] = parse(rev[-1])
        print(f'{rate:>3}K -{low}: {rev[-1].title!r:32} {out[rate]["-" + low]["models"]}')
# Company corrections (Nov 2026 review), applied on every rerun: internal figures off the site, ET150 humidity from 10 °C (the
# others from 20 °C; the sheets disagree), one 115 mm and one 65 mm port, no "other voltages" line, humidity heater shown by type
DROP = ('Compressor capacity', 'Ambient Compressor capacity', 'Running current - Cooling', 'Ambient - Running current - Cooling',
        'Ambient Running current - Cooling', 'Refrigerants quantity', 'Heater capacity', 'Heater running current',
        'Humidity mode peak running current', 'Air flow motor details')
for rate in out.values():
    for sh in rate.values():
        for sec in sh['sections']:
            keep = []
            for row in sec[1]:
                lab = row[0].rstrip('.').strip()
                if lab in DROP: continue
                if lab.startswith('Relative Humidity Range'):
                    row[1] = [re.sub(r'@\s*\d+\s*°C', '@ 10°C' if m.startswith('ET150') else '@ 20°C', v) for m, v in zip(sh['models'], row[1])]
                elif lab.startswith('Port holes'):
                    row[1] = ['One 115 mm port on the left and one 65 mm port on the right; more ports on request'] * len(row[1])
                elif lab.startswith('Power Supply'):
                    row[1] = [re.sub(r'[^\w()]*Optionally Available Voltage.*$', '', v) for v in row[1]]
                elif lab == 'Humidity heater capacity':
                    row[0], row[1] = 'Humidity heater type', ['Immersion heater in a stainless-steel humidity boiler'] * len(row[1])
                keep.append(row)
            sec[1] = keep
        sh['sections'] = [s for s in sh['sections'] if s[1]]
json.dump(out, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('wrote', os.path.normpath(OUT))
