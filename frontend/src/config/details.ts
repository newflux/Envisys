/**
 * The full technical file for a series: everything a buyer would otherwise phone for. Shown on its product page under the
 * specification. One entry per series, keyed by the product's slug; series without an entry show the short specification only.
 *
 * Source for 'temperature-forcing': Operating Manual ETFS-40T-1500W-3P-V2 (Envisys). Figures are copied as printed.
 */

export interface Lineup {
  title: string
  cols: string[]
  rows: (string[] | { group: string })[]       // a { group } row is a sub-heading across the table
  notes?: string[]
}

export interface Axis { label: string; unit: string; min: number; max: number; step: number }
export interface Chart { title: string; x: Axis; y: Axis; points: [number, number][]; area?: boolean; note?: string }

/**
 * The specification of a series. Everything is optional beyond the basics: the page shows what is here and lists, as "still to
 * come", only what is missing (see pendingCards). Fill a value in and it appears in its real place and drops off the list; when
 * a card has nothing left it goes, and when nothing is missing the whole block goes.
 */
export interface StudioModel {
  name: string; volume: string; w: number; d: number; h: number     // interior size in mm, as printed
  ext?: string; weight?: string; load?: string; cooling?: string; noise?: string   // per model: external size, weight, connected load, cooling, noise
}
export interface Studio {
  headline: [string, string, string][]
  bars: { label: string; unit: string; min: number; max: number; from: number; to: number; ticks: number[]; ext?: [number, number]; note?: string }[]
  models: StudioModel[]
  common: [string, string][]                                         // true for every model
  space?: string                                                     // what the interior is called ('Interior' by default, e.g. 'Basket' )
  rating?: string                                                    // for a machine, not a chamber (chillers): what `volume` holds ('Capacity'); the drawing is then the machine, without shelves
  na?: string[]                                                      // data that does not apply to this series (ids from NEEDS), so it is never asked for
  curves?: (Chart & { id: 'pull' | 'heat' | 'uniformity' | 'envelope' | 'ramp' })[]
  extra?: Partial<Record<'door' | 'shelves' | 'ports' | 'utilities' | 'floor' | 'clearance' | 'ambient' | 'heat', string>>
  options?: string[]
  standards?: string[]
  downloads?: { kind: 'drawing' | 'manual' | 'other'; label: string; href: string }[]
  perModel?: Record<string, [string, string][]>                      // extra rows known for one model only (its technical sheet), by model name
  envelope?: Envelope                                                // the operating envelope, drawn from this series' own ranges
  measured?: Measured                                                // heating and cooling recorded on a delivered chamber (its qualification report)
  qual?: Qual                                                        // how each chamber is qualified before it ships
}
/** A temperature change drawn at each rated ramp rate (straight lines from the rate: nominal, not measured curves). */
/** Temperature against time, read from a qualification report: one line per run, [minutes, °C] points. */
export interface Measured { title: string; explain: string[]; note: string; x?: string; xu?: string; tabs: { name: string; runs: { label: string; loaded?: boolean; pts: [number, number][] }[] }[] }
/** The qualification every chamber goes through, from a real report: the tests run, what was measured, what it is built from. */
export interface Qual { title: string; intro: string; tests: [string, string][]; facts: [string, string][]; parts: [string, string][]; note: string }
/** An operating envelope: what the chamber can hold, as regions on two real axes (nothing is drawn that is not in the spec). */
export interface Envelope {
  x: { label: string; unit: string; min: number; max: number; ticks: number[] }
  y: { label: string; unit: string; min: number; max: number; ticks: number[]; log?: boolean; top?: string; tickLabels?: Record<number, string> }
  regions: { x0: number; x1: number; y0: number; y1: number; label: string; tone: 'cold' | 'main' | 'ext' }[]
  note?: string
  title?: string
  explain?: string[]                                     // plain words beside the graph: what it shows and how to read it
  points?: [number, number][]                            // conditions held and recorded on a real chamber (x, y)
  pointsLabel?: string
}

export interface Detail {
  studio?: Studio
  model?: string                                  // the model the performance figures belong to
  headline?: [string, string, string][]           // the big figures: label, value, unit
  chart?: Chart
  measured?: Measured                             // measured curves with tabs (series without a studio)
  lineup?: Lineup[]                               // the model range, as in the brochure (the Table view of the specification)
  tables?: { title: string; rows: [string, string][]; groups?: { title: string; rows: [string, string][] }[] }[]
  build?: { title: string; points: string[] }[]   // how it is built, one card per subsystem
  notes?: string[]
}

