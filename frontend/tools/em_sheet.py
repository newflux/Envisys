"""The EM-series (Mini) model table as site data: src/data/em-specs.json, the same shape as et-specs.json.
Source: company-data/EM/specs/EM-SERIES MODELS.pdf (a PDF, not a spreadsheet, so the values are typed in here once; check them
against the PDF when it is revised). usage: python tools/em_sheet.py
Shape: { "<format>": { "<low>": { models, hmodels, sections: [[title, [[label, [value per model]]]]], notes } } }"""
import json, os

OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'data', 'em-specs.json')
NA = 'N/A'

def sheet(models, hmodels, v):
    """v: label -> one value for every model, or a list with one value per model."""
    n = len(models)
    row = lambda label: [label, v[label] if isinstance(v[label], list) else [v[label]] * n]
    secs = [
        ('Overview', ['Working volume']),
        ('Performance', ['Temperature range', 'Control accuracy', 'Temperature uniformity', 'Temperature heating rate', 'Temperature cooling rate', 'Live load compensation', 'Relative humidity range', 'Relative humidity accuracy']),
        ('Dimensions', ['Interior dimensions (test space)', 'Exterior dimensions']),
        ('Mechanical parameters', ['Dead load on floor', 'Dead load on trays', 'No. of tray slots', 'Tray type', 'Trays supplied', 'Viewing window', 'Chamber air flow rate', 'Air flow motor', 'Port holes', 'Total weight', 'Packing weight']),
        ('Installation site requirements', ['Power supply', 'Connected load / current (max)', 'Humidity mode peak current', 'Chamber drain', 'Water supply for humidity', 'Max water consumption', 'Condenser', 'Max heat dissipation', 'Max noise level', 'Working ambient condition']),
        ('Refrigeration system', ['Refrigeration system', 'Evaporator', 'Compressor type', 'Compressor capacity', 'Running current, cooling', 'Refrigerants', 'Refrigerant quantity']),
        ('Heating system', ['Heater type', 'Heater capacity', 'Heater running current']),
        ('Humidity system', ['Humidity heater capacity']),
        ('Instrumentation', ['Controller']),
    ]
    for _, labels in secs:
        for l in labels:
            vals = v[l] if isinstance(v[l], list) else [v[l]] * n
            assert len(vals) == n, (models, l)
    return {'models': models, 'hmodels': hmodels, 'sections': [[t, [row(l) for l in ls]] for t, ls in secs], 'notes': NOTES}

NOTES = ['* Temperature ramp rate is for the full range of the model (empty chamber) at 22-25 °C ambient and rated voltage (230/415 V AC, 50 Hz).',
         '** External dimensions exclude protruding components.', '*** Measured 1 m in front of the chamber in a non-reverberating room.',
         '**** The chamber works above the specified ambient condition, but the ramp rate is not guaranteed.']

