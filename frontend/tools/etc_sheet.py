"""ETC industrial water chillers as site data: src/data/etc-specs.json, the same shape as the other *-specs.json files.
Source: company-data/ETC/specs/ETC <n>TR-IR.pdf, one installation-requirement sheet per model.
usage: PYTHONIOENCODING=utf8 python tools/etc_sheet.py"""
import fitz, glob, json, os, re

HERE = os.path.dirname(__file__)
SRC = os.path.join(HERE, '..', '..', 'company-data', 'ETC', 'specs')
OUT = os.path.join(HERE, '..', 'src', 'data', 'etc-specs.json')

def read(f):
    t = fitz.open(f)[0].get_text()
    kv = {re.sub(r'\s+', ' ', a.strip()).replace('NUMER', 'NUMBER'): b.strip() for a, b in re.findall(r'^([A-Z /]+?)\s*:\s*(.+)$', t, re.M)}
    tr = re.search(r'ETC ([\d.]+)TR', kv['MODEL']).group(1)
    return tr, kv

num = lambda s: re.search(r'[\d,.]+', s).group(0).replace(',', '')
inch = lambda s: re.sub(r'[_\s]', '', s.split('"')[0]).replace('1/4', '¼').replace('1/2', '½').replace('3/4', '¾') + '″'  # '1_ 1/4"' -> '1¼″'
def fan(s):
    v = int(num(s))
    return 37500 if v == 375000 else v  # the 25 TR sheet says 375000 CFM, a typo: every other model is 1,500 CFM per TR

def rows(tr, kv):
    w, d, h = re.search(r'(\d+)X(\d+)X(\d+)', kv['EXTERNAL DIMENSIONS']).groups()
    noise = re.sub(r'\s*-\s*', '–', re.search(r'[\d\s-]+', kv['CHAMBER NOISE']).group(0).strip())
    return [
        ['General', [
            ['Cooling capacity', f'{tr} TR'],
            ['External dimensions (W × D × H)', f'{w} × {d} × {h} mm (approx.)'],
            ['Total weight', f'{num(kv["TOTAL WEIGHT"])} kg (approx.)'],
            ['Condensers', num(kv['NUMBER OF CONDENSER'])],
            ['Condenser fan air flow', f'{fan(kv["CONDENSER FAN FLOW RATE"]):,} CFM'],
            ['Max noise', f'{noise} dB(A) at 1 m'],
        ]],
        ['Water', [
            ['Water flow', f'{num(kv["MEDIA FLOW RATE"])} LPM at 3–4 bar'],
            ['DM water tank', f'{num(kv["DM WATER TANK CAPACITY"])} L per fill'],
            ['Water in / out connection', inch(kv['WATER IN/OUT CONNECTION SIZE'])],
            ['Drain', inch(kv['DRAIN']) + ' BSP female'],
        ]],
        ['Heat', [['Max heat rejected', f'{int(float(num(kv["MAX HEAT DISSIPATION"]))):,} kcal/h']]],
        ['Electrical', [
            ['Power supply', '415 V AC, 3 phase, 50/60 Hz, 3 wire + E'],
            ['Connected load', f'{num(kv["CONNECTED LOAD"])} kW (max)'],
            ['Max running current', f'{num(kv["MAX RUNNING CURRENT"])} A'],
            ['Main switch', f'{num(kv["MAIN SWITCH"])} A'],
            ['Mains cable', f'{num(kv["MAINS CABLE SIZE"])} mm², 4 core'],
        ]],
        ['Site', [
            ['Clear space around', f'{num(kv["SPACE"])} m'],
            ['Ambient', '15–40 °C, 10–90 % RH'],
        ]],
    ]

sheets = sorted((read(f) for f in glob.glob(os.path.join(SRC, 'ETC *TR-IR.pdf')) if '(1)' not in f), key=lambda x: float(x[0]))
assert [s[0] for s in sheets] == ['2', '3', '5', '7.5', '10', '15', '20', '25', '30', '40', '50'], [s[0] for s in sheets]
for tr, kv in sheets: assert 'AMBIENT TEMPERATURE REQUIRED' in kv and '15-40' in kv['AMBIENT TEMPERATURE REQUIRED'], tr

def group(part):
    models = [f'ETC{tr}' for tr, _ in part]
    per = [rows(tr, kv) for tr, kv in part]
    secs = [[t, [[l, [p[i][1][j][1] for p in per]] for j, (l, _) in enumerate(r)]] for i, (t, r) in enumerate(per[0])]
    return {'models': models, 'hmodels': [], 'sections': secs, 'notes': ['From the Envisys ETC installation-requirement sheets. Sizes and weights are approximate.']}

out = {'2 to 10 TR': {'all': group([s for s in sheets if float(s[0]) <= 10])}, '15 to 50 TR': {'all': group([s for s in sheets if float(s[0]) > 10])}}
v = out['15 to 50 TR']['all']
assert v['sections'][0][1][4][1][2] == '37,500 CFM' and v['sections'][1][1][0][1][-1] == '500 LPM at 3–4 bar', v['sections'][:2]
json.dump(out, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('wrote', os.path.normpath(OUT))