export const details: Record<string, Detail> = {
  'temperature-forcing': {
    model: 'ETFS-40T-1500W-3P-V2',
    headline: [
      ['Temperature range', '−40 to +125', '°C'],
      ['Cooling capability', '1500', 'W at 0 °C'],
      ['With 2-phase cold plate head', '2800', 'W at 0 °C'],
      ['Transition time', '100 – 120', 's'],
      ['Accuracy', '±2.5 to 3', '°C, varies with load'],
      ['Thermal hose', '2 – 2.5', 'm, flexible']
    ],
    // the head temperature each unit holds against the chip's heat load: V1 from the charts in the ETFS-40T-V1-R2 offer, V2 from its own offer
    measured: {
      title: 'How cold the head holds under the chip’s load',
      explain: ['The more power the chip gives off, the warmer the head runs. Each line is the lowest temperature the cooling head held at a given chip load.', 'Pick the unit whose curve stays below your test temperature at your chip’s power.'],
      note: 'V1 curves at 25 °C and 60 % RH ambient, from the ETFS-40T-V1-R2 offer; V2 measured on the ETFS 1500 W V2 unit.',
      x: 'Chip heat load, W', xu: 'W',
      tabs: [
        { name: 'ETFS1500 · V1', runs: [{ label: 'Head temperature', pts: [[200, -49.5], [400, -40.5], [600, -32.9], [800, -26.5], [1000, -19.9], [1200, -12.5], [1400, -6.5], [1500, -1.1]] }] },
        { name: 'ETFS700 · V1', runs: [{ label: 'Head temperature', pts: [[200, -13.4], [400, -7.5], [700, -2.2]] }] },
        { name: 'ETFS1500 · V2', runs: [{ label: 'Head temperature', pts: [[200, -56.2], [400, -47.2], [600, -38.4], [800, -29.9], [1000, -21.4], [1200, -13.9], [1400, -6.3], [1500, -0.8]] }] }
      ]
    },
    tables: [
      {
        title: 'Performance',
        rows: [
          ['Temperature, minimum', '−40 °C'],
          ['Temperature, maximum', '125 °C'],
          ['Temperature controller', 'Touchscreen PLC based non-profiling PID controller'],
          ['Temperature accuracy', '±2.5 to 3 °C (varies with the load)'],
          ['Cooling capability', '1500 W at 0 °C (2800 W at 0 °C with the 2-phase cold plate head)'],
          ['Temperature transition time', '100 – 120 s'],
          ['Thermal head', '74 × 64 mm'],
          ['Chip connecting hole pitch', 'To the customer’s size'],
          ['Thermal head flexible hose', '2 – 2.5 m'],
          ['Condenser', 'Water cooled'],
          ['Sensor type', 'T-type thermocouple'],
          ['Communication', 'RS-485'],
          ['Noise', '63 – 68 dB(A)'],
          ['Rated power', '8.5 kW'],
          ['Power cable', '5 m']
        ]
      },
      {
        title: 'Model and size',
        rows: [
          ['Model', 'ETFS-40T-1500W-3P-V2'],
          ['Cooling head size', '74 × 64 mm (L × W)'],
          ['System dimensions', '700 × 900 × 1040 mm (W × D × H)'],
          ['Weight', '200 kg net'],
          ['Height', 'Under 1 m, fits beneath a work table'],
          ['Mobility', 'Four heavy-duty castor wheels']
        ]
      },
      {
        title: 'What your site needs',
        rows: [
          ['Space around the unit', '500 – 600 mm on three sides (not the front)'],
          ['Connected load', '9 kW maximum']
        ],
        groups: [
          { title: 'Electrical', rows: [['Supply', '3 phase, 380 – 480 V AC ±5 %, 50/60 Hz, 4 wire + E'], ['Power', '8 kW'], ['Current', '12 A']] },
          { title: 'Chilled water', rows: [['Connection', '½″ QRC (½″ BSP, ⅝″ 2 – 3 m flexible hose and strainer supplied)'], ['Temperature', '18 – 22 °C'], ['Pressure', '2 – 4 bar'], ['Differential pressure, in v/s out', '1 – 2 bar'], ['Flow rate', '15 – 20 LPM'], ['Water quality', 'Clean, particles under 100 µm, pH 6 – 7']] },
          { title: 'Compressed air (dry)', rows: [['Connection', '8 mm PU connector'], ['Pressure', '1 – 2 bar'], ['Dry air', '0.5 – 0.6 CFM at 2 – 3 bar']] },
          { title: 'Room', rows: [['Ambient temperature', '18 – 25 °C'], ['Ambient humidity', '20 – 80 % RH']] },
          { title: 'Drain', rows: [['Condensate drain', '½″ female BSP, at the rear']] }
        ]
      }
    ],
    build: [
      { title: 'Refrigeration', points: ['Mechanically cascaded, water-cooled refrigeration, maintenance free', 'Two hermetic reciprocating compressors on vibration-isolation mounts', 'Oil separators at the compressor discharge', 'Brazed plate heat exchangers for the water-cooled and cascade condensers', 'Filter driers; PID-controlled solenoid valves', 'Low-GWP refrigerants R-449A and R-508B'] },
      { title: 'Cooling head (2-phase cold plate)', points: ['95 – 97 % copper, chromium plated to a mirror finish for full contact', 'Micro-channel two-phase cold plate, direct to the chip', 'PEEK insulation inside an aluminium enclosure', 'Chip screwed to the front flange; the flange is changed to suit the chip'] },
      { title: 'Heating head', points: ['Same copper head with conduction heaters at the front', '125 – 150 W, 48 V rod heaters for positive temperatures', 'Heaters switched through SSRs by the PID controller'] },
      { title: 'Hose and condensation', points: ['2 – 2.5 m flexible thermal head hose, air-tight sealed', 'All lines insulated with foam and silicone', 'Dry-air purge around the head and suction lines: an air curtain against condensation'] },
      { title: 'Control and data', points: ['4″ HMI, PLC and PID controller working together', 'Chip temperature read over I²C (or the head’s T-type thermocouple)', 'Logs every pressure and temperature', 'Ethernet, RS-485, and remote monitoring through VNC'] },
      { title: 'Safety', points: ['MPCB and MCB protection for every power device', 'Protection against single phasing, phase reversal, under- and over-voltage', 'High and low pressure trips on both compressors', 'Chilled water flow, pressure and temperature watched; supply cut on a leak', 'EMI filters and surge protection'] }
    ],
    notes: ['Two independently controlled stages sit one above the other to keep the footprint small.', 'Service access from three sides; the control panel door opens onto the refrigeration bay.']
  },

  // ───────── from the Envisys brochure (2025): model ranges and construction, as printed ─────────
  mini: {
    // from the EM-series model sheet and brochures, and qualification report ET/24-25/092 (EM100-60H, Aug 2025); customer names kept private
    studio: {
      headline: [['Temperature', '−60 to 150', '°C'], ['Humidity', '35 to 95', '% RH'], ['Volume', '30 to 100', 'L'], ['Formats', 'Bench · Floor', '']],
      bars: [
        { label: 'Temperature', unit: '°C', min: -80, max: 200, from: -30, to: 150, ticks: [-80, -40, 0, 40, 80, 120, 160, 200], ext: [-60, -30], note: 'Down to −60 °C on the 60T and 60H floor models; the bench models run −30 to 100 °C.' },
        { label: 'Humidity', unit: '% RH', min: 0, max: 100, from: 35, to: 95, ticks: [0, 20, 40, 60, 80, 100], note: 'Controlled humidity on the H floor models.' }
      ],
      // model figures: EM30 bench model, EM64 / EM80 / EM100 floor models (−30 °C versions); every version is in Technical data
      models: [
        { name: 'EM30', volume: '30 L', w: 300, d: 300, h: 350, ext: '450 × 1035 × 700 mm', weight: '130 kg (140 kg packed)', load: '2.5 kW / 11 A', cooling: 'Air-cooled', noise: '65 dB(A) at 1 m' },
        { name: 'EM64', volume: '64 L', w: 400, d: 400, h: 400, ext: '650 × 1192 × 1580 mm', weight: '250 kg (260 kg packed)', load: '4 kW / 10 A (5 kW / 12 A in humidity mode)', cooling: 'Air-cooled', noise: '67 dB(A) at 1 m' },
        { name: 'EM80', volume: '80 L', w: 400, d: 400, h: 500, ext: '650 × 1192 × 1680 mm', weight: '300 kg (310 kg packed)', load: '4 kW / 10 A (5 kW / 12 A in humidity mode)', cooling: 'Air-cooled', noise: '67 dB(A) at 1 m' },
        { name: 'EM100', volume: '100 L', w: 500, d: 400, h: 500, ext: '750 × 1192 × 1680 mm', weight: '350 kg (360 kg packed)', load: '4 kW / 10 A (5 kW / 12 A in humidity mode)', cooling: 'Air-cooled', noise: '67 dB(A) at 1 m' }
      ],
      common: [['Temperature', '−30 to 150 °C; −60 to 150 °C on the 60 models; bench models −30 to 100 °C'], ['Control accuracy', '±1 °C up to 150 °C (bench: ±0.5 °C up to 100 °C)'], ['Uniformity', '±1.5 °C up to 125 °C (bench: ±1.0 °C up to 100 °C)'], ['Humidity', '35 to 95 % RH at 20 to 85 °C, ±3 % RH (H floor models)'], ['Controller', '7-inch colour multitouch, 99 programs, Ethernet, RS-232/485/422, Modbus TCP/IP'], ['Supply', 'Bench: 230 V AC, 1 phase. Floor: 415 V AC, 3 phase. 50/60 Hz; other voltages for the destination country']],
      extra: { shelves: '3 or 4 tray slots by model; one SS 304 mesh tray supplied, more on request', ports: 'One 65 mm port on the right side, more on request', utilities: '1/2-inch BSP gravity drain; demineralised or RO water at 0.5 to 2 kg/cm² for humidity, 8 to 12 litres a day', ambient: '15 to 35 °C and 10 to 90 % RH, no condensation (above that it runs, but the ramp rate is not guaranteed)', heat: '6,000 Btu/hr (bench) to 12,000 Btu/hr (60 models)' },
      envelope: {
        x: { label: 'Temperature', unit: '°C', min: -80, max: 200, ticks: [-80, -40, 0, 40, 80, 120, 160, 200] },
        y: { label: 'Relative humidity', unit: '% RH', min: 0, max: 100, ticks: [0, 20, 40, 60, 80, 100] },
        regions: [
          { x0: -60, x1: -30, y0: 0, y1: 6, label: '60T / 60H', tone: 'cold' },
          { x0: -30, x1: 150, y0: 0, y1: 6, label: 'Temperature range', tone: 'ext' },
          { x0: 20, x1: 85, y0: 35, y1: 95, label: 'Humidity control (H models)', tone: 'main' }
        ],
        points: [[25, 95], [25, 30], [25, 50], [35, 60], [40, 80], [50, 30], [50, 90], [85, 85], [65, 95], [45, 95], [30, 70], [35, 95], [50, 10], [60, 30], [60, 60], [85, 95]],
        pointsLabel: 'Held and recorded on delivered chambers',
        note: 'EM model sheet: −30 / −60 to 150 °C; 35 to 95 % RH between 20 and 85 °C. Points from two qualification reports.',
        title: 'Where it can take your product',
        explain: [
          'Left to right is temperature, bottom to top is humidity. Every coloured box is a climate the chamber can hold.',
          'The grey band: dry heat or cold from −30 °C to +150 °C on the floor models. The blue end reaches −60 °C on the 60T and 60H models.',
          'The orange box is humid air: 35 to 95 % humidity between 20 °C and 85 °C, on the H models. The dots are conditions real chambers held during their qualification, some of them drier than the rated range.'
        ]
      },
      measured: {
        title: 'Measured, not promised',
        explain: [
          'These lines are recorded readings from a delivered EM100-60H, the 100-litre −60 °C humidity model, taken during its qualification before it shipped.',
          'It is rated at 2.5 °C per minute. Measured, it heated at <b>5.0 °C per minute</b> and cooled at <b>4.1 °C per minute</b>: from 25 °C to −60 °C in 34 minutes, and from −60 °C to 150 °C in 42 minutes.',
          'The full cycle, −60 °C to 150 °C and back, took a little over two hours including a half-hour hold at the top.'
        ],
        note: 'Ramp times from the qualification report of one delivered EM100-60H (empty chamber, 26 °C ambient). Your model and load change the figures; the report for your chamber comes with it.',
        tabs: [
          { name: 'Cooling', runs: [
            { label: 'From 25 °C', pts: [[0, 25], [5, 0], [11, -20], [19, -40], [25, -50], [34, -60]] },
            { label: 'From 150 °C', loaded: true, pts: [[0, 150], [22, 0], [28, -20], [36, -40], [42, -50], [51, -60]] }
          ] },
          { name: 'Heating', runs: [
            { label: 'From −60 °C', pts: [[0, -60], [12, 25], [21, 70], [24, 85], [34, 125], [42, 150]] },
            { label: 'From 0 °C', loaded: true, pts: [[0, 0], [4, 25], [13, 70], [16, 85], [26, 125], [34, 150]] }
          ] },
          { name: 'Full cycle', runs: [
            { label: 'Chamber air, measured', pts: [[0, -60], [12, 25], [21, 70], [24, 85], [34, 125], [42, 150], [72, 150], [94, 0], [100, -20], [108, -40], [114, -50], [123, -60]] },
            { label: 'Set point', loaded: true, pts: [[0, -60], [0, 150], [72, 150], [72, -60], [123, -60]] }
          ] }
        ]
      },
      qual: {
        title: 'Tested before it ships',
        intro: 'Every EM chamber is qualified at the factory and ships with its test report, a NABL calibration certificate, the manual, drawings and a warranty certificate. This is what one recent report covers.',
        tests: [
          ['Temperature cycles', '−60 to 150 °C and back; −40 to 120 °C (6 cycles) and −40 to 70 °C (7 cycles)'],
          ['Step cycle', '25, −40, −60, 30, 70, 120 and 150 °C, holding at each step'],
          ['Linear ramps', '2 °C per minute, up to 10 cycles each: −40 to 100 °C, −40 to 70 °C, −40 to 50 °C, −60 to 60 °C'],
          ['Cold dwell', '3 hours at −40 °C and 48 hours at −60 °C'],
          ['Humidity', '10 held points, from 25 °C at 30 % to 85 °C at 95 % RH, and 50 °C at 10 % RH'],
          ['Inspection', 'Every part checked against the drawing and bill of materials: size, materials, wiring, safety settings']
        ],
        facts: [['Noise, measured', '69.9 dB(A) at 1 m'], ['Over-temperature cut-out', '155 °C, independent of the controller'], ['Low-temperature cut-out', '−65 °C'], ['Safety thermostat', '160 °C'], ['Warranty', '12 months from installation']],
        parts: [['Compressors', 'Danfoss'], ['Switchgear', 'Schneider'], ['Humidity sensor', 'E+E'], ['Temperature sensor', 'Tempco PT-100'], ['Refrigeration valves', 'Sanhua · Danfoss'], ['Air heaters', 'Inconel'], ['Interior', 'SS 304']],
        note: 'From qualification report ET/24-25/092 (August 2025) and the EM-series brochure.'
      }
    },
    lineup: [{
      title: 'EM series, models', cols: ['Model', 'Power supply', 'Temperature', 'Humidity', 'Interior, W × D × H (mm)'],
      rows: [
        { group: 'Bench / desk models' },
        ['EM30-30T-D', '230 V AC, 1 phase, 50/60 Hz', '−30 to 100 °C', '—', '300 × 300 × 350'],
        ['EM64-30T-D', '230 V AC, 1 phase, 50/60 Hz', '−30 to 100 °C', '—', '400 × 400 × 400'],
        { group: 'Floor models' },
        ['EM64-30T', '415 V AC, 3 phase, 50/60 Hz', '−30 to 150 °C', '—', '400 × 400 × 400'],
        ['EM64-30H', '415 V AC, 3 phase, 50/60 Hz', '−30 to 150 °C', '35 to 95 % RH', '400 × 400 × 400'],
        ['EM64-60T', '415 V AC, 3 phase, 50/60 Hz', '−60 to 150 °C', '—', '400 × 400 × 400'],
        ['EM64-60H', '415 V AC, 3 phase, 50/60 Hz', '−60 to 150 °C', '35 to 95 % RH', '400 × 400 × 400'],
        ['EM80-30T', '415 V AC, 3 phase, 50/60 Hz', '−30 to 150 °C', '—', '400 × 400 × 500'],
        ['EM80-30H', '415 V AC, 3 phase, 50/60 Hz', '−30 to 150 °C', '35 to 95 % RH', '400 × 400 × 500'],
        ['EM80-60T', '415 V AC, 3 phase, 50/60 Hz', '−60 to 150 °C', '—', '400 × 400 × 500'],
        ['EM80-60H', '415 V AC, 3 phase, 50/60 Hz', '−60 to 150 °C', '35 to 95 % RH', '400 × 400 × 500'],
        ['EM100-30T', '415 V AC, 3 phase, 50/60 Hz', '−30 to 150 °C', '—', '500 × 400 × 500'],
        ['EM100-30H', '415 V AC, 3 phase, 50/60 Hz', '−30 to 150 °C', '35 to 95 % RH', '500 × 400 × 500'],
        ['EM100-60T', '415 V AC, 3 phase, 50/60 Hz', '−60 to 150 °C', '—', '500 × 400 × 500'],
        ['EM100-60H', '415 V AC, 3 phase, 50/60 Hz', '−60 to 150 °C', '35 to 95 % RH', '500 × 400 × 500']
      ],
      notes: ['Power supply can be customised to the electrical standards of the destination country.']
    }],
    build: [
      { title: 'Body and door', points: ['CRCS outer body (18 and 16 gauge), powder-coated; TIG-welded 18-gauge SS 304 test space', 'Heated silicone door seal to stop condensation at the gasket', 'Door opens 120 to 180°, with compression locks and a key interlock', 'Insulated viewing window with de-fog heaters and LED lighting (floor models); one 65 mm cable port'] },
      { title: 'Climate systems', points: ['Single-stage refrigeration on R-404A for −30 °C; cascade on R-404A and R-23 for −60 °C', 'Hermetic or scroll compressors with an air-cooled condenser', 'Seamless stainless-steel air heaters on solid-state control, PT-100 Class A sensor', 'Self-pressurised humidity generator with auto purge, float switch and over-temperature cut-out; refrigeration-based dehumidification'] },
      { title: 'Control and safety', points: ['7-inch multitouch controller: 99 programs, live graphs, alarm history, delayed start', 'Two Ethernet ports, RS-232/485/422, Modbus TCP/IP; USB for data', 'Independent over- and under-temperature cut-outs, door-open and compressor protection', 'Built to ISO 12100, IEC 60204, IEC 61000-6-2 and IEC 61000-6-4'] }
    ]
  },
  et: {
    studio: {
      headline: [['Temperature', '−70 to 180', '°C'], ['Humidity', '10 to 98', '% RH'], ['Volume', '150 to 3000', 'L'], ['Ramp rate', '3 to 20', '°C/min, optional']],
      bars: [
        { label: 'Temperature', unit: '°C', min: -80, max: 200, from: -40, to: 180, ticks: [-80, -40, 0, 40, 80, 120, 160, 200], ext: [-70, -40], note: 'Down to −70 °C on the 70T and 70H variants.' },
        { label: 'Humidity', unit: '% RH', min: 0, max: 100, from: 10, to: 98, ticks: [0, 20, 40, 60, 80, 100], note: 'Controlled humidity on the 40H and 70H variants.' }
      ],
      // model figures: the standard 3 °C/min, −40 °C models (Revision 1 data sheets, src/data/et-specs.json); every variant is in Technical data
      models: [
        { name: 'ET150', volume: '150 L', w: 550, d: 400, h: 700, ext: '930 × 1650 × 1996 mm', weight: '530 kg (780 kg packed)', load: '6 kW / 13 A or 7.5 kW / 19 A', cooling: 'Air-cooled', noise: '72–75 dB(A) at 1 m' },
        { name: 'ET300', volume: '300 L', w: 650, d: 600, h: 800, ext: '1010 × 1830 × 2100 mm', weight: '670 kg (960 kg packed)', load: '6 kW / 13 A or 7.5 kW / 20 A', cooling: 'Air-cooled', noise: '72–75 dB(A) at 1 m' },
        { name: 'ET600', volume: '600 L', w: 800, d: 850, h: 900, ext: '1160 × 2090 × 2220 mm', weight: '850 kg (1180 kg packed)', load: '9 kW / 20 A or 10.5 kW / 25 A', cooling: 'Air-cooled', noise: '72–75 dB(A) at 1 m' },
        { name: 'ET950', volume: '950 L', w: 1000, d: 1000, h: 950, ext: '1360 × 2230 × 2250 mm', weight: '980 kg (1360 kg packed)', load: '10 kW / 22 A or 12 kW / 28 A', cooling: 'Air-cooled', noise: '72–75 dB(A) at 1 m' },
        { name: 'ET1400', volume: '1400 L', w: 1100, d: 1350, h: 950, ext: '1460 × 2695 × 2260 mm', weight: '1150 kg (1750 kg packed)', load: '13 kW / 26 A or 16 kW / 35 A', cooling: 'Air-cooled', noise: '72–75 dB(A) at 1 m' },
        { name: 'ET3000', volume: '3000 L', w: 1400, d: 1500, h: 1400, ext: '1760 × 3440 × 2280 mm', weight: '1400 kg (2200 kg packed)', load: '16 kW / 35 A or 18 kW / 45 A', cooling: 'Air-cooled', noise: '72–75 dB(A) at 1 m' }
      ],
      perModel: {
        ET150: [
          ['Temperature fluctuation', '± 1.2 °C, up to 150 °C'], ['Temperature gradient', '1.5 °C'],
          ['Heating and cooling rate', '3 K/min standard; 5, 10, 15 or 20 K/min optional (IEC 60068-3-5)'],
          ['Humidity range', '10 to 98 % RH, between 20 and 85 °C'], ['Humidity fluctuation', '± 3 % RH'], ['Humidity gradient', '5 % RH'],
          ['Current', '13 A or 19 A'], ['Supply', '415 V AC ± 5 %, 3 phase + N + E, plus instrumentation earth, 50/60 Hz'],
          ['Trays', '6 slots; 1 SS 304 tray supplied, more on request'], ['Floor and tray load', '50 kg floor, 20 kg per tray (evenly spread)'],
          ['Viewing window', '360 × 460 mm'], ['Air circulation', '12-inch, 450 CFM fan, ½ HP'], ['Access ports', '2 × 115 mm, more on request'],
          ['Models', '40T / 70T, 40H / 70H, 40T-5K / 40H-5K (5 K/min)']
        ]
      },
      envelope: {
        x: { label: 'Temperature', unit: '°C', min: -80, max: 200, ticks: [-80, -40, 0, 40, 80, 120, 160, 200] },
        y: { label: 'Relative humidity', unit: '% RH', min: 0, max: 100, ticks: [0, 20, 40, 60, 80, 100] },
        regions: [
          { x0: -70, x1: -40, y0: 0, y1: 6, label: '70T / 70H', tone: 'cold' },
          { x0: -40, x1: 180, y0: 0, y1: 6, label: 'Temperature range', tone: 'ext' },
          { x0: 20, x1: 85, y0: 10, y1: 98, label: 'Humidity control (H models)', tone: 'main' }
        ],
        note: 'ET150 technical sheet: −40 / −70 to 180 °C; 10 to 98 % RH between 20 and 85 °C.',
        points: [[20, 80], [20, 50], [50, 90], [85, 85], [85, 95], [60, 30], [65, 95], [60, 60], [45, 93], [30, 70], [40, 80], [25, 95], [50, 10], [80, 10]],
        pointsLabel: 'Held and recorded on a delivered chamber',
        title: 'Where it can take your product',
        explain: [
          'Left to right is temperature, bottom to top is humidity. Every coloured box is a climate the chamber can hold.',
          'The long grey band: dry heat or cold, anywhere from −40 °C to +180 °C. The blue end reaches −70 °C on the 70T and 70H models.',
          'The orange box is humid air: from 10 to 98 % humidity, between 20 °C and 85 °C, on the H models. That is where damp-heat and tropical tests run.'
        ]
      },
      // from a real qualification report (PQR ET/25-26/235, a 1500-litre ET1500-70H-5K, water-cooled, April 2026); customer name kept private
      measured: {
        title: 'Measured, not promised',
        explain: [
          'These lines are recorded readings from a delivered 1500-litre ET chamber (the 5 °C per minute, −70 °C humidity version), taken during its qualification before it shipped.',
          'Empty, it cooled from 25 °C to <b>−45 °C in 18 minutes</b> and to −70 °C in 37 minutes, and heated from −70 °C to 180 °C in 34 minutes.',
          'The dashed lines are the same chamber with <b>60 kg inside and a 1 kW heat load running</b>: still from 25 °C to −45 °C in 25 minutes.'
        ],
        note: 'Ramp times from the qualification report of one delivered chamber (IEC 60068-3-5 method). Your model and load change the figures; the report for your chamber comes with it.',
        tabs: [
          { name: 'Cooling', runs: [
            { label: 'Empty, from 25 °C', pts: [[0, 25], [4, 0], [9, -20], [14, -35], [18, -45], [37, -70]] },
            { label: '60 kg + 1 kW load, from 25 °C', loaded: true, pts: [[0, 25], [5, 0], [8, -10], [12, -20], [17, -30], [25, -45]] }
          ] },
          { name: 'Heating', runs: [
            { label: 'Empty, from −70 °C', pts: [[0, -70], [11, 30], [17, 70], [21, 100], [30, 160], [34, 180]] },
            { label: '60 kg + 1 kW load, from −45 °C', loaded: true, pts: [[0, -45], [8, 25], [15, 70], [19, 100], [22, 125], [28, 155]] }
          ] },
          // the report's test 1, −70 → 180 → −70 °C, from its heating and cooling tables (30 min hold at 180 °C)
          { name: 'Full cycle', runs: [
            { label: 'Chamber air, measured', pts: [[0, -70], [11, 30], [17, 70], [21, 100], [30, 160], [34, 180], [64, 180], [85, 0], [90, -20], [95, -35], [99, -45], [118, -70]] },
            { label: 'Set point', loaded: true, pts: [[0, -70], [0, 180], [64, 180], [64, -70], [118, -70]] }
          ] }
        ]
      },
      qual: {
        title: 'Tested before it ships',
        intro: 'Every ET chamber is qualified at the factory before delivery, and the customer gets the report. This is what one recent report covers.',
        tests: [
          ['Temperature cycles', '−70 to 180 °C and back; −45 to 155 °C and back'],
          ['Step cycle', '−70, 70, 140, 180 and back to −70 °C, holding at each step'],
          ['Linear ramps', '3 °C per minute, 120 to −40 °C and 70 to −40 °C, both ways'],
          ['Cold dwell', 'Long holds at −70 °C and −40 °C'],
          ['Humidity', '14 held points, from 20 °C at 50 % to 85 °C at 95 % and 80 °C at 10 % RH'],
          ['Customer profiles', 'Four of the customer’s own test cycles, run in full'],
          ['Under load', '60 kg inside with a 1 kW heat load, −45 to 155 °C and back'],
          ['Inspection', 'Every part checked against the drawing and bill of materials: size, materials, wiring, safety']
        ],
        facts: [['Noise, measured', '71.8 dB(A) at 1 m'], ['Over-temperature cut-out', '185 °C, independent of the controller'], ['Low-temperature cut-out', '−75 °C'], ['Safety thermostat', '200 °C'], ['Connection', 'Ethernet, with RS-485 and RS-232']],
        parts: [['Compressors', 'Frascold'], ['Switchgear', 'Siemens'], ['Relays', 'Omron'], ['Humidity sensor', 'E+E'], ['Temperature sensor', 'Tempco'], ['Refrigeration valves', 'Saginomiya'], ['Air heaters', 'Inconel'], ['Interior', 'SS 304']],
        note: 'From qualification report ET/25-26/235 (April 2026).'
      },
      common: [['Temperature', '−40 / −70 to 180 °C'], ['Control accuracy', '±1.2 °C up to 150 °C (±1 °C on the 10 to 20 °C/min models)'], ['Humidity', '10 to 98 % RH at 20 to 85 °C, ±3 % RH (H variants)'], ['Ramp rate', '3 °C per minute standard; 5, 10, 15 or 20 °C per minute versions'], ['Controller', '10-inch colour touch screen'], ['Supply', '415 V AC ±5 %, 3 phase + N + PE + instrumentation earth, 50/60 Hz; other voltages to suit the destination country']],
      extra: { shelves: '6 to 12 tray slots by model; one SS 304 square-tube tray supplied, more on request', ports: '115 mm on each side as standard, more on request', utilities: '1-inch BSP gravity drain; demineralised or RO water at 0.5 to 2 kg/cm² for humidity', ambient: '15 to 35 °C and 10 to 90 % RH, no condensation (above that it runs, but the ramp rate is not guaranteed)', heat: '35,000 to 90,000 Btu/hr on the air-cooled 3 °C/min models; far less on the water-cooled fast-ramp models' },
    },
    lineup: [{
      title: 'ET series, models', cols: ['Model', 'Temperature', 'Humidity', 'Interior, W × D × H (mm)'],
      rows: [
        ['ET150-40T/70T & 40H/70H', '−40 / −70 to 180 °C', '10 to 98 % RH', '550 × 400 × 700'],
        ['ET300-40T/70T & 40H/70H', '−40 / −70 to 180 °C', '10 to 98 % RH', '650 × 600 × 800'],
        ['ET600-40T/70T & 40H/70H', '−40 / −70 to 180 °C', '10 to 98 % RH', '800 × 850 × 900'],
        ['ET950-40T/70T & 40H/70H', '−40 / −70 to 180 °C', '10 to 98 % RH', '1000 × 1000 × 950'],
        ['ET1400-40T/70T & 40H/70H', '−40 / −70 to 180 °C', '10 to 98 % RH', '1100 × 1350 × 950'],
        ['ET3000-40T/70T & 40H/70H', '−40 / −70 to 180 °C', '10 to 98 % RH', '1400 × 1500 × 1400']
      ],
      notes: ['Power supply: 415 V AC, 3 phase, 50/60 Hz, customisable to the destination country.', 'Temperature ramp rates are optional, from 3 °C to 20 °C per minute.']
    }],
    // from the Revision 1 data sheets and the qualification report
    build: [
      { title: 'Body and door', points: ['Stainless-steel (SS 304) test space; powder-coated CRCS outer panels', 'Double silicone door seal with die-cast aluminium hinges and locks', 'Heated, LED-lit viewing window: 360 × 460 mm (ET150 to ET950), 460 × 660 mm (ET1400, ET3000)', 'Two 115 mm cable ports, one each side; more on request'] },
      { title: 'Climate systems', points: ['Single-stage refrigeration on R-404A for −40 °C; cascade on R-449A and R-23 for −70 °C; low-GWP refrigerants on request', 'Air-cooled condenser on the 3 °C/min models, water-cooled on the fast-ramp models', 'Stainless-steel rod heaters (spring heater banks on the −70 °C fast-ramp models)', 'Humidity from a stainless-steel boiler on demineralised or RO water'] },
      { title: 'Air and control', points: ['12 to 18-inch circulation fans, 450 to 1,200 CFM by model', '10-inch colour touch-screen controller with Ethernet, RS-485 and RS-232', 'Independent over- and under-temperature cut-outs and a safety thermostat', 'Square-tube SS 304 trays on 6 to 12 slots'] }
    ]
  },
  'walk-in': {
    studio: {
      headline: [["Temperature", "−65 to 150", "°C"], ["Humidity", "20 to 95", "% RH"], ["Volume", "10,000 to 22,000", "L"], ["Ramp rate", "2 to 5", "°C/min"]],
      bars: [
        {"label": "Temperature", "unit": "°C", "min": -80, "max": 200, "from": -35, "to": 150, "ticks": [-80, -40, 0, 40, 80, 120, 160, 200], "ext": [-65, -35], "note": "Low end −35 or −65 °C, high end 90 or 150 °C, by variant."},
        {"label": "Humidity", "unit": "% RH", "min": 0, "max": 100, "from": 20, "to": 95, "ticks": [0, 20, 40, 60, 80, 100], "note": "Controlled humidity on the H variants."}
      ],
      models: [
        { name: "EWS10K", volume: "10,000 L", w: 2200, d: 2200, h: 2000 },
        { name: "EWS12K", volume: "12,000 L", w: 2200, d: 2200, h: 2400 },
        { name: "EWS14K", volume: "14,000 L", w: 2200, d: 3100, h: 2000 },
        { name: "EWS16K", volume: "16,000 L", w: 2200, d: 3100, h: 2400 },
        { name: "EWS18K", volume: "18,000 L", w: 2200, d: 4100, h: 2000 },
        { name: "EWS22K", volume: "22,000 L", w: 2200, d: 4100, h: 2400 }
      ],
      common: [["Temperature", "−35 / −65 to 90 / 150 °C"], ["Humidity", "20 to 95 % RH (H variants)"], ["Ramp rate", "2 or 5 °C per minute"], ["Supply", "415 V AC, 3 phase, 50/60 Hz, changed to suit the destination country"]]
    },
    lineup: [{
      title: 'EWS series, models', cols: ['Model', 'Temperature', 'Humidity', 'Interior, W × D × H (mm)'],
      rows: [
        ['EWS10K-35T/65T & 35H/65H', '−35 / −65 to 90 / 150 °C', '20 to 95 % RH', '2200 × 2200 × 2000'],
        ['EWS12K-35T/65T & 35H/65H', '−35 / −65 to 90 / 150 °C', '20 to 95 % RH', '2200 × 2200 × 2400'],
        ['EWS14K-35T/65T & 35H/65H', '−35 / −65 to 90 / 150 °C', '20 to 95 % RH', '2200 × 3100 × 2000'],
        ['EWS16K-35T/65T & 35H/65H', '−35 / −65 to 90 / 150 °C', '20 to 95 % RH', '2200 × 3100 × 2400'],
        ['EWS18K-35T/65T & 35H/65H', '−35 / −65 to 90 / 150 °C', '20 to 95 % RH', '2200 × 4100 × 2000'],
        ['EWS22K-35T/65T & 35H/65H', '−35 / −65 to 90 / 150 °C', '20 to 95 % RH', '2200 × 4100 × 2400']
      ],
      notes: ['Custom workspace sizes and temperature ramp rates are built as required, from low sub-zero to higher temperatures.', 'Single-block design (EWS): full temperature and humidity control in a compact, factory-built structure.', 'PUF panel design (EWM): temperature-only testing in a modular, field-assembled room.', 'Ramp rates of 2 °C and 5 °C per minute.', 'Power supply: 415 V AC, 3 phase, 50/60 Hz, customisable to the destination country.']
    }],
    build: [{ title: 'Construction', points: ['Mono-block or pre-fabricated panel construction', 'Integrated or remote refrigeration sections and control panel', 'Water- or air-cooled refrigeration', 'Stainless interiors, view windows and cable ports', 'Robust multi-point door locking'] }]
  },
  // from the ETS-series model sheet (ETS-SERIES FINAL) and the ETS150-75T-A / ETS600-75T-W technical offers (company-data/ETS/specs)
  ets: {
    studio: {
      headline: [['Zone limits', '−75 to +210', '°C'], ['Basket transfer', 'Under 10', 's'], ['Volume', '100 to 900', 'L'], ['Recovery', 'Under 5', 'min']],
      bars: [
        { label: 'Temperature', unit: '°C', min: -80, max: 220, from: -65, to: 200, ticks: [-80, -40, 0, 40, 80, 120, 160, 200], ext: [-75, -65], note: 'The basket runs from −65 °C to +200 °C; the cold zone pre-cools to −75 °C and the hot zone pre-heats to +210 °C.' }
      ],
      models: [
        { name: 'ETS100', volume: '100 L', w: 500, d: 500, h: 400, ext: '1055 × 2260 × 2700 mm' },
        { name: 'ETS150', volume: '150 L', w: 600, d: 500, h: 500, ext: '1160 × 2340 × 2995 mm', cooling: 'Air-cooled' },
        { name: 'ETS300', volume: '300 L', w: 800, d: 750, h: 500, ext: '1355 × 2510 × 2975 mm' },
        { name: 'ETS600', volume: '600 L', w: 900, d: 900, h: 750, ext: '2840 × 2160 × 2280 mm', cooling: 'Water-cooled (chilled water from the site, or an Envisys chiller)' },
        { name: 'ETS900', volume: '900 L', w: 1000, d: 1000, h: 900, ext: '3020 × 3095 × 1847 mm', cooling: 'Water-cooled' }
      ],
      perModel: {
        ETS100: [['Basket movement', 'Vertical'], ['Hot zone inside, W × D × H', '700 × 800 × 580 mm'], ['Cold zone inside, W × D × H', '700 × 800 × 565 mm']],
        ETS150: [['Basket movement', 'Vertical, electro-pneumatic'], ['Basket load', '20–25 kg'], ['Hot zone inside, W × D × H', '800 × 800 × 680 mm'], ['Cold zone inside, W × D × H', '800 × 800 × 680 mm'], ['Calibrated at', '−40 °C cold, +125 °C hot']],
        ETS300: [['Basket movement', 'Vertical'], ['Hot zone inside, W × D × H', '1000 × 1050 × 680 mm'], ['Cold zone inside, W × D × H', '1000 × 1050 × 680 mm']],
        ETS600: [['Basket movement', 'Horizontal, electro-pneumatic'], ['Basket load', '50 kg'], ['Hot zone inside, W × D × H', '1080 × 1150 × 1150 mm'], ['Cold zone inside, W × D × H', '1080 × 1150 × 1150 mm'], ['Water', 'DM water required']],
        ETS900: [['Basket movement', 'Horizontal'], ['Hot zone inside, W × D × H', '1180 × 1225 × 1177 mm'], ['Cold zone inside, W × D × H', '1180 × 1225 × 1177 mm']]
      },
      common: [
        ['Basket, hot', '+70 °C to +200 °C'], ['Basket, cold', '+60 °C (0 °C on the horizontal models) to −65 °C'],
        ['Hot zone pre-heat', 'Up to +210 °C'], ['Cold zone pre-cool', 'Down to −75 °C'], ['Fluctuation', '±1 °C'],
        ['Basket transfer', 'Under 10 seconds, compressed-air free'], ['Recovery', 'Under 5 minutes, with a 10–15 °C pre-set offset and an empty basket (longer with a heavy load)'],
        ['Dwell', 'Figures quoted for a minimum dwell of 30 minutes'], ['Refrigeration', 'Mechanical cascade, R-449A / R-404A with R-23'],
        ['Controller', '10.1″ multi-touch, 50 programs of 49 segments, PDF reports, Ethernet, USB, RS-232/485, VNC remote'],
        ['Supply', '415 V AC ±5 %, 3 phase, 50/60 Hz, 4 wire + E'], ['Drain', '1″ BSP'], ['Ambient', 'Up to 35 °C']
      ],
      extra: { ambient: 'Up to 35 °C', utilities: 'Drain 1″ BSP; DM water and chilled water on the water-cooled models' },
      space: 'Basket',
      na: ['envelope']
    },
    lineup: [{
      title: 'ETS series, models', cols: ['Model', 'Basket, W × D × H (mm)', 'Basket movement', 'Outside, W × D × H (mm)'],
      rows: [
        ['ETS100', '500 × 500 × 400', 'Vertical', '1055 × 2260 × 2700'],
        ['ETS150', '600 × 500 × 500', 'Vertical', '1160 × 2340 × 2995'],
        ['ETS300', '800 × 750 × 500', 'Vertical', '1355 × 2510 × 2975'],
        ['ETS600', '900 × 900 × 750', 'Horizontal', '2840 × 2160 × 2280'],
        ['ETS900', '1000 × 1000 × 900', 'Horizontal', '3020 × 3095 × 1847']
      ],
      notes: ['Every model: basket −65 °C to +200 °C, zones −75 °C to +210 °C, transfer under 10 s, recovery under 5 min (10–15 °C pre-set, empty).', 'Outside sizes have a tolerance of ±5–10 mm.']
    }],
    build: [
      { title: 'Construction', points: ['Mono-block body on an I-section base frame, thermally isolated blocks between hot and cold', 'Exterior 2 mm CRCS, powder coated; interior 18 SWG brushed stainless steel with a reinforced floor', 'Mineral-wool insulation, no air pockets', 'Diagonally joined, multi-level silicone seals on the door', 'Multi-pane, condensation-free window on the hot-zone door, LED lighting', '4″ heavy-duty castors with levelling pads, die-cast hinges'] },
      { title: 'Basket transfer', points: ['Electro-pneumatic basket carriage, no compressed air needed', 'Vertical on ETS100–300, horizontal on ETS600 and ETS900', 'Single-line silicone gasket on the basket, so no air leaks between zones', 'Under 10 seconds from zone to zone'] },
      { title: 'Conditioning and heating', points: ['Easy-to-reach conditioning plenum: heat exchangers, fan and heaters as one module', 'Moulded high-flow co-axial fan on a stainless-steel extended shaft', 'Inconel-sheathed or bare nichrome heaters, out of sight of the specimen', 'Heaters switched through zero-crossing relays or thyristors', 'Auto-defrost on the cold zone for long runs'] },
      { title: 'Refrigeration', points: ['Mechanical cascade with hermetic or semi-hermetic compressors on two-stage suspension', 'Air-cooled (ETS150) or water-cooled (ETS600, with site chilled water or an Envisys chiller)', 'R-449A / R-404A and R-23, non-CFC', 'Bypass control on suction pressure and temperature; oil-return management'] },
      { title: 'Control', points: ['10.1″ 1280 × 800 multi-touch, Linux, quad-core', '50 programs × 49 segments, 4 loop-back cycles, delayed start', 'Live compressor pressures and temperatures on screen', 'Automatic PDF reports; export over FTP and USB', 'Two Ethernet ports, USB, RS-232/485/422, CAN; VNC remote control', 'Multi-user access with passwords'] },
      { title: 'Safety', points: ['EMI filter and surge protection on the incoming supply', 'Phase loss, reversal, under- and over-voltage protection', 'Mechanical and software high/low temperature cut-outs', 'Heater over-temperature protection', 'Mechanical and software high/low refrigerant pressure trips', 'Compressor winding, oil-level and discharge-temperature protection'] }
    ]
  },
  'vibration-chambers': {
    studio: {
      headline: [["Temperature", "−70 to 180", "°C"], ["Humidity", "10 to 95", "% RH"], ["Volume", "150 to 1400", "L"], ["Ramp rate", "3 to 20", "°C/min, optional"]],
      bars: [
        {"label": "Temperature", "unit": "°C", "min": -80, "max": 200, "from": -40, "to": 180, "ticks": [-80, -40, 0, 40, 80, 120, 160, 200], "ext": [-70, -40], "note": "Down to −70 °C on the 70T and 70H variants."},
        {"label": "Humidity", "unit": "% RH", "min": 0, "max": 100, "from": 10, "to": 95, "ticks": [0, 20, 40, 60, 80, 100], "note": "Controlled humidity on the 40H and 70H variants."}
      ],
      models: [
        { name: "ETV150", volume: "150 L", w: 500, d: 400, h: 700 },
        { name: "ETV300", volume: "300 L", w: 650, d: 600, h: 800 },
        { name: "ETV600", volume: "600 L", w: 800, d: 850, h: 900 },
        { name: "ETV950", volume: "950 L", w: 1000, d: 1000, h: 950 },
        { name: "ETV1400", volume: "1400 L", w: 1100, d: 1350, h: 950 }
      ],
      common: [["Temperature", "−40 / −70 to 180 °C"], ["Humidity", "10 to 95 % RH (H variants)"], ["Vibration", "Shaker interface, 3-axis, to the customer’s specification"], ["Supply", "415 V AC, 3 phase, 50/60 Hz, changed to suit the destination country"]]
    },
    lineup: [{
      title: 'ETV series, models', cols: ['Model', 'Temperature', 'Humidity', 'Interior, W × D × H (mm)'],
      rows: [
        ['ETV150-40T/70T 40H/70H', '−40 / −70 to 180 °C', '10 to 95 % RH', '500 × 400 × 700'],
        ['ETV300-40T/70T 40H/70H', '−40 / −70 to 180 °C', '10 to 95 % RH', '650 × 600 × 800'],
        ['ETV600-40T/70T 40H/70H', '−40 / −70 to 180 °C', '10 to 95 % RH', '800 × 850 × 900'],
        ['ETV950-40T/70T 40H/70H', '−40 / −70 to 180 °C', '10 to 95 % RH', '1000 × 1000 × 950'],
        ['ETV1400-40T/70T 40H/70H', '−40 / −70 to 180 °C', '10 to 95 % RH', '1100 × 1350 × 950']
      ],
      notes: ['Temperature ramp rates are optional, from 3 °C to 20 °C per minute.', 'Power supply: 415 V AC, 3 phase, 50/60 Hz, customisable to the destination country.']
    }],
    build: [{ title: 'Construction', points: ['Environmental chamber with a vibration shaker interface and HMI / PC-PLC control', 'Temperature, optional humidity, and 3-axis vibration to the customer’s specification', 'Interchangeable hood and interface that link shaker and chamber securely', 'Scissor-lift vertical motion on a hydraulic power pack', 'Horizontal positioning on castors with guide rails and a geared drive'] }]
  },
  'salt-spray': {
    studio: {
      headline: [["Temperature", "Ambient to 50", "°C"], ["Volume", "100 to 1500", "L"], ["Humidity", "Optional", ""], ["Types", "Basic · Cyclic", ""]],
      bars: [],
      models: [
        { name: "EMS-100", volume: "100 L", w: 600, d: 500, h: 400 },
        { name: "EBS/ECS 300", volume: "300 L", w: 850, d: 550, h: 650 },
        { name: "EBS/ECS 600", volume: "600 L", w: 900, d: 800, h: 850 },
        { name: "EBS/ECS 900", volume: "900 L", w: 1350, d: 800, h: 850 },
        { name: "EBS/ECS 1500", volume: "1500 L", w: 1500, d: 1000, h: 1000 }
      ],
      common: [["Temperature", "Ambient to 50 °C"], ["Humidity", "Optional"], ["Supply", "EMS-100: 415 V AC, 1 phase. EBS/ECS: 415 V AC, 3 phase. 50/60 Hz, changed to suit the destination country"]],
      na: ["pull", "heat", "uniformity", "envelope", "ramp"]
    },
    lineup: [{
      title: 'Salt spray chambers, models', cols: ['Model', 'Power supply', 'Temperature', 'Humidity', 'Interior, W × D × H (mm)'],
      rows: [
        { group: 'EMS series, mini salt spray' },
        ['EMS-100', '415 V AC, 1 phase, 50/60 Hz', 'Ambient to 50 °C', 'Optional', '600 × 500 × 400'],
        { group: 'EBS / ECS series' },
        ['EBS/ECS 300', '415 V AC, 3 phase, 50/60 Hz', 'Ambient to 50 °C', 'Optional', '850 × 550 × 650'],
        ['EBS/ECS 600', '415 V AC, 3 phase, 50/60 Hz', 'Ambient to 50 °C', 'Optional', '900 × 800 × 850'],
        ['EBS/ECS 900', '415 V AC, 3 phase, 50/60 Hz', 'Ambient to 50 °C', 'Optional', '1350 × 800 × 850'],
        ['EBS/ECS 1500', '415 V AC, 3 phase, 50/60 Hz', 'Ambient to 50 °C', 'Optional', '1500 × 1000 × 1000']
      ],
      notes: ['EBS is the basic chamber; ECS runs cyclic corrosion tests.', 'ECS options: remote refrigeration unit, vertical down-spray header cycle, immersion cycle for dipping components, wall-wash and SO₂ gas dosing, de-humidifier, multi-solution salt spray system, drain treatment unit.', 'Power supply can be customised to the destination country.']
    }],
    build: [{ title: 'Construction', points: ['Corrosion-resistant glass-fibre reinforced enclosure with a sealed viewing window', 'Atomiser tower and brine tank arranged for uniform fog and minimal condensate on specimens', 'Air-saturator, heaters, blower and spray header mounted for easy service'] }]
  },
  rain: {
    lineup: [{
      title: 'Ingress protection tests', cols: ['IP code', 'What it simulates'],
      rows: [
        ['IPX1 – IPX2', 'Vertical and tilted dripping water'],
        ['IPX3 – IPX4', 'Spraying and splashing water'],
        ['IPX5 – IPX6', 'High-pressure water jets'],
        ['IPX7 – IPX8', 'Temporary and continuous immersion'],
        ['IPX9K', 'High-temperature, high-pressure water jets (steam jet)']
      ],
      notes: ['Variety I: pre-set programmable timer with individual subsystems, a single-set-point PID controller for IPX tests, and manual by-pass valves to set flow and pressure for each nozzle.', 'Variety II: a touchscreen, fully programmable controller to create, run and monitor multi-step rain profiles, with live pressure, flow rate and duration.']
    }],
    build: [{ title: 'Construction', points: ['Corrosion-resistant, water-tight test enclosure', 'Integrated drip and spray manifolds, rotating table options', 'Full-view glass door with wiper', 'Pumps and flow control outside the test space for easy maintenance', 'Immersion fixtures for dip tests where required'] }]
  },
  dust: {
    studio: {
      headline: [["Temperature", "Ambient to 50", "°C"], ["Volume", "1000 to 3375", "L"], ["Test", "IP6X dust", ""], ["Air", "Negative pressure", ""]],
      bars: [],
      models: [
        { name: "EDC 1000", volume: "1000 L", w: 1000, d: 1000, h: 1000 },
        { name: "EDC 1500", volume: "1500 L", w: 1500, d: 1000, h: 1000 },
        { name: "EDC 3375", volume: "3375 L", w: 1500, d: 1500, h: 1500 }
      ],
      common: [["Temperature", "Ambient to 50 °C"], ["Dust circulation", "Centrifugal blower with pre-heating and hopper re-vibration"], ["Supply", "415 V AC, 3 phase, 50/60 Hz, changed to suit the destination country"]],
      na: ["pull", "heat", "uniformity", "envelope", "ramp"]
    },
    lineup: [{
      title: 'EDC series, models', cols: ['Model', 'Temperature', 'Interior, W × D × H (mm)'],
      rows: [['EDC 1000', 'Ambient to 50 °C', '1000 × 1000 × 1000'], ['EDC 1500', 'Ambient to 50 °C', '1500 × 1000 × 1000'], ['EDC 3375', 'Ambient to 50 °C', '1500 × 1500 × 1500']],
      notes: ['Power supply: 415 V AC, 3 phase, 50/60 Hz, customisable to the destination country.']
    }],
    build: [{ title: 'Construction', points: ['Free-flow dust circulation on a centrifugal blower, with pre-heating and hopper re-vibration', 'Blower speed control for uniform floating dust', 'Oil-free vacuum system for the negative pressure of IP6X tests', 'Stainless-steel test enclosure with a viewing window'] }]
  },
  eta: {
    studio: {
      headline: [["Temperature", "−70 to 180", "°C"], ["Humidity", "10 to 95", "% RH"], ["Altitude", "Down to 10", "mbar"], ["Volume", "300 to 1400", "L"]],
      bars: [
        {"label": "Temperature", "unit": "°C", "min": -80, "max": 200, "from": -40, "to": 180, "ticks": [-80, -40, 0, 40, 80, 120, 160, 200], "ext": [-70, -40], "note": "Down to −70 °C on the 70T and 70H variants."},
        {"label": "Humidity", "unit": "% RH", "min": 0, "max": 100, "from": 10, "to": 95, "ticks": [0, 20, 40, 60, 80, 100], "note": "Controlled humidity on the 40H and 70H variants."},
        {"label": "Pressure", "unit": "mbar", "min": 0, "max": 1000, "from": 10, "to": 1000, "ticks": [0, 200, 400, 600, 800, 1000], "note": "Altitude simulation down to 10 mbar."}
      ],
      models: [
        { name: "EA300", volume: "300 L", w: 650, d: 600, h: 800 },
        { name: "EA600", volume: "600 L", w: 800, d: 850, h: 900 },
        { name: "EA950", volume: "950 L", w: 1000, d: 1000, h: 950 },
        { name: "EA1400", volume: "1400 L", w: 1100, d: 1350, h: 950 }
      ],
      envelope: {
        x: { label: 'Temperature', unit: '°C', min: -80, max: 200, ticks: [-80, -40, 0, 40, 80, 120, 160, 200] },
        y: { label: 'Pressure', unit: 'mbar', min: 10, max: 1013, log: true, ticks: [10, 30, 100, 300, 1013], top: 'sea level', tickLabels: { 10: '10 · ≈ 31 km', 100: '100 · ≈ 16 km', 300: '300 · ≈ 9 km', 1013: '1013 · ground' } },
        regions: [
          { x0: -70, x1: -40, y0: 10, y1: 1013, label: '70T', tone: 'cold' },
          { x0: -40, x1: 180, y0: 10, y1: 1013, label: 'Altitude with temperature', tone: 'main' }
        ],
        note: 'Combined altitude and temperature down to 10 mbar (about 31 km); altitude figures are the standard atmosphere.',
        title: 'Altitude and temperature, together',
        explain: [
          'Left to right is temperature. Bottom to top is air pressure: the higher you go, the thinner the air, so the top of the graph is the ground and the bottom is about 31 km up.',
          'The orange box is everything the chamber can hold at once: any temperature from −40 °C to +180 °C at any height from the ground to 10 mbar.',
          'That is how a part is proven for an aircraft hold or a drone: thin, cold air, or thin, hot air, in one test. The blue end reaches −70 °C on 70T models.'
        ]
      },
      common: [["Temperature", "−40 / −70 to 180 °C"], ["Humidity", "10 to 95 % RH (H variants)"], ["Altitude", "Down to 10 mbar"], ["Supply", "415 V AC, 3 phase, 50/60 Hz, changed to suit the destination country"]]
    },
    lineup: [{
      title: 'EA series, models', cols: ['Model', 'Temperature', 'Humidity', 'Interior, W × D × H (mm)'],
      rows: [
        ['EA300-40T/70T 40H/70H', '−40 / −70 to 180 °C', '10 to 95 % RH', '650 × 600 × 800'],
        ['EA600-40T/70T 40H/70H', '−40 / −70 to 180 °C', '10 to 95 % RH', '800 × 850 × 900'],
        ['EA950-40T/70T 40H/70H', '−40 / −70 to 180 °C', '10 to 95 % RH', '1000 × 1000 × 950'],
        ['EA1400-40T/70T 40H/70H', '−40 / −70 to 180 °C', '10 to 95 % RH', '1100 × 1350 × 950']
      ],
      notes: ['Altitude down to 10 mbar.', 'Temperature ramp rates are optional, from 3 °C to 20 °C per minute.', 'Power supply: 415 V AC, 3 phase, 50/60 Hz, customisable to the destination country.']
    }],
    build: [{ title: 'Construction', points: ['Combined altitude, temperature and humidity (CATH) in a single test space', 'Mono-block construction with vacuum-tight stainless-steel interiors', 'Robust door locking and silicone-rubber sealing', 'Integrated feed-through connectors; humidity bypass and butterfly valves', 'Direct-coupled multi-vane rotary vacuum pump for stable pressure'] }]
  },
  battery: {
    lineup: [{
      title: 'ETB series, models', cols: ['Model', 'Temperature', 'Humidity'],
      rows: [['ETB150', '−40 / −70 to 180 °C', '10 to 95 % RH'], ['ETB300', '−40 / −70 to 180 °C', '10 to 95 % RH'], ['ETB600', '−40 / −70 to 180 °C', '10 to 95 % RH'], ['ETB950', '−40 / −70 to 180 °C', '10 to 95 % RH'], ['ETB1400', '−40 / −70 to 180 °C', '10 to 95 % RH']],
      notes: ['Temperature ramp rates are optional, from 3 °C to 20 °C per minute.', 'Power supply: 415 V AC, 3 phase, 50/60 Hz, customisable to the destination country.']
    }],
    build: [{ title: 'Safety built in', points: ['Reinforced environmental enclosure', 'Integrated CO₂ fire-suppression system', 'Automatic air-exchange system', 'Mechanical door locking and a fire-extinguisher interface', 'Pressure-relief port; gas-based fire detection and alarm', 'Status indication and a dedicated temperature safety controller, to contain thermal runaway'] }]
  },
  // from the ETC 2TR–50TR installation-requirement sheets (company-data/ETC/specs); the full figures are in src/data/etc-specs.json (tools/etc_sheet.py)
  chillers: {
    studio: {
      headline: [['Capacity', '2 – 50', 'TR'], ['Water flow', '20 – 500', 'LPM'], ['DM water tank', '40 – 1000', 'L'], ['Ambient', 'Up to 40', '°C']],
      bars: [],
      models: [
        { name: 'ETC2', volume: '2 TR', w: 700, d: 650, h: 1300, weight: '140 kg (approx.)', load: '4.0 kW (max)', noise: '75–78 dB(A) at 1 m' },
        { name: 'ETC3', volume: '3 TR', w: 800, d: 800, h: 1400, weight: '180 kg (approx.)', load: '6.0 kW (max)', noise: '73–76 dB(A) at 1 m' },
        { name: 'ETC5', volume: '5 TR', w: 900, d: 900, h: 1500, weight: '250 kg (approx.)', load: '7.2 kW (max)', noise: '73–76 dB(A) at 1 m' },
        { name: 'ETC7.5', volume: '7.5 TR', w: 950, d: 1300, h: 1430, weight: '350 kg (approx.)', load: '12.4 kW (max)', noise: '75–78 dB(A) at 1 m' },
        { name: 'ETC10', volume: '10 TR', w: 1000, d: 1400, h: 1550, weight: '550 kg (approx.)', load: '14 kW (max)', noise: '75–78 dB(A) at 1 m' },
        { name: 'ETC15', volume: '15 TR', w: 1300, d: 1300, h: 1700, weight: '650 kg (approx.)', load: '20.2 kW (max)', noise: '75–78 dB(A) at 1 m' },
        { name: 'ETC20', volume: '20 TR', w: 1500, d: 1500, h: 2100, weight: '750 kg (approx.)', load: '23.8 kW (max)', noise: '75–78 dB(A) at 1 m' },
        { name: 'ETC25', volume: '25 TR', w: 1500, d: 1500, h: 2100, weight: '880 kg (approx.)', load: '27.7 kW (max)', noise: '76–80 dB(A) at 1 m' },
        { name: 'ETC30', volume: '30 TR', w: 2700, d: 1300, h: 1700, weight: '960 kg (approx.)', load: '35.6 kW (max)', noise: '76–80 dB(A) at 1 m' },
        { name: 'ETC40', volume: '40 TR', w: 3200, d: 1800, h: 2200, weight: '1100 kg (approx.)', load: '41 kW (max)', noise: '80–84 dB(A) at 1 m' },
        { name: 'ETC50', volume: '50 TR', w: 3700, d: 1600, h: 2000, weight: '1250 kg (approx.)', load: '50.1 kW (max)', noise: '80–84 dB(A) at 1 m' }
      ],
      perModel: {
        'ETC2': [['Water flow', '20 LPM at 3–4 bar'], ['DM water tank', '40 L per fill'], ['Heat rejected', '6,600 kcal/h'], ['Water in / out', '1″'], ['Clear space around', '1.0 m']],
        'ETC3': [['Water flow', '30 LPM at 3–4 bar'], ['DM water tank', '60 L per fill'], ['Heat rejected', '9,900 kcal/h'], ['Water in / out', '1″'], ['Clear space around', '1.0 m']],
        'ETC5': [['Water flow', '50 LPM at 3–4 bar'], ['DM water tank', '100 L per fill'], ['Heat rejected', '16,500 kcal/h'], ['Water in / out', '1″'], ['Clear space around', '1.0 m']],
        'ETC7.5': [['Water flow', '75 LPM at 3–4 bar'], ['DM water tank', '150 L per fill'], ['Heat rejected', '24,750 kcal/h'], ['Water in / out', '1″'], ['Clear space around', '1.0 m']],
        'ETC10': [['Water flow', '100 LPM at 3–4 bar'], ['DM water tank', '200 L per fill'], ['Heat rejected', '33,000 kcal/h'], ['Water in / out', '1¼″'], ['Clear space around', '1.0 m']],
        'ETC15': [['Water flow', '150 LPM at 3–4 bar'], ['DM water tank', '300 L per fill'], ['Heat rejected', '49,500 kcal/h'], ['Water in / out', '1½″'], ['Clear space around', '1.5 m']],
        'ETC20': [['Water flow', '200 LPM at 3–4 bar'], ['DM water tank', '400 L per fill'], ['Heat rejected', '66,000 kcal/h'], ['Water in / out', '2″'], ['Clear space around', '1.5 m']],
        'ETC25': [['Water flow', '250 LPM at 3–4 bar'], ['DM water tank', '500 L per fill'], ['Heat rejected', '82,500 kcal/h'], ['Water in / out', '2″'], ['Clear space around', '1.5 m']],
        'ETC30': [['Water flow', '300 LPM at 3–4 bar'], ['DM water tank', '600 L per fill'], ['Heat rejected', '99,000 kcal/h'], ['Water in / out', '2″'], ['Clear space around', '1.5 m']],
        'ETC40': [['Water flow', '400 LPM at 3–4 bar'], ['DM water tank', '800 L per fill'], ['Heat rejected', '132,000 kcal/h'], ['Water in / out', '2½″'], ['Clear space around', '1.5 m']],
        'ETC50': [['Water flow', '500 LPM at 3–4 bar'], ['DM water tank', '1000 L per fill'], ['Heat rejected', '165,000 kcal/h'], ['Water in / out', '2½″'], ['Clear space around', '1.5 m']]
      },
      common: [
        ['Supply', '415 V AC, 3 phase, 50/60 Hz, 3 wire + E'], ['Water', 'DM water, delivered at 3–4 bar'],
        ['Condensers', 'Air-cooled, 1 to 10 by model'], ['Ambient', '15–40 °C, 10–90 % RH'], ['Sizes and weights', 'Approximate']
      ],
      space: 'Outside size',
      rating: 'Capacity'
    },
    build: [{ title: 'Construction', points: ['Hermetic scroll or reciprocating compressors', 'Finned-coil condensers with copper tubes and aluminium fins', 'Axial fans with die-cast aluminium blades', 'BPHE evaporators', 'Integrated storage tank with level sensors', 'Pressure switches, gauges and a compressor crankcase heater'] }]
  },
  'sub-zero': {
    tables: [{ title: 'Strip cooling', rows: [['Temperature limits', 'Ambient to −80 °C'], ['Strip passes', '2 or 4'], ['Strip slot dimensions', '50 × 15 mm'], ['Strip slot to slot', '12 mm'], ['Ground to strip pass height', '700 mm'], ['Maximum speed', '70 ft/min'], ['Suitable for', 'Thickness 0.4 mm, width up to 15 mm']] }],
    lineup: [{
      title: 'ESC series, models', cols: ['Model', 'Load', 'Temperature'],
      rows: [['ESC150-80-T', '25 kg/hr', 'Ambient to −80 °C'], ['ESC300-80-T', '95 kg/hr', 'Ambient to −80 °C'], ['ESC600-80-T', '125 kg/hr', 'Ambient to −80 °C'], ['ESC950-80-T', '250 kg/hr', 'Ambient to −80 °C'], ['ESC950-80-F', '250 kg/hr', 'Ambient to −80 °C'], ['ESC1800-80-F', '275 kg/hr', 'Ambient to −80 °C'], ['ESC2500-80-F', '300 kg/hr', 'Ambient to −80 °C']],
      notes: ['Power supply: 415 V AC, 3 phase, 50/60 Hz, customisable to the destination country.']
    }],
    build: [{ title: 'Construction', points: ['Strip-cooled deep freezers for sub-zero treatment of razor blades and automotive parts', 'Solid aluminium block heat exchanger with a circulation coil and brass strips', 'Glycol-based refrigerant system for uniform sub-zero conditioning', 'Two-channel digital set-point PID controllers: strip cooling and chamber set separately'] }]
  },
  'ovens-dryers': {
    studio: {
      headline: [["Oven temperature", "Up to 250", "°C"], ["Dryer temperature", "Up to 150", "°C"], ["Oven volume", "150 to 1400", "L"], ["Dryer trays", "12 to 192", ""]],
      bars: [],
      models: [
        { name: "EO150", volume: "150 L", w: 550, d: 400, h: 700 },
        { name: "EO300", volume: "300 L", w: 650, d: 600, h: 800 },
        { name: "EO600", volume: "600 L", w: 800, d: 850, h: 900 },
        { name: "EO950", volume: "950 L", w: 1000, d: 1000, h: 950 },
        { name: "EO1400", volume: "1400 L", w: 1100, d: 1350, h: 950 }
      ],
      common: [["Oven temperature", "Up to 250 °C"], ["Dryer temperature", "Up to 150 °C (see the dryers in the full table)"], ["Supply", "415 V AC, 3 phase, 50/60 Hz, changed to suit the destination country"]],
      space: "Oven interior",
      na: ["envelope"]
    },
    lineup: [
      { title: 'EO series industrial ovens', cols: ['Model', 'Inner size (mm)'], rows: [['EO150-250T', '550 × 400 × 700'], ['EO300-250T', '650 × 600 × 800'], ['EO600-250T', '800 × 850 × 900'], ['EO950-250T', '1000 × 1000 × 950'], ['EO1400-250T', '1100 × 1350 × 950']], notes: ['Up to 250 °C.'] },
      { title: 'ETD series industrial dryers', cols: ['Model', 'Trays', 'Inner size (mm)', 'Trolleys'], rows: [['ETD12-150T', '12', '840 × 460 × 920', '—'], ['ETD24-150T', '24', '840 × 920 × 920', '1'], ['ETD48-150T', '48', '1020 × 920 × 1830', '1'], ['ETD96-150T', '96', '2040 × 920 × 1830', '2'], ['ETD192-150T', '192', '2040 × 1830 × 1830', '4']], notes: ['Up to 150 °C.', 'Power supply: 415 V AC, 3 phase, 50/60 Hz, customisable to the destination country.'] }
    ],
    build: [{ title: 'Built for', points: ['Curing, heat processing, ageing and annealing', 'Uniform temperature distribution and process stability', 'Energy efficiency; multiple capacities, customised to the process'] }]
  },
  'e-motor': { tables: [{ title: 'Key figures', rows: [['Motor power', '10 kW to 200 kW'], ['Refrigeration', 'Common water-cooled remote unit'], ['Air delivery', 'Conditioned air through insulated flexible ducts'], ['Set-up', 'Standalone environmental chamber, several test volumes']] }] },
  'drop-test': { tables: [{ title: 'Key figures', rows: [['Drop height', 'Adjustable, up to 1800 mm'], ['Load capacity', 'Up to 80 kg'], ['Height adjustment', 'Motorised, by gear motor'], ['Test', 'Controlled free fall, quick specimen handling']] }] },
  vacuum: { tables: [{ title: 'Key figures', rows: [['Temperature', '50 °C to 120 °C'], ['Vacuum', 'Down to 1 × 10⁻⁶ Torr'], ['Purpose', 'Reduce material outgassing under controlled heat and ultra-low pressure']] }] },
  // from the EVS leaflet and technical specification; the model figures are in the official table (src/data/vib-specs.json)
  'vibration-shakers': {
    headline: [['Sine force', '6 – 200', 'kN'], ['Acceleration', 'Up to 100', 'g'], ['Frequency', 'DC – 3500', 'Hz'], ['Displacement', '38 – 63', 'mm pk-pk'], ['Internal load', 'Up to 2000', 'kg'], ['Amplifiers', '6 – 280', 'kVA']],
    build: [
      { title: 'Shaker', points: ['Field and armature coils in a dual-coil magnetic circuit for stable force', 'Magnesium-alloy armature; self-lubricating central guidance bearing', 'Pneumatic auto-centring of the armature head', 'Body isolated on air bellows; trunnion-mounted for vertical or horizontal use'] },
      { title: 'Power amplifier (DSA)', points: ['Class D full-bridge (H-bridge) design, over 90 % efficient', 'Input over 10 kΩ, 4 Vrms: works with every standard controller', 'Signal-to-noise over 70 dB, distortion typically 0.5 %', 'Modular and rack-mounted, air-cooled, with current protection'] },
      { title: 'Cooling', points: ['Air-cooled shakers up to 60 kN, with a blower that can be routed outside the lab for less noise', 'Water-cooled from 90 kN: a dedicated system stores, circulates and cools distilled water'] },
      { title: 'Vibration controller', points: ['Sine, random and classical shock', 'Sine-on-random and random-on-random for real-world mixed profiles', 'Resonance search, track and dwell (RSTD)', 'Live run status, channel indication and reports'] },
      { title: 'Fixturing and motion', points: ['Horizontal slip table on a gear-driven trunnion, with drive bar', 'Combo base: multi-axis testing without separate seismic blocks, on hydrostatic bearings', 'Square and circular head expanders to the armature size', 'L, T and cube fixtures; triaxial accelerometers'] },
      { title: 'Protection', points: ['Mains over and under voltage, over current, phase loss', 'Over temperature on amplifier and shaker, field fail, cooling failure', 'User safety interlock on request', 'Complies with CE and CSA safety requirements'] }
    ]
  }
}

