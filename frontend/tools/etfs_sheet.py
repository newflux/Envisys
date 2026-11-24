"""ETFS V1 temperature forcing systems (ETFS300, ETFS700, ETFS1500) as site data: src/data/etfs-specs.json, the same shape as et-specs.json.
Source: company-data/ETFS/specs/ETFS-40T-V1-R2 300W.docx and ETFS-40T-V1-R2 700W & 1500W.docx (Word tables, typed in here once;
check them when the offers are revised). usage: python tools/etfs_sheet.py"""
import json, os

OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'data', 'etfs-specs.json')
LABELS = {
    'General': ['Cooling power', 'Thermal head', 'External dimensions (W × D × H)', 'Net weight', 'Type of cooling', 'Condenser',
                'Heat rejection from the condenser', 'Board mounting pitch', 'Thermal head distance from the cooler', 'Noise level', 'Exterior', 'Wheels'],
    'Temperature': ['Temperature range', 'Temperature transition time', 'Temperature accuracy', 'Temperature sensor'],
    'Instrumentation and control': ['Temperature controller', 'Touch screen', 'Communication', 'Data recording'],
    'Refrigeration': ['Refrigeration system', 'Compressor', 'Refrigerant'],
    'Electrical': ['Power supply', 'Maximum power rating', 'Maximum current rating', 'Power supply cable'],
    'Site': ['Ambient temperature', 'Ambient humidity', 'Dry air / GN2 connection', 'Chilled water', 'Condensate drain'],
}
COMMON = {
    'Type of cooling': 'Conduction cooling', 'Board mounting pitch': '63.25 mm and 70.5 mm (other pitches to order)', 'Thermal head distance from the cooler': '2.5 m',
    'Noise level': '65–68 dB(A)', 'Exterior': '2 mm CRCA, powder-coated panels', 'Wheels': '4 heavy-duty castors with levelling pads',
    'Temperature range': '+50 °C to −40 °C', 'Temperature accuracy': '±2.5 to 3 °C (varies with the dynamic load)', 'Temperature sensor': 'High-accuracy T-type thermocouple',
    'Temperature controller': 'Microprocessor-based single set-point PID controller', 'Touch screen': '4″ TFT, for the safety parameters',
    'Communication': 'RS-485 Modbus and Ethernet: data export (FTP server) and remote monitoring through VNC viewer', 'Data recording': 'Yes',
    'Refrigeration system': 'Cascade refrigeration', 'Refrigerant': 'R-404A / R-449A / R-452 and R-23', 'Power supply cable': '5 m',
    'Ambient temperature': '15 to 30 °C', 'Ambient humidity': '20–80 % RH', 'Dry air / GN2 connection': 'G ¼″ female, 1–2 bar (supplied by the customer)', 'Condensate drain': 'G ½″, at the rear',
}
AIR = dict(COMMON, **{
    'Cooling power': '300 W at 0 °C', 'Thermal head': '40 mm, circular', 'External dimensions (W × D × H)': '500 × 680 × 630 mm', 'Net weight': '95 kg',
    'Condenser': 'Air-cooled heat exchanger', 'Heat rejection from the condenser': '6000 Btu/hr', 'Temperature transition time': '180–220 s',
    'Compressor': 'Reciprocating, hermetically sealed', 'Power supply': '1 phase, 180–240 V AC + E + N, 50/60 Hz (other voltages for the destination country)',
    'Maximum power rating': '1.5 kW', 'Maximum current rating': '7 A', 'Chilled water': '',
})
WATER = dict(COMMON, **{
    'Cooling power': ['700 W at 0 °C', '1500 W at 0 °C'], 'Thermal head': '60.5 × 60.5 mm, interchangeable front flange to the chip size',
    'External dimensions (W × D × H)': ['680 × 880 × 760 mm', '780 × 800 × 1050 mm'], 'Net weight': ['165 kg', '200 kg'],
    'Condenser': 'Water-cooled heat exchanger', 'Heat rejection from the condenser': '', 'Temperature transition time': ['150–180 s', '60–80 s'],
    'Compressor': 'Reciprocating, hermetic', 'Power supply': '3 phase, 380–440 V AC + E + N, 50/60 Hz (other voltages for the destination country)',
    'Maximum power rating': ['4 kW', '8 kW'], 'Maximum current rating': ['6 A', '12 A'], 'Chilled water': 'Supply and pipe line from the chiller supplied by the customer',
})
NOTES = ['Dimensions may vary slightly at the design stage; the dimensional drawing is sent once the design is complete.',
         'Board mounting pitches are standard and can be changed when ordering.', 'Dry air or GN2 is supplied by the customer and purged around the head against icing.']

def sheet(models, v):
    n = len(models)
    secs = []
    for title, labels in LABELS.items():
        rows = []
        for l in labels:
            vals = v[l] if isinstance(v[l], list) else [v[l]] * n
            assert len(vals) == n, (models, l)
            if any(vals): rows.append([l, vals])
        secs.append([title, rows])
    return {'models': models, 'hmodels': [], 'sections': secs, 'notes': NOTES}

out = {'Air-cooled': {'-40': sheet(['ETFS300'], AIR)}, 'Water-cooled': {'-40': sheet(['ETFS700', 'ETFS1500'], WATER)}}
json.dump(out, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('wrote', os.path.normpath(OUT))