COMMON = {
    'Relative humidity accuracy': '±3 % RH', 'Port holes': 'One 65 mm port on the right side as standard; more on request',
    'Trays supplied': 'One mesh tray as standard; more mesh or rod trays on request', 'Chamber drain': '1/2-inch BSP female, gravity drain',
    'Condenser': 'Air-cooled condenser', 'Working ambient condition': '15 to 35 °C and 10 to 90 % RH, no condensation',
    'Evaporator': 'Copper finned coil', 'Heater type': 'Stainless-steel rod heater', 'Controller': '7-inch colour touch screen',
}
BENCH = dict(COMMON, **{
    'Working volume': ['30 litres (1 cu.ft)', '64 litres (2.3 cu.ft)'], 'Temperature range': '−30 to 100 °C (−22 to 212 °F)',
    'Control accuracy': '±0.5 °C (up to 100 °C)', 'Temperature uniformity': '±1.0 °C (up to 100 °C)',
    'Temperature heating rate': ['2.5 K/min', '1.8 K/min'], 'Temperature cooling rate': ['1.8 K/min', '1.0 K/min'], 'Live load compensation': '100 W at 0 °C',
    'Relative humidity range': NA, 'Relative humidity accuracy': NA,
    'Interior dimensions (test space)': ['300 × 300 × 350 mm', '400 × 400 × 400 mm'], 'Exterior dimensions': ['450 × 1035 × 700 mm', '550 × 1135 × 750 mm'],
    'Dead load on floor': ['5 kg', '8 kg'], 'Dead load on trays': '1 kg UDL', 'No. of tray slots': '3',
    'Tray type': 'SS 304 wire mesh (8 × 20) with 4 mm support rod', 'Viewing window': NA, 'Chamber air flow rate': '8-inch fan, 200 CFM',
    'Air flow motor': '1/10 HP, 1 phase, 4 pole, 200 mm L shaft', 'Total weight': ['130 kg', '150 kg'], 'Packing weight': ['140 kg', '155 kg'],
    'Power supply': '230 V AC ±5 %, 1 phase, 50/60 Hz, 2-wire + earth; other voltages for the destination country',
    'Connected load / current (max)': '2.5 kW / 11 A', 'Humidity mode peak current': NA, 'Water supply for humidity': NA, 'Max water consumption': NA,
    'Max heat dissipation': '6,000 Btu/hr', 'Max noise level': '65 dB(A)', 'Refrigeration system': 'Single-stage mechanical',
    'Compressor type': 'Hermetically sealed (MS 34 FB)', 'Compressor capacity': '0.75 kW', 'Running current, cooling': '8 A', 'Refrigerants': 'R-404A',
    'Refrigerant quantity': ['0.6 kg', '0.7 kg'], 'Heater capacity': '0.5 kW × 1', 'Heater running current': '3 A', 'Humidity heater capacity': NA,
})
FLOOR = dict(COMMON, **{
    'Working volume': ['64 litres (2.3 cu.ft)', '80 litres (2.8 cu.ft)', '100 litres (3.5 cu.ft)'], 'Control accuracy': '±1 °C (up to 150 °C)',
    'Temperature uniformity': '±1.5 °C (up to 125 °C)', 'Relative humidity range': '35 to 95 % RH at 20 to 85 °C',
    'Interior dimensions (test space)': ['400 × 400 × 400 mm', '400 × 400 × 500 mm', '500 × 400 × 500 mm'],
    'Exterior dimensions': ['650 × 1192 × 1580 mm', '650 × 1192 × 1680 mm', '750 × 1192 × 1680 mm'],
    'Dead load on floor': ['8 kg', '10 kg', '15 kg'], 'Dead load on trays': ['1 kg UDL', '2 kg UDL', '2 kg UDL'], 'No. of tray slots': ['3', '4', '4'],
    'Tray type': ['SS 304 wire mesh (8 × 20) with 4 mm support rod', 'SS 304 wire mesh (8 × 20) with 6 mm support rod', 'SS 304 wire mesh (8 × 20) with 6 mm support rod'],
    'Viewing window': '200 × 300 mm (W × H)', 'Chamber air flow rate': '12-inch fan, 1,200 CFM', 'Air flow motor': '1/2 HP, 3 phase, 4 pole, 250 mm L shaft',
    'Power supply': '415 V AC ±5 %, 3 phase, 50/60 Hz, 4-wire + earth; other voltages for the destination country',
    'Water supply for humidity': 'Continuous demineralised or RO water at 0.5 to 2 kg/cm²',
    'Max water consumption': ['8 litres (2 US gal) per day', '8 litres (2 US gal) per day', '12 litres (3 US gal) per day'],
    'Heater capacity': '0.5 kW × 4', 'Heater running current': '5 A', 'Humidity heater capacity': '1 kW × 1', 'Max noise level': '67 dB(A)',
})
F30 = dict(FLOOR, **{
    'Temperature range': '−30 to 150 °C (−22 to 302 °F)', 'Temperature heating rate': ['4 K/min', '3 K/min', '2.5 K/min'],
    'Temperature cooling rate': ['4 K/min', '3 K/min', '2.5 K/min'], 'Live load compensation': '400 W at 0 °C',
    'Total weight': ['250 kg', '300 kg', '350 kg'], 'Packing weight': ['260 kg', '310 kg', '360 kg'],
    'Connected load / current (max)': '4 kW / 10 A', 'Humidity mode peak current': '5 kW / 12 A', 'Max heat dissipation': '9,000 Btu/hr',
    'Refrigeration system': 'Single-stage mechanical', 'Compressor type': 'Hermetically sealed / scroll (ZF11-KQE / NTZ 048-4), 1 no.',
    'Compressor capacity': '2 kW / 0.9 kW', 'Running current, cooling': '4 A', 'Refrigerants': 'R-404A', 'Refrigerant quantity': ['1.3 kg', '1.5 kg', '1.6 kg'],
})
F60 = dict(FLOOR, **{
    'Temperature range': '−60 to 150 °C (−76 to 302 °F)', 'Temperature heating rate': ['4.2 K/min', '3.2 K/min', '2.5 K/min'],
    'Temperature cooling rate': ['4.2 K/min', '3.2 K/min', '2.5 K/min'], 'Live load compensation': '500 W at 0 °C',
    'Total weight': ['270 kg', '320 kg', '370 kg'], 'Packing weight': ['280 kg', '330 kg', '380 kg'],
    'Connected load / current (max)': '5 kW / 12 A', 'Humidity mode peak current': '6 kW / 14 A', 'Max heat dissipation': '12,000 Btu/hr',
    'Refrigeration system': 'Cascade mechanical', 'Compressor type': 'Hermetically sealed / scroll (ZF11-KQE / NTZ 048-4), 2 no.',
    'Compressor capacity': '0.9 kW × 2', 'Running current, cooling': '4 A + 4 A', 'Refrigerants': 'R-404A and R-23',
    'Refrigerant quantity': ['1.7 / 0.6 kg', '1.8 / 0.7 kg', '1.8 / 0.7 kg'],
})
out = {
    'Floor': {'-30': sheet(['EM64-30T', 'EM80-30T', 'EM100-30T'], ['EM64-30H', 'EM80-30H', 'EM100-30H'], F30),
              '-60': sheet(['EM64-60T', 'EM80-60T', 'EM100-60T'], ['EM64-60H', 'EM80-60H', 'EM100-60H'], F60)},
    'Bench top': {'-30': sheet(['EM30-30T-D', 'EM64-30T-D'], [], BENCH)},
}
json.dump(out, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('wrote', os.path.normpath(OUT))