/** Everything a buyer might want on a chamber's page, by topic. `id` is what a series can mark not-applicable with `na`.
 *  `must` marks the essentials: only those are asked for on the page and in the company's checklist; the others still appear if supplied. */
export const NEEDS: { card: string; id: string; label: string; must: boolean; done: (s: Studio) => boolean }[] = [
  { card: 'Performance curves', id: 'pull', must: true, label: 'Pull-down time, +20 °C to the lowest temperature, per model', done: (s) => !!s.curves?.some((c) => c.id === 'pull') },
  { card: 'Performance curves', id: 'heat', must: true, label: 'Heat-up time, +20 °C to the highest temperature, per model', done: (s) => !!s.curves?.some((c) => c.id === 'heat') },
  { card: 'Performance curves', id: 'uniformity', must: false, label: 'Temperature uniformity and fluctuation, in °C', done: (s) => !!s.curves?.some((c) => c.id === 'uniformity') },
  { card: 'Performance curves', id: 'envelope', must: true, label: 'Humidity operating envelope (temperature against % RH), as a chart', done: (s) => !!s.curves?.some((c) => c.id === 'envelope') },
  { card: 'Performance curves', id: 'ramp', must: false, label: 'Ramp rate against load, as a chart', done: (s) => !!s.curves?.some((c) => c.id === 'ramp') },
  { card: 'Dimensions and weight', id: 'ext', must: true, label: 'External size, W × D × H, per model', done: (s) => s.models.every((m) => !!m.ext) },
  { card: 'Dimensions and weight', id: 'weight', must: true, label: 'Net weight, per model', done: (s) => s.models.every((m) => !!m.weight) },
  { card: 'Dimensions and weight', id: 'door', must: false, label: 'Door opening size and swing', done: (s) => !!s.extra?.door },
  { card: 'Dimensions and weight', id: 'shelves', must: false, label: 'Number of shelves and the load each takes', done: (s) => !!s.extra?.shelves },
  { card: 'Dimensions and weight', id: 'ports', must: false, label: 'Cable port size and position', done: (s) => !!s.extra?.ports },
  { card: 'Power and utilities', id: 'load', must: true, label: 'Connected load (kW) and running current (A), per model', done: (s) => s.models.every((m) => !!m.load) },
  { card: 'Power and utilities', id: 'cooling', must: true, label: 'Cooling: air or water, and the water flow and temperature', done: (s) => s.models.every((m) => !!m.cooling) },
  { card: 'Power and utilities', id: 'utilities', must: false, label: 'Drain, water-feed and air connections', done: (s) => !!s.extra?.utilities },
  { card: 'Power and utilities', id: 'floor', must: false, label: 'Floor loading', done: (s) => !!s.extra?.floor },
  { card: 'Site and noise', id: 'clearance', must: false, label: 'Clearance needed on each side', done: (s) => !!s.extra?.clearance },
  { card: 'Site and noise', id: 'ambient', must: false, label: 'Ambient temperature limits', done: (s) => !!s.extra?.ambient },
  { card: 'Site and noise', id: 'noise', must: false, label: 'Noise, in dB(A), per model', done: (s) => s.models.every((m) => !!m.noise) },
  { card: 'Site and noise', id: 'roomheat', must: false, label: 'Heat given off to the room (kW)', done: (s) => !!s.extra?.heat },
  { card: 'Options and accessories', id: 'options', must: true, label: 'Every option, with its name and what it adds', done: (s) => !!s.options?.length },
  { card: 'Standards and downloads', id: 'standards', must: true, label: 'The standards the chamber is tested to, and any certificates held', done: (s) => !!s.standards?.length },
  { card: 'Standards and downloads', id: 'drawing', must: true, label: 'Dimension drawing: front, side and top (PDF or DWG)', done: (s) => !!s.downloads?.some((d) => d.kind === 'drawing') },
  { card: 'Standards and downloads', id: 'manual', must: true, label: 'Operating manual (PDF)', done: (s) => !!s.downloads?.some((d) => d.kind === 'manual') }
]

/** What is still missing for a series, as cards: only the items not yet filled in and not marked not-applicable. */
export function pendingCards(s: Studio): { title: string; items: { id: string; label: string }[] }[] {
  const out: { title: string; items: { id: string; label: string }[] }[] = []
  for (const n of NEEDS) {
    if (!n.must || n.done(s) || s.na?.includes(n.id)) continue
    let c = out.find((x) => x.title === n.card)
    if (!c) out.push((c = { title: n.card, items: [] }))
    c.items.push({ id: n.id, label: n.label })
  }
  return out
}

/** The per-model rows of the data panel: shown with their value, or "To come" when the model has none yet. */
export const PER_MODEL: { key: keyof StudioModel; label: string; must: boolean }[] = [
  { key: 'ext', label: 'External size (W × D × H)', must: true },
  { key: 'weight', label: 'Net weight', must: true },
  { key: 'load', label: 'Connected load', must: true },
  { key: 'cooling', label: 'Cooling', must: true },
  { key: 'noise', label: 'Noise', must: false }
]
