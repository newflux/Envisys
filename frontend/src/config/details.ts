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
  regions: { x0: number; x1: number; y0: number; y1: number; label: string; tone: 'cold' | 'main' | 'ext' | 'opt'; poly?: [number, number][] }[]   // poly: the exact outline ([x, y] corners); x0..y1 stay its bounding box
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
          // humidity outline from the Envisys EM-series humidity chart (TH Model), corners read on its 10-unit grid
          { x0: 10, x1: 85, y0: 10, y1: 93, label: 'Humidity control (H models)', tone: 'main', poly: [[70, 10], [80, 10], [85, 18], [85, 88], [80, 93], [20, 93], [10, 88], [10, 80], [20, 60]] }
        ],
        points: [[25, 95], [25, 30], [25, 50], [35, 60], [40, 80], [50, 30], [50, 90], [85, 85], [65, 95], [45, 95], [30, 70], [35, 95], [50, 10], [60, 30], [60, 60], [85, 95]],
        pointsLabel: 'Held and recorded on delivered chambers',
        note: 'Humidity outline from the Envisys EM-series humidity chart; temperature from the EM model sheet, −30 / −60 to 150 °C. Points from two qualification reports.',
        title: 'Where it can take your product',
        explain: [
          'Left to right is temperature, bottom to top is humidity. Every coloured box is a climate the chamber can hold.',
          'The grey band: dry heat or cold from −30 °C to +150 °C on the floor models. The blue end reaches −60 °C on the 60T and 60H models.',
          'The orange shape is humid air on the H models, as Envisys rates it: up to 93 % humidity between 10 °C and 85 °C, and the hotter it is, the drier it can go. The dots are conditions real chambers held during their qualification, some of them drier than the rated range.'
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
        { label: 'Humidity', unit: '% RH', min: 0, max: 100, from: 10, to: 98, ticks: [0, 20, 40, 60, 80, 100], note: 'On the H models, between 20 and 85 °C (from 10 °C on the ET150).' }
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
          ['Heating and cooling rate', '3 K/min standard; 5 or 10 K/min optional (IEC 60068-3-5)'],
          ['Humidity range', '10 to 98 % RH, between 10 and 85 °C'], ['Humidity fluctuation', '± 3 % RH'], ['Humidity gradient', '5 % RH'],
          ['Current', '13 A or 19 A'], ['Supply', '415 V AC ± 5 %, 3 phase + N + E, plus instrumentation earth, 50/60 Hz'],
          ['Trays', '6 slots; 1 SS 304 tray supplied, more on request'], ['Floor and tray load', '50 kg floor, 20 kg per tray (evenly spread)'],
          ['Viewing window', '360 × 460 mm'], ['Air circulation', '12-inch, 450 CFM fan'], ['Access ports', 'One 115 mm and one 65 mm, more on request'],
          ['Models', '40T / 70T, 40H / 70H, 40T-5K / 40H-5K (5 K/min)']
        ]
      },
      envelope: {
        x: { label: 'Temperature', unit: '°C', min: -80, max: 200, ticks: [-80, -40, 0, 40, 80, 120, 160, 200] },
        y: { label: 'Relative humidity', unit: '% RH', min: 0, max: 100, ticks: [0, 20, 40, 60, 80, 100] },
        regions: [
          { x0: -70, x1: -40, y0: 0, y1: 6, label: '70T / 70H', tone: 'cold' },
          { x0: -40, x1: 180, y0: 0, y1: 6, label: 'Temperature range', tone: 'ext' },
          // humidity outlines from the Envisys ET-series humidity chart (TH Model), corners read on its 10-unit grid
          { x0: 10, x1: 85, y0: 10, y1: 95, label: 'Humidity control (H models), 10 to 85 °C', tone: 'main', poly: [[85, 10], [85, 88], [80, 95], [20, 95], [10, 90], [10, 60], [60, 10]] }
        ],
        note: 'Humidity outlines from the Envisys ET-series humidity chart; temperature from the ET150 technical sheet, −40 / −70 to 180 °C.',
        title: 'Where it can take your product',
        explain: [
          'Left to right is temperature, bottom to top is humidity. Every coloured box is a climate the chamber can hold.',
          'The long grey band: dry heat or cold, anywhere from −40 °C to +180 °C. The blue end reaches −70 °C on the 70T and 70H models.',
          'The orange shape is humid air on the H models: 10 to 95 % humidity between 10 °C and 85 °C on the ET150, and from 20 °C on the larger models. That is where damp-heat and tropical tests run.'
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
          ['Linear ramps', '3 °C per minute, 120 to −40 °C, both ways'],
          ['Cold dwell', 'Long holds at −70 °C and −40 °C'],
          ['Humidity', '14 held points, from 20 °C at 50 % to 85 °C at 95 % and 80 °C at 10 % RH'],
          ['Customer profiles', 'Four of the customer’s own test cycles, run in full'],
          ['Under load', '60 kg inside with a 1 kW heat load, −45 to 155 °C and back'],
          ['Inspection', 'Every part checked against the drawing and bill of materials: size, materials, wiring, safety']
        ],
        facts: [['Noise, measured', '71.8 dB(A) at 1 m'], ['Over-temperature cut-out', '185 °C, independent of the controller'], ['Low-temperature cut-out', '−75 °C'], ['Safety thermostat', '200 °C'], ['Connection', 'Ethernet, with RS-485 and RS-232']],
        parts: [['Compressors', 'Frascold'], ['Switchgear', 'Siemens'], ['PLC (add-on)', 'Siemens'], ['Relays', 'Omron'], ['Humidity sensor', 'Non-condensing type'], ['Temperature sensor', 'Tempco'], ['Refrigeration valves', 'Branded solenoid'], ['Air heaters', 'Inconel'], ['Interior', 'SS 304']],
        note: 'Tests from qualification report ET/25-26/235 (April 2026).'
      },
      common: [['Temperature', '−40 / −70 to 180 °C'], ['Control accuracy', '±1.2 °C up to 150 °C (±1 °C on the 10 to 20 °C/min models)'], ['Humidity', '10 to 98 % RH at 20 to 85 °C (10 to 85 °C on the ET150), ±3 % RH (H variants)'], ['Ramp rate', '3 °C per minute standard; ET150 5 or 10, ET300 and ET600 up to 15, ET950 and larger up to 20 °C per minute'], ['Controller', '10-inch colour touch screen'], ['Supply', '415 V AC ±5 %, 3 phase + N + PE + instrumentation earth, 50/60 Hz']],
      extra: { shelves: '6 to 12 tray slots by model; one SS 304 square-tube tray supplied, more on request', ports: 'One 115 mm and one 65 mm port as standard, more on request', utilities: '1-inch BSP gravity drain; demineralised or RO water at 0.5 to 2 kg/cm² for humidity', ambient: '15 to 35 °C and 10 to 90 % RH, no condensation (above that it runs, but the ramp rate is not guaranteed)', heat: '35,000 to 90,000 Btu/hr on the air-cooled 3 °C/min models; far less on the water-cooled faster-ramp models' },
    },
    lineup: [{
      title: 'ET series, models', cols: ['Model', 'Temperature', 'Humidity', 'Interior, W × D × H (mm)', 'Ramp rates', 'Floor load, 3 / 5 °C/min', 'Floor load, faster models'],
      rows: [
        ['ET150-40T/70T & 40H/70H', '−40 / −70 to 180 °C', '10 to 98 % RH at 10 to 85 °C', '550 × 400 × 700', '3, 5, 10 °C/min', '50 kg', '—'],
        ['ET300-40T/70T & 40H/70H', '−40 / −70 to 180 °C', '10 to 98 % RH at 20 to 85 °C', '650 × 600 × 800', 'Up to 15 °C/min', '60–70 kg', '70 kg'],
        ['ET600-40T/70T & 40H/70H', '−40 / −70 to 180 °C', '10 to 98 % RH at 20 to 85 °C', '800 × 850 × 900', 'Up to 15 °C/min', '80 kg', '100 kg'],
        ['ET950-40T/70T & 40H/70H', '−40 / −70 to 180 °C', '10 to 98 % RH at 20 to 85 °C', '1000 × 1000 × 950', 'Up to 20 °C/min', '80 kg', '100–120 kg'],
        ['ET1400-40T/70T & 40H/70H', '−40 / −70 to 180 °C', '10 to 98 % RH at 20 to 85 °C', '1100 × 1350 × 950', 'Up to 20 °C/min', '100 kg', '120–160 kg'],
        ['ET3000-40T/70T & 40H/70H', '−40 / −70 to 180 °C', '10 to 98 % RH at 20 to 85 °C', '1400 × 1500 × 1400', 'Up to 20 °C/min', '150 kg', '150–200 kg']
      ],
      notes: ['Power supply: 415 V AC ±5 %, 3 phase, 50/60 Hz.', '3 °C per minute is the standard, slower ramp; the faster versions carry more load on the floor (evenly spread). Full figures per model in the data sheets above.']
    }],
    // from the Revision 1 data sheets and the qualification report
    build: [
      { title: 'Body and door', points: ['Stainless-steel (SS 304) test space; powder-coated CRCS outer panels', 'Double silicone door seal with die-cast aluminium hinges and locks', 'Heated, LED-lit viewing window: 360 × 460 mm (ET150 to ET950), 460 × 660 mm (ET1400, ET3000)', 'One 115 mm and one 65 mm cable port; more on request', 'Square-tube SS 304 trays on 6 to 12 slots'] },
      { title: 'Climate systems', points: ['Ramp rates by model: ET150 3, 5 or 10 °C/min; ET300 up to 15 °C/min; ET950 up to 20 °C/min', 'Single-stage refrigeration on R-404A for −40 °C; cascade on R-449A and R-23 for −70 °C; low-GWP refrigerants on request', 'Air-cooled condenser on the 3 °C/min (slow-ramp) models, water-cooled on the faster ones', 'Stainless-steel rod heaters (spring heater banks on the −70 °C faster-ramp models)', 'Humidity from a stainless-steel boiler on demineralised or RO water'] },
      { title: 'Instrumentation and safety', points: ['10-inch colour touch-screen controller with Ethernet, RS-485 and RS-232', 'Multi-user access with password protection', 'On-demand compressor activation', 'Built-in condensation protection logic', 'Profile delayed-start scheduling', 'Built-in history graph view', 'Automatic PDF reports for profiles and tests', 'High and low temperature safety protection'] }
    ]
  },
  // from the EWS series sheet (EWS-SERIES.pdf) and the EWS12K-65H-W and EWM36K-60T-P technical offers (company-data/WALKIN)
  'walk-in': {
    studio: {
      headline: [['Temperature', '−65 to 180', '°C'], ['Humidity', '20 to 95', '% RH'], ['Volume', '8 to 36', 'm³'], ['Heating', '3', 'K/min']],
      bars: [
        { label: 'Temperature', unit: '°C', min: -80, max: 200, from: -35, to: 180, ticks: [-80, -40, 0, 40, 80, 120, 160, 200], ext: [-65, -35], note: 'Low end −35 °C (35 models) or −65 °C (65 models), up to 180 °C.' },
        { label: 'Humidity', unit: '% RH', min: 0, max: 100, from: 20, to: 95, ticks: [0, 20, 40, 60, 80, 100], note: 'Controlled humidity on the H models, between 20 and 80 °C.' }
      ],
      models: [
        { name: 'EWS8K', volume: '8,000 L', w: 2000, d: 2000, h: 2000, ext: '2360 × 4300 × 2600 mm', load: '30 / 38 kW (temperature / humidity models)', cooling: 'Water-cooled; chilled water 100–150 LPM at 3–4 bar, 18–22 °C', noise: '68–72 dB(A)' },
        { name: 'EWS10K', volume: '10,000 L', w: 2200, d: 2200, h: 2000, ext: '2500 × 4100 × 2400 mm', load: '36 / 52 kW (temperature / humidity models)', cooling: 'Water-cooled; chilled water 150–200 LPM at 3–5 bar, 18–22 °C', noise: '68–72 dB(A)' },
        { name: 'EWS12K', volume: '12,000 L', w: 2200, d: 2200, h: 2400, ext: '2500 × 4100 × 2800 mm', load: '40 / 55 kW (temperature / humidity models)', cooling: 'Water-cooled; chilled water 150–200 LPM at 4–5 bar, 18–22 °C', noise: '68–72 dB(A)' },
        { name: 'EWS14K', volume: '14,000 L', w: 2200, d: 3100, h: 2000, ext: '2500 × 5000 × 2400 mm', load: '42 / 58 kW (temperature / humidity models)', cooling: 'Water-cooled; chilled water 150–250 LPM at 4–5 bar, 18–22 °C', noise: '68–72 dB(A)' },
        { name: 'EWS16K', volume: '16,000 L', w: 2200, d: 3100, h: 2400, ext: '2500 × 5000 × 2800 mm', load: '48 / 70 kW (temperature / humidity models)', cooling: 'Water-cooled; chilled water 150–250 LPM at 4–5 bar, 18–22 °C', noise: '68–72 dB(A)' },
        { name: 'EWS18K', volume: '18,000 L', w: 2200, d: 4100, h: 2000, ext: '2500 × 6000 × 2400 mm', load: '51 / 73 kW (temperature / humidity models)', cooling: 'Water-cooled; chilled water 200–250 LPM at 4–5 bar, 18–22 °C', noise: '68–72 dB(A)' },
        { name: 'EWS22K', volume: '22,000 L', w: 2200, d: 4100, h: 2400, ext: '2500 × 6000 × 2800 mm', load: '57 / 76 kW (temperature / humidity models)', cooling: 'Water-cooled; chilled water 200–400 LPM at 4–5 bar, 18–22 °C', noise: '70–74 dB(A)' },
        { name: 'EWS27K', volume: '27,000 L', w: 3000, d: 3000, h: 3000, ext: '3300 × 4900 × 3400 mm', load: '67 / 89 kW (temperature / humidity models)', cooling: 'Water-cooled; chilled water 250–500 LPM at 4–5 bar, 18–22 °C', noise: '70–74 dB(A)' },
        { name: 'EWM36K', volume: '36,000 L', w: 3000, d: 4000, h: 3000, ext: '3300 × 4850 × 3650 mm', noise: '75–82 dB(A) at 1 m', cooling: 'Water-cooled, remote refrigeration compartment (700 × 1700 × 2000 mm) up to 10 m away' }
      ],
      perModel: {
        EWS8K: [['Heating / cooling', '3 / 2.5 K per min'], ['Live load', '3,000 W at 0 °C'], ['Heat to the room', '13,000 BTU/h'], ['Humidity water', 'Up to 24 L a day']],
        EWS10K: [['Heating / cooling', '3 / 2.5 K per min'], ['Live load', '5,000 W at 0 °C'], ['Heat to the room', '18,000 BTU/h'], ['Humidity water', 'Up to 24 L a day']],
        EWS12K: [['Heating / cooling', '3 / 2.5 K per min'], ['Live load', '5,000 W at 0 °C'], ['Heat to the room', '18,000 BTU/h'], ['Humidity water', 'Up to 24 L a day']],
        EWS14K: [['Heating / cooling', '3 / 2.5 K per min'], ['Live load', '5,000 W at 0 °C'], ['Heat to the room', '18,000 BTU/h'], ['Humidity water', 'Up to 28 L a day']],
        EWS16K: [['Heating / cooling', '3 / 2.2 K per min'], ['Live load', '8,000 W at 0 °C'], ['Heat to the room', '18,000 BTU/h'], ['Humidity water', 'Up to 28 L a day']],
        EWS18K: [['Heating / cooling', '3 / 2.5 K per min'], ['Live load', '8,000 W at 0 °C'], ['Heat to the room', '26,000 BTU/h'], ['Humidity water', 'Up to 32 L a day']],
        EWS22K: [['Heating / cooling', '3 / 2.0 K per min'], ['Live load', '8,000 W at 0 °C'], ['Heat to the room', '26,000 BTU/h'], ['Humidity water', 'Up to 36 L a day']],
        EWS27K: [['Heating / cooling', '3 / 2.0 K per min'], ['Live load', '10,000 W at 0 °C'], ['Heat to the room', '31,000 BTU/h'], ['Humidity water', 'Up to 36 L a day']],
        EWM36K: [['Build', 'Pre-fabricated PUF panels (EWM series), SS interior, chequered-plate floor'], ['Temperature', '−60 to +80 °C (this build)'], ['Heating / cooling', '3 K per min, +85 to −40 °C, empty'], ['Live load', '40 kW at 0 °C']]
      },
      envelope: {
        x: { label: 'Temperature', unit: '°C', min: -80, max: 200, ticks: [-80, -40, 0, 40, 80, 120, 160, 200] },
        y: { label: 'Relative humidity', unit: '% RH', min: 0, max: 100, ticks: [0, 20, 40, 60, 80, 100] },
        regions: [
          { x0: -65, x1: -35, y0: 0, y1: 6, label: '65T / 65H', tone: 'cold' },
          { x0: -35, x1: 180, y0: 0, y1: 6, label: 'Temperature range', tone: 'ext' },
          // humidity outlines from the Envisys EWS humidity chart (TH Model), corners read on its 10-unit grid
          { x0: 20, x1: 85, y0: 20, y1: 97, label: 'Humidity control (H variants)', tone: 'main', poly: [[85, 20], [85, 93], [80, 97], [20, 97], [20, 50], [30, 40], [70, 20]] },
          { x0: 20, x1: 85, y0: 10, y1: 50, label: 'Drier, with the dehumidifier option', tone: 'opt', poly: [[80, 10], [85, 20], [70, 20], [30, 40], [20, 50], [20, 20], [50, 10]] }
        ],
        note: 'Humidity outlines from the Envisys EWS humidity chart; temperature from the EWS series sheet, −35 / −65 to 180 °C.',
        title: 'Where it can take your product',
        explain: [
          'Left to right is temperature, bottom to top is humidity. Every coloured area is a climate the room can hold.',
          'The grey band: dry heat or cold, from −35 °C up to 180 °C. The blue end reaches −65 °C on the 65T and 65H rooms.',
          'The orange shape is humid air on the H rooms: up to 97 % humidity between 20 °C and 85 °C. The dashed area is drier air, with the dehumidifier option.'
        ]
      },
      common: [
        ['Temperature', '−35 / −65 to 180 °C'], ['Deviation in time', '±0.1 to ±1.2 K'], ['Uniformity in space', '±0.1 to ±2.5 K'],
        ['Humidity', '20 to 95 % RH between 20 and 80 °C, held within ±1 to ±5 % RH (H models)'],
        ['Refrigeration', 'Single-stage or cascade, semi-hermetic compressors, water-cooled; R-449A / R-23'], ['Dehumidification', 'Refrigeration-based, with dew-point control'],
        ['Controller', '10″ colour multi-touch, 50 programs of 49 segments, Ethernet, USB, RS-232/485, VNC remote, PDF reports'],
        ['Supply', '400–415 V AC ±5 %, 3 phase, 50/60 Hz, 4 wire + E; other voltages to order'], ['Water', 'Demineralised or RO water, 0.5 to 2 kg/cm², for humidity'],
        ['Drain and vent', '1″ BSP gravity drain; 50 mm pressure breather'], ['Room', '15 to 35 °C, 10 to 90 % RH, no condensation; 500–600 mm clear on three sides']
      ],
      space: 'Interior'
    },
    lineup: [{
      title: 'Walk-in chambers, models', cols: ['Model', 'Volume', 'Interior, W × D × H (mm)', 'Outside, W × D × H (mm)', 'Connected load (T / H)'],
      rows: [
        ['EWS8K', '8 m³', '2000 × 2000 × 2000', '2360 × 4300 × 2600', '30 / 38 kW'],
        ['EWS10K', '10 m³', '2200 × 2200 × 2000', '2500 × 4100 × 2400', '36 / 52 kW'],
        ['EWS12K', '12 m³', '2200 × 2200 × 2400', '2500 × 4100 × 2800', '40 / 55 kW'],
        ['EWS14K', '14 m³', '2200 × 3100 × 2000', '2500 × 5000 × 2400', '42 / 58 kW'],
        ['EWS16K', '16 m³', '2200 × 3100 × 2400', '2500 × 5000 × 2800', '48 / 70 kW'],
        ['EWS18K', '18 m³', '2200 × 4100 × 2000', '2500 × 6000 × 2400', '51 / 73 kW'],
        ['EWS22K', '22 m³', '2200 × 4100 × 2400', '2500 × 6000 × 2800', '57 / 76 kW'],
        ['EWS27K', '27 m³', '3000 × 3000 × 3000', '3300 × 4900 × 3400', '67 / 89 kW'],
        ['EWM36K (panel)', '36 m³', '3000 × 4000 × 3000', '3300 × 4850 × 3650', 'On request']
      ],
      notes: ['Every EWS model comes as 35T, 65T (temperature) or 35H, 65H (temperature and humidity): −35 or −65 °C to 180 °C.', 'EWS is the single-block room, factory built. EWM is the pre-fabricated PUF-panel room, assembled on site with a remote refrigeration compartment; built to the size you need.', 'Custom sizes and ramp rates to order.']
    }],
    build: [
      { title: 'EWS single block', points: ['Exterior 2 mm CRCS, powder coated; SS 304 interior, TIG-welded joints', 'Mineral-wool insulation, no air pockets; reinforced floor', 'Two-layer silicone door gasket, compression cam locks with key interlock', 'Heated multi-layer viewing window, LED lighting', '115 mm cable ports on each side'] },
      { title: 'EWM panel rooms', points: ['High-density PUF panels with thermally isolated joints', 'PCGI exterior, stainless interior with SS angles', 'Floor reinforced with marine wood and aluminium chequered plate', 'Remote refrigeration compartment, up to 10 m from the room', 'Options: automatic door safety, air curtain or anteroom, UPS-backed safety controller'] },
      { title: 'Conditioning and refrigeration', points: ['Plenum with co-axial fan on a stainless extended shaft, heaters out of sight of the specimen', 'Inconel-sheathed or nichrome heaters on zero-crossing relays or thyristors', 'Cascade refrigeration, semi-hermetic compressors on anti-vibration mounts', 'Bypass control on suction pressure and temperature; oil-return management'] },
      { title: 'Humidity', points: ['Self-pressurised, condensation-free humidity generator with Inconel immersion heaters', 'Refrigeration-based dehumidification with independent dew-point control', 'Electronic humidity sensor for the full temperature range', 'Condensation protection during temperature changes for live electronics'] },
      { title: 'Control', points: ['10.1″ multi-touch on Linux, 50 programs × 49 segments', 'Live compressor pressures and temperatures', 'Automatic PDF reports; FTP and USB export; VNC remote control', 'Multi-user access with passwords'] },
      { title: 'Safety', points: ['EMI filter and surge protection; phase, under- and over-voltage protection', 'Mechanical and software high/low temperature cut-outs', 'Refrigerant high/low pressure trips; compressor winding and oil protection', 'Release from inside the room in an emergency'] }
    ]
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
  // from the ETV-series model sheet (ETV-SERIES FINAL) and the ETV1400-70H-10K-W / ETV3000-70H-A technical offers (company-data/ETV).
  // The ETV1400 offer prints a 950 mm interior height; the series sheet (newer) says 1050 mm, used here
  'vibration-chambers': {
    studio: {
      headline: [["Temperature", "−70 to 180", "°C"], ["Humidity", "10 to 98", "% RH"], ["Volume", "600 to 3000", "L"], ["Ramp rate", "3 to 10", "°C/min average"]],
      bars: [
        {"label": "Temperature", "unit": "°C", "min": -80, "max": 200, "from": -40, "to": 180, "ticks": [-80, -40, 0, 40, 80, 120, 160, 200], "ext": [-70, -40], "note": "Down to −70 °C on the 70T and 70H variants."},
        {"label": "Humidity", "unit": "% RH", "min": 0, "max": 100, "from": 10, "to": 98, "ticks": [0, 20, 40, 60, 80, 100], "note": "On the 40H and 70H variants, between 10 °C and 85 °C."}
      ],
      models: [
        { name: "ETV600", volume: "600 L", w: 800, d: 850, h: 900, ext: "1160 × 2810 × 1280 mm (3K/5K shaker)" },
        { name: "ETV950", volume: "950 L", w: 1000, d: 1000, h: 950, ext: "1355 × 3010 × 1330 mm (3K/5K shaker)" },
        { name: "ETV1400", volume: "1400 L", w: 1100, d: 1350, h: 1050, ext: "1455 × 3410 × 1430 mm (3K/5K shaker)" },
        { name: "ETV3000", volume: "3000 L", w: 1400, d: 1500, h: 1400, ext: "1680 × 4085 × 1995 mm (3K/5K shaker)", noise: "Below 75 dB(A) at 1 m" }
      ],
      perModel: {
        ETV600: [['Outside, 10K shaker', '1160 × 3560 × 1605 mm'], ['Outside, 15K shaker', '1160 × 3560 × 1605 mm'], ['Outside, 20K shaker', '1160 × 3560 × 1605 mm']],
        ETV950: [['Outside, 10K shaker', '1355 × 3660 × 1610 mm'], ['Outside, 15K shaker', '1355 × 3820 × 1610 mm'], ['Outside, 20K shaker', '1355 × 3870 × 1610 mm']],
        ETV1400: [['Outside, 10K shaker', '1455 × 3660 × 1645 mm'], ['Outside, 15K shaker', '1455 × 3660 × 1645 mm'], ['Outside, 20K shaker', '1455 × 3660 × 1645 mm'], ['Water-cooled build (10K)', '10 °C/min average, 5 °C/min linear from +120 to −40 °C']],
        ETV3000: [['Outside, 10K shaker', '1680 × 4385 × 1995 mm'], ['Outside, 15K shaker', '1680 × 4385 × 1995 mm'], ['Outside, 20K shaker', '1680 × 4385 × 1995 mm'], ['Air-cooled build', '3 °C/min average, 2 °C/min linear from +120 to −40 °C'], ['Live load', '2.0 kW at −40 °C during soaking']]
      },
      common: [
        ['Temperature', '−40 / −70 to 180 °C'], ['Deviation in time', '±0.1 to ±1.2 °C at the control sensor'],
        ['Uniformity', '1.5 °C below 1000 L, 2.0 °C to 2000 L, 2.5 °C above (IEC 60068-3-5)'],
        ['Humidity', '10 to 98 % RH between 10 and 85 °C, ±3 % RH (H variants)'],
        ['Ramp rate', '3 °C/min average air-cooled, up to 10 °C/min water-cooled (IEC 60068-3-5, empty chamber)'],
        ['Refrigeration', 'Mechanical cascade, hermetic or semi-hermetic; R-449A / R-404A with R-23'],
        ['Controller', '10.1″ multi-touch on Linux, 50 programs of 49 segments, Ethernet, USB, RS-232/485, CAN, VNC remote, PDF reports'],
        ['Supply', '415 V AC ±5 %, 3 phase, 50/60 Hz, 4 wire + E'],
        ['Room', 'Up to 35 °C; 600–1000 mm clear on three sides (air-cooled), 500–600 mm (water-cooled); 1″ BSP drain']
      ]
    },
    lineup: [{
      title: 'ETV series, models', cols: ['Model', 'Interior, W × D × H (mm)', 'Outside with 3K/5K shaker', 'With 10K', 'With 15K', 'With 20K'],
      rows: [
        ['ETV600-40T/70T 40H/70H', '800 × 850 × 900', '1160 × 2810 × 1280', '1160 × 3560 × 1605', '1160 × 3560 × 1605', '1160 × 3560 × 1605'],
        ['ETV950-40T/70T 40H/70H', '1000 × 1000 × 950', '1355 × 3010 × 1330', '1355 × 3660 × 1610', '1355 × 3820 × 1610', '1355 × 3870 × 1610'],
        ['ETV1400-40T/70T 40H/70H', '1100 × 1350 × 1050', '1455 × 3410 × 1430', '1455 × 3660 × 1645', '1455 × 3660 × 1645', '1455 × 3660 × 1645'],
        ['ETV3000-40T/70T 40H/70H', '1400 × 1500 × 1400', '1680 × 4085 × 1995', '1680 × 4385 × 1995', '1680 × 4385 × 1995', '1680 × 4385 × 1995']
      ],
      notes: ['T models hold temperature only; H models add humidity. 40 and 70 are the low end, −40 or −70 °C.', 'Outside sizes in mm, W × D × H. The outside height changes with the height of the shaker.']
    }],
    build: [
      { title: 'Construction', points: ['Cantilever mono-block, 2 mm CRCS powder-coated outside, stainless test space, X-ray welded and leak tested', 'Mineral-wool insulation; diagonally joined silicone door seals on isolation mounts', 'Nitrogen-filled, vacuum-glazed window with defog heater; LED lighting', '115 mm access ports on both sides; door-open sensor that stops the chamber'] },
      { title: 'Moving to the shaker', points: ['Vertical travel on a built-in hydraulic power pack and cylinder, balanced against cantilever deflection', 'Horizontal travel on heavy-duty wheels and floor rails (grouted), driven by a geared motor', 'Both moved from a hand-held push-button remote', 'Flexible runs for cables and refrigeration lines between chamber and frame'] },
      { title: 'Interface hoods', points: ['Interchangeable hoods for the slip table and the armature, or the chamber on its own', 'Thermal barrier and heating so the hood does not condense', 'Pull-action locks plus a permanent lock', 'Extra hoods for all three axes'] },
      { title: 'Conditioning and humidity', points: ['Co-axial fan on a joint-free stainless extended shaft; heaters out of sight of the specimen', 'Inconel-sheathed or nichrome heaters on zero-crossing relays or thyristors', 'Self-pressurised humidity generator; refrigeration dehumidification with dew-point control', 'Condensation protection during thermal transfer for powered electronics'] },
      { title: 'Safety', points: ['EMI filter and surge protection; phase, under- and over-voltage protection', 'Mechanical and software high/low temperature cut-outs; heater over-temperature trip', 'Refrigerant high/low pressure trips; compressor winding, oil and discharge-temperature protection'] }
    ]
  },
  // from the EBS/ECS model sheet (saltspray - Sheet1), the EBS900 and ECS900 final offers, and the qualification report of a
  // cyclic ECS600 (company-data/SALT). The built units' sizes win where the sheet differs (ECS600: 900 × 800 × 850 as built).
  'salt-spray': {
    studio: {
      headline: [['Chamber', 'Ambient to 50', '°C'], ['Saturator', 'Up to 65', '°C'], ['Dry cycle', 'Up to 70', '°C'], ['Fog fall-out', '0.5 – 3', 'ml/h']],
      bars: [],
      models: [
        { name: 'EMS-100', volume: '100 L', w: 500, d: 400, h: 500 },
        { name: 'EBS/ECS 300', volume: '300 L', w: 900, d: 650, h: 500 },
        { name: 'EBS/ECS 600', volume: '600 L', w: 900, d: 800, h: 850, ext: '1770 × 1100 × 1535 mm (ECS600, as built)', noise: '69.6 dB(A) at 1 m, measured' },
        { name: 'EBS/ECS 900', volume: '900 L', w: 1350, d: 800, h: 850, ext: 'EBS 2205 × 1080 × 1670 mm · ECS 2220 × 1100 × 1600 mm', load: 'EBS 3.5 kW (1 phase, 14 A) · ECS 4.0 kW (3 phase, 12 A)' },
        { name: 'EBS/ECS 1400', volume: '1400 L', w: 1700, d: 1200, h: 700 }
      ],
      perModel: {
        'EMS-100': [['Mounting', 'Bench top'], ['Loading height', '700 mm'], ['Salt solution tank', '100 L']],
        'EBS/ECS 300': [['Mounting', 'Floor standing'], ['Loading height', '700 mm'], ['Salt solution tank', '100 L'], ['Slotted angle racks', '1']],
        'EBS/ECS 600': [['Mounting', 'Floor standing'], ['Loading height', '800 mm'], ['Salt solution tank', '100 L'], ['Slotted angle racks', '2, plus 5 FRP hanging rods'], ['Refrigeration and dry-cycle unit', '650 × 975 × 815 mm (ECS)']],
        'EBS/ECS 900': [['Mounting', 'Floor standing'], ['Loading height', '800 mm'], ['Salt solution tank', '140 L'], ['Slotted angle racks', '2'], ['Dry-cycle unit', '480 × 480 × 805 mm (ECS)']],
        'EBS/ECS 1400': [['Mounting', 'Floor standing'], ['Loading height', '900 mm'], ['Salt solution tank', '140 L'], ['Slotted angle racks', '3']]
      },
      common: [
        ['Salt spray', 'Chamber ambient to 50 °C, saturator to 65 °C; fall-out 0.5 to 3 ml/h over 80 cm²'],
        ['Wet cycle (ECS)', 'Saturated, 95–100 % RH, chamber to 50 °C'],
        ['Controlled humidity (ECS)', '25 to 70 °C, 30 to 95 % RH'],
        ['Dry cycle (ECS)', '25 to 70 °C'],
        ['Dwell', 'Natural drying; temperature and humidity left free'],
        ['Accuracy and uniformity', '±2 °C'],
        ['Construction', 'Glass- and fibre-reinforced plastic, pneumatic tapered canopy lid'],
        ['Supply', '230 V 1 phase or 415 V 3 phase, 50/60 Hz; other voltages to order'],
        ['DM water', 'G¼″, 1 to 2 bar'], ['Compressed air', 'Clean, dry, oil-free; G¼″, 2 to 5 bar, 6 to 10 cfm'],
        ['Drain and exhaust', 'G1″ drain with 3 m hose; G1″ exhaust, routed outside'], ['Room', '15 to 25 °C, at least 10 °C below the set temperature']
      ],
      envelope: {
        x: { label: 'Temperature', unit: '°C', min: 0, max: 80, ticks: [0, 20, 40, 60, 80] },
        y: { label: 'Relative humidity', unit: '% RH', min: 0, max: 100, ticks: [0, 20, 40, 60, 80, 100] },
        regions: [
          { x0: 25, x1: 70, y0: 0, y1: 6, label: 'Dry cycle (ECS)', tone: 'ext' },
          { x0: 25, x1: 70, y0: 30, y1: 95, label: 'Controlled humidity (ECS)', tone: 'main' },
          { x0: 25, x1: 50, y0: 95, y1: 100, label: 'Salt spray and wet cycle', tone: 'cold' }
        ],
        points: [[30, 95], [30, 70], [45, 95], [40, 40], [50, 93], [60, 60], [25, 50], [30, 40], [60, 40], [30, 60], [60, 30]],
        pointsLabel: 'Held and recorded on a delivered ECS600',
        note: 'ECS900 offer: controlled humidity 25 to 70 °C at 30 to 95 % RH; salt spray and wet cycle saturated, 95 to 100 % RH. Points from one qualification report.',
        title: 'What a cyclic chamber can run',
        explain: [
          'Left to right is temperature, bottom to top is humidity. Each coloured box is a test the ECS chamber can hold.',
          'The thin band along the top is salt fog and the wet cycle: saturated air. The big box is controlled humidity, and the grey band at the bottom is the dry cycle, up to 70 °C.',
          'The dots are the conditions one delivered chamber was set to and held during its qualification.'
        ]
      },
      measured: {
        title: 'Held, hour after hour',
        explain: ['Salt spray needs a steady chamber and a steady saturator for days. These are 8-hour stretches from the qualification of a delivered ECS600, and its dry cycle up to 70 °C and back.', 'Solid lines are the chamber as measured. Dashed: the set point in the dry cycle, and the saturator tower (the hot, wet air that carries the fog) in salt spray.'],
        note: 'Traced from the controller’s trend screens in the ECS600 qualification report, July 2026.',
        tabs: [
          { name: 'Dry cycle', runs: [{ label: 'Chamber', pts: [[0,25.7],[10,25.7],[20,25.7],[30,25.3],[40,30.7],[50,37.7],[60,46.0],[70,52.7],[80,58.3],[90,63.0],[100,67.0],[130,69.3],[140,66.0],[150,57.7],[160,51.7],[170,46.3],[180,41.7],[190,37.7],[200,34.3],[210,31.0],[220,28.3],[230,26.0],[240,24.3]] }, { label: 'Set point', loaded: true, pts: [[0,25],[33,25],[33,70],[136,70],[136,25],[240,25]] }] },
          { name: 'Salt 35 °C', runs: [{ label: 'Saturator tower (set 45 °C)', loaded: true, pts: [[20,44.7],[40,44.7],[60,44.7],[80,46.0],[100,44.7],[120,46.0],[140,46.0],[160,46.0],[200,44.7],[220,46.0],[240,46.0],[260,46.0],[280,46.0],[300,44.7],[340,44.7],[360,46.0],[380,46.0],[400,44.7],[420,46.0],[440,46.0],[460,44.7],[480,44.7]] }, { label: 'Chamber (set 35 °C)', pts: [[0,30.3],[20,36.0],[40,36.3],[60,34.7],[80,36.0],[100,36.0],[120,34.7],[140,36.0],[160,36.0],[180,34.7],[200,36.0],[220,36.0],[240,34.7],[260,36.0],[300,34.3],[320,36.3],[360,34.7],[380,36.3],[400,34.7],[420,36.0],[440,36.3],[460,34.7],[480,36.0]] }] },
          { name: 'Salt 49 °C', runs: [{ label: 'Saturator tower (set 63 °C)', loaded: true, pts: [[0,63.1],[20,63.1],[40,63.1],[60,63.1],[80,63.1],[100,63.1],[120,63.1],[140,63.1],[160,64.4],[180,63.1],[200,63.1],[220,63.1],[240,63.1],[260,64.4],[280,63.1],[300,63.1],[320,63.1],[340,63.1],[360,63.1],[380,63.1],[400,63.1],[420,63.1],[440,63.1],[460,63.1]] }, { label: 'Chamber (set 49 °C)', pts: [[0,48.7],[20,49.1],[40,47.1],[60,47.7],[80,49.1],[100,47.4],[120,49.1],[140,48.7],[160,48.7],[200,48.1],[220,50.4],[240,48.7],[260,49.1],[280,49.1],[300,48.1],[320,50.4],[340,48.1],[360,50.4],[380,49.1],[400,48.4],[440,48.1],[460,50.4],[480,48.4]] }] }
        ]
      },
      qual: {
        title: 'Tested before it ships',
        intro: 'Every salt spray chamber is qualified at the factory before delivery, and the customer gets the report. This is what the report for one cyclic ECS600 covers.',
        tests: [
          ['Fog collection, ASTM B117', 'Four collectors, 8 and 16 hours at 35 °C (saturator 45 °C) and at 49 °C (saturator 63 °C)'],
          ['Salt spray', '16 hours each at 35 °C and 49 °C, to ASTM B117, ISO 9227 and IEC 68-2-11'],
          ['Dry cycle', '25 → 70 → 25 °C; holds at 25, 40 and 60 °C; a 70 °C step cycle'],
          ['Humidity', '11 held points, from 25 °C at 50 % to 45 °C at 95 % and 60 °C at 30 % RH'],
          ['Safety trips', 'Low saturator water, low salt solution, high and low air pressure, chamber, saturator and dry-heater over-temperature, compressor high and low pressure: each one tripped on purpose'],
          ['Inspection', 'Every part checked against the drawing and bill of materials: sizes, materials, wiring, safety settings']
        ],
        facts: [['Fog collected, measured', '1.5 to 1.9 ml/h per collector (the standard asks 1 to 2)'], ['Noise, measured', '69.6 dB(A) at 1 m'], ['Running current', '5.1 A salt spray · 13.7 A humidity · 4.9 A dry cycle'], ['Safety thermostat', '150 °C'], ['Test space', 'FRP, 8 mm walls; floor grid rated 80 kg/m²']],
        parts: [['Compressor', 'Emerson'], ['Humidity sensor', 'E+E'], ['Pressure switches', 'Danfoss'], ['Switchgear', 'Siemens'], ['Relays', 'Omron'], ['Controller', 'Exor touch HMI'], ['Solution pump', 'Ravel peristaltic']],
        note: 'From the qualification report of a cyclic ECS600 delivered in July 2026.'
      },
      na: ['pull', 'heat', 'uniformity', 'ramp']
    },
    lineup: [{
      title: 'Salt spray chambers, models', cols: ['Model', 'Volume', 'Interior, W × D × H (mm)', 'Mounting', 'Loading height', 'Solution tank'],
      rows: [
        ['EMS-100', '100 L', '500 × 400 × 500', 'Bench top', '700 mm', '100 L'],
        ['EBS/ECS 300', '300 L', '900 × 650 × 500', 'Floor', '700 mm', '100 L'],
        ['EBS/ECS 600', '600 L', '900 × 800 × 850', 'Floor', '800 mm', '100 L'],
        ['EBS/ECS 900', '900 L', '1350 × 800 × 850', 'Floor', '800 mm', '140 L'],
        ['EBS/ECS 1400', '1400 L', '1700 × 1200 × 700', 'Floor', '900 mm', '140 L']
      ],
      notes: ['EBS is the basic salt spray chamber; ECS adds the cyclic tests: wet, controlled humidity, dry and dwell.', 'ECS options: remote refrigeration unit, vertical down-spray header cycle, immersion cycle for dipping components, wall-wash and SO₂ gas dosing, de-humidifier, multi-solution salt spray system, drain treatment unit.', 'Power supply can be customised to the destination country.']
    }],
    build: [{ title: 'Construction', points: ['Corrosion-resistant glass-fibre reinforced enclosure with a sealed viewing window', 'Atomiser tower and brine tank arranged for uniform fog and minimal condensate on specimens', 'Air-saturator, heaters, blower and spray header mounted for easy service'] }]
  },
  // from the ER1000 IPX1-X6K, IPX9K and IPX7/8 technical offers and the ER-series model lists, April 2026 (company-data/RAIN; prices not used)
  rain: {
    studio: {
      headline: [['IP codes', 'IPX1 – IPX9K', ''], ['Chambers', '1000 to 3700', 'L'], ['IPX9K jet', '100', 'bar, 85 °C'], ['Immersion', 'Down to 30', 'm']],
      bars: [],
      models: [
        { name: 'ERC1000-X1-X4', volume: '1000 L', w: 1000, d: 1000, h: 1000, ext: '1600 × 1000 × 2000 mm (with IPX5–6K jets)' },
        { name: 'ERC1000-9K', volume: '1000 L', w: 1000, d: 1000, h: 1000, ext: '1600 × 1150 × 1875 mm' },
        { name: 'ERC3000-X1-X4', volume: '2744 L', w: 1400, d: 1400, h: 1400 },
        { name: 'ERC3700-X1-X6', volume: '3700 L', w: 1000, d: 1000, h: 3700 }
      ],
      perModel: {
        'ERC1000-X1-X4': [['Tests', 'IPX1 to IPX4; IPX5, IPX6 and IPX6K jets as options'], ['Drip tank', '600 × 600 mm (800 × 800 mm in the IPX1–6K build)'], ['Oscillating tube', 'R 400 mm'], ['Turntable', 'Ø 400 mm']],
        'ERC1000-9K': [['Tests', 'IPX9K; JIS D 0203 setup as an option or together (ERC1000-9K-JIS)'], ['Jets', 'At 0°, 30°, 60° and 90°, 30 s each'], ['Turntable', 'Ø 400 mm, 30 kg, height adjustable to 500 mm']],
        'ERC3000-X1-X4': [['Tests', 'IPX1 to IPX4; IPX4K, IPX5, IPX6, IPX6K and JSS 55555 as options'], ['Drip tank', '1000 × 1000 mm'], ['Oscillating tube', 'R 600 mm (R 200 and R 400 with their own tables as options)'], ['Turntable', 'Ø 600 mm']],
        'ERC3700-X1-X6': [['Tests', 'IPX1 to IPX6; IPX4K and IPX6K as options'], ['Drip tank', '800 × 800 mm'], ['Oscillating tube', 'R 400 mm'], ['Turntable', 'Ø 400 mm']]
      },
      common: [
        ['Construction', 'Single-sheet SS 304 inside and out, on an SS square-tube base; TIG-welded and buffed'], ['Door', 'Water-tight, friction-free locking; view window with wiper'],
        ['Controller', '7″ colour touch screen, 20 programs of 20 segments, Ethernet, USB, VNC remote'],
        ['Supply', '415 V AC ±5 %, 3 phase, 50/60 Hz, 4 wire + E'], ['Water', 'Demineralised, continuous supply; automatic make-up and level float'],
        ['Room', '600–1000 mm clear on three sides; drain beside the chamber']
      ],
      na: ['envelope', 'pull', 'heat', 'uniformity', 'ramp']
    },
    tables: [{ title: 'The IP tests, as built', rows: [
      ['IPX1', 'Vertical drip, 1 ± 0.5 mm per minute, 10 minutes, specimen turning at 1 rpm'],
      ['IPX2', 'Drip at 15° tilt, 3 ± 0.5 mm per minute, 2.5 minutes in each of four positions'],
      ['IPX3 / IPX4', 'Oscillating tube, 0.4 mm holes every 50 mm'],
      ['IPX5', 'Water jet, 6.3 mm nozzle at 2.5–3 m, 12.5 L/min ±5 %, 1 min per m², at least 3 minutes'],
      ['IPX6', 'Powerful jet, 12.5 mm nozzle at 2.5–3 m, 100 L/min ±5 %, at least 3 minutes'],
      ['IPX6K', '6.3 mm nozzle at 2.5–3 m, 75 L/min ±5 % at 10 bar, at least 3 minutes'],
      ['IPX7 / IPX8', 'Immersion in a pressurised tank: 0.5 m of water, or 0.5 to 30 m simulated with compressed air'],
      ['IPX9K', 'Water at 85 °C, 14–16 L/min at 100 bar, jets at 0°, 30°, 60° and 90°, 30 s each']
    ] }],
    lineup: [{
      title: 'Rain chambers, the range', cols: ['Model', 'Type', 'Size', 'Tests'],
      rows: [
        { group: 'Chambers' },
        ['ERC1000-X1-X4', 'Chamber', '1000 × 1000 × 1000 mm', 'IPX1–X4 (X5, X6, X6K options)'],
        ['ERC3000-X1-X4', 'Chamber', '1400 × 1400 × 1400 mm', 'IPX1–X4 (X4K–X6K, JSS options)'],
        ['ERC3700-X1-X6', 'Chamber', '1000 × 1000 × 3700 mm', 'IPX1–X6 (X4K, X6K options)'],
        ['ERC1000-9K', 'Chamber', '1000 × 1000 × 1000 mm', 'IPX9K'],
        ['ERC1000-JIS', 'Chamber', '1000 × 1000 × 1000 mm', 'JIS D 0203'],
        ['ERC1000-9K-JIS', 'Chamber', '1000 × 1000 × 1000 mm', 'IPX9K and JIS D 0203'],
        ['ERC1000-JSS', 'Chamber', '1000 × 1000 × 1000 mm', 'JSS 55555 drive-in rain'],
        { group: 'Room-level rigs (built into your room)' },
        ['ERR-X1-X2', 'Room', 'Drip tank 1000 × 1000 mm, Ø 600 mm table', 'IPX1–X2'],
        ['ERR-X3-X4-R800', 'Room', 'Tubes R 600 and R 800 mm, Ø 600 mm table', 'IPX3–X4'],
        ['ERR-X3-X4-R1200', 'Room', 'Tubes R 1000 and R 1200 mm, Ø 800 mm table', 'IPX3–X4'],
        ['ERR-X3-X4-R1600', 'Room', 'Tubes R 1400 and R 1600 mm, Ø 800 mm table', 'IPX3–X4'],
        ['ERR-X5-X6', 'Room', 'Jets on a stand, Ø 600 mm table', 'IPX5–X6 (X6K option)'],
        ['ERR-9K', 'Room', 'Ø 800 mm table', 'IPX9K'],
        { group: 'Immersion tanks, SS 304' },
        ['ER500-IPX7/8', 'Tank', '500 L, Ø 800 × 1000 mm', 'IPX7–X8, 0.5–30 m, up to 100 kg'],
        ['ER1000-IPX7/8', 'Tank', '1000 L, Ø 1000 × 1200 mm', 'IPX7–X8, 0.5–30 m, up to 180 kg'],
        ['ER1500-IPX7/8', 'Tank', '1500 L, Ø 1200 × 1400 mm', 'IPX7–X8, 0.5–30 m, up to 250 kg']
      ],
      notes: ['Smaller oscillating tubes (R 200 and R 400 mm) come with their own turntables, so one rig tests parts of different sizes.', 'Immersion tanks: pneumatic lid with a 200 mm window, mesh tray inside, level scale on the side; compressed air at 7–8 bar from the site. Options: motorised davit, metal basket, SS ladder.', 'Room-level rigs use a water tank supplied by the purchaser.']
    }],
    build: [
      { title: 'Drip (IPX1, IPX2)', points: ['Modular SS 304 drip tank on top of the chamber, removable nozzles on a 20 × 20 mm pitch', 'Level switch to hold the fall-out rate', 'FRP collection jar and 100 cm² glass beaker to check the rate per IEC 60529'] },
      { title: 'Oscillating tube (IPX3, IPX4)', points: ['Tube driven by a gear motor through a rotary joint, with fixed angle limits', '0.4 mm holes every 50 mm', 'Flow and pressure set with manual valves'] },
      { title: 'Jets (IPX5, IPX6, IPX6K)', points: ['SS 304 nozzles, 6.3 mm and 12.5 mm, in line with a pressure gauge and flow meter', '5 m hose on a free-standing tripod, dismantled when not in use', 'Multistage vertical pump for IPX6K'] },
      { title: 'High pressure and heat (IPX9K)', points: ['Piston pump to 100 bar; jets at four angles, length adjustable to the specimen', 'Sealed boiler heats the water to 85 °C, recirculated in a closed loop', 'High-temperature hose and manual pressure regulator'] },
      { title: 'Turntable and pumps', points: ['Vibration-free SS turntable with variable speed, height adjustable to 500 mm, 30 kg', 'Separate centrifugal pumps for drip and spray, and for the jets', 'CPVC piping with an inline filter and regulating valves'] },
      { title: 'Safety', points: ['MPCB and MCB on every power device; phase and voltage protection', 'EMI filter on the control circuit', 'Water-level float and automatic make-up valve'] }
    ]
  },
  // from the EDC1000-IEC and EDC3375-IEC technical offers (company-data/DUST)
  dust: {
    studio: {
      headline: [["Standard", "IEC 60529", ""], ["Volume", "1000 to 3375", "L"], ["Test", "IP5X / IP6X dust", ""], ["Vacuum", "40 to 60", "volumes/h"]],
      bars: [],
      models: [
        { name: "EDC 1000", volume: "1000 L", w: 1000, d: 1000, h: 1000, ext: "1200 × 1344 × 2350 mm (approx.)", load: "About 4 kW" },
        { name: "EDC 1500", volume: "1500 L", w: 1500, d: 1000, h: 1000 },
        { name: "EDC 3375", volume: "3375 L", w: 1500, d: 1500, h: 1500, ext: "1700 × 1700 × 2550 mm (approx.)" }
      ],
      common: [
        ['Standard', 'IEC 60529, IP5X and IP6X'], ['Dust', 'Talcum powder, 2 kg per m³ of test space, plus extra for the hopper and circulation pipes'],
        ['Sieve', 'Square-mesh sieve to IEC 60529 (50 / 75 µm)'], ['Circulation', 'Closed loop on a high-velocity centrifugal blower, speed regulated'],
        ['Vacuum', 'Two-stage pump, 40–60 volumes an hour, with flow meter and a hose to the specimen'],
        ['Controller', '7″ colour touch screen, 20 programs of 20 segments, Ethernet, USB, VNC remote'],
        ['Supply', '415 V AC ±10 %, 3 phase, 50 Hz, earth'], ['Room', '20 ± 5 °C']
      ],
      na: ['pull', 'heat', 'uniformity', 'envelope', 'ramp']
    },
    lineup: [{
      title: 'EDC series, models', cols: ['Model', 'Interior, W × D × H (mm)', 'Outside, W × D × H (mm)'],
      rows: [['EDC 1000', '1000 × 1000 × 1000', '1200 × 1344 × 2350'], ['EDC 1500', '1500 × 1000 × 1000', 'On request'], ['EDC 3375', '1500 × 1500 × 1500', '1700 × 1700 × 2550']],
      notes: ['Power supply: 415 V AC, 3 phase, 50/60 Hz, customisable to the destination country.']
    }],
    build: [
      { title: 'Construction', points: ['2 mm CRCS powder-coated outside; brushed 18 swg stainless inside, unobstructed', 'Hopper floor that keeps the dust circulating; dust replacement port', 'Viewing window with a wiper; 65 mm port on the right side', 'One adjustable stainless rod shelf'] },
      { title: 'Dust circulation', points: ['High-velocity centrifugal blower, flange-mounted direct-coupled motor, air-tight seals', 'Dust pre-heating for free flow; hopper vibration to lift settled dust', 'Blower speed control for a metered, even dust cloud', 'Closed loop through the IEC 60529 sieve'] },
      { title: 'Vacuum for IP6X', points: ['Two-stage ultra-low vacuum pump', 'Flow meter and regulator for the extraction rate, 40–60 volumes an hour', 'Volumetric air-flow meter / counter', 'Flexible hose and port inside the chamber to connect to the specimen'] },
      { title: 'Safety', points: ['MPCB / MCB on every 3-phase and 1-phase device', 'Single-phase, phase-reversal, under- and over-voltage protection', 'EMI protection for the control circuit'] }
    ]
  },
  // from the EA-series model table (image.png, Nov 2026) and the EA600-70H-5K-A / EA1400-40H-W technical offers (company-data/EA)
  eta: {
    studio: {
      headline: [["Temperature", "−70 to 180", "°C"], ["Humidity", "10 to 98", "% RH"], ["Altitude", "Down to 10", "mbar"], ["Ramp rate", "5 to 15", "K/min"]],
      bars: [
        {"label": "Temperature", "unit": "°C", "min": -80, "max": 200, "from": -35, "to": 180, "ticks": [-80, -40, 0, 40, 80, 120, 160, 200], "ext": [-70, -35], "note": "Down to −70 °C on the 70T and 70H variants (cascade refrigeration)."},
        {"label": "Humidity", "unit": "% RH", "min": 0, "max": 100, "from": 10, "to": 98, "ticks": [0, 20, 40, 60, 80, 100], "note": "On the 35H and 70H variants, between 10 °C and 85 °C."},
        {"label": "Pressure", "unit": "mbar", "min": 0, "max": 1000, "from": 10, "to": 1000, "ticks": [0, 200, 400, 600, 800, 1000], "note": "Ground to 10 mbar in 30 minutes; 1 mbar on request."}
      ],
      models: [
        { name: "EA600", volume: "600 L", w: 800, d: 850, h: 900, ext: "1433 × 2720 × 2570 mm", cooling: "Air- or water-cooled" },
        { name: "EA950", volume: "950 L", w: 1000, d: 1000, h: 950, cooling: "Water-cooled" },
        { name: "EA1400", volume: "1400 L", w: 1100, d: 1350, h: 950, ext: "1625 × 3110 × 2705 mm", cooling: "Water-cooled" }
      ],
      perModel: {
        EA600: [['Ramp rate', '5 K/min'], ['Altitude', 'Ground to 10 mbar within 30 minutes'], ['Altitude with temperature', '−60 to +40 °C (70H build)']],
        EA950: [['Ramp rate', '5, 10 or 15 K/min (5K, 10K, 15K models)'], ['Humidity models', 'Add an ambient compressor stage']],
        EA1400: [['As built (40H)', '−40 to +180 °C, 3 °C/min'], ['Altitude', 'Ground to 1 mbar within 40 minutes'], ['Altitude with temperature', '−20 to +40 °C']]
      },
      envelope: {
        x: { label: 'Temperature', unit: '°C', min: -80, max: 200, ticks: [-80, -40, 0, 40, 80, 120, 160, 200] },
        y: { label: 'Pressure', unit: 'mbar', min: 1, max: 1013, log: true, ticks: [1, 10, 100, 300, 1013], top: 'sea level', tickLabels: { 1: '1 · ≈ 48 km', 10: '10 · ≈ 31 km', 100: '100 · ≈ 16 km', 300: '300 · ≈ 9 km', 1013: '1013 · ground' } },
        regions: [
          { x0: -70, x1: 180, y0: 800, y1: 1013, label: 'Temperature and humidity at ground pressure', tone: 'ext' },
          { x0: -60, x1: -20, y0: 10, y1: 1013, label: '70 models', tone: 'cold' },
          { x0: -20, x1: 40, y0: 10, y1: 1013, label: 'Altitude with temperature', tone: 'main' },
          { x0: -20, x1: 40, y0: 1, y1: 10, label: 'Down to 1 mbar (EA1400 build)', tone: 'opt' }
        ],
        note: 'From the EA600 and EA1400 offers: altitude runs between −60 °C (70 models) or −20 °C and +40 °C; heights are the standard atmosphere.',
        title: 'Altitude and temperature, together',
        explain: [
          'Left to right is temperature. Bottom to top is air pressure: the higher you go, the thinner the air, so the top of the graph is the ground and the bottom is about 48 km up.',
          'The grey band at the top is the chamber as a climatic chamber, at ground pressure: −70 °C to +180 °C, with humidity on the H models.',
          'The orange box is altitude with temperature: any height down to 10 mbar between −20 °C and +40 °C. The blue part takes it to −60 °C on 70 models; the dashed part is the 1 mbar build.',
          'Temperature is settled first, then the air is pumped out; while the chamber climbs, the temperature moves a little.'
        ]
      },
      common: [
        ['Temperature', '−35 / −70 to 180 °C at ground pressure'], ['Deviation in time', '±0.1 to ±1.2 °C at the control sensor'],
        ['Uniformity', '1.5 °C below 1000 L, 2.0 °C to 2000 L (IEC 60068-3-5)'],
        ['Humidity', '10 to 98 % RH between 10 and 85 °C, ±3 % RH (H variants)'],
        ['Altitude', 'Ground to 10 mbar, held within ±3 mbar'], ['Test modes', 'Temperature cycling, altitude cycling, temperature with humidity, temperature with altitude'],
        ['Vacuum', 'Two-stage: rotary vane pump with a dry roots pump'],
        ['Supply', '415 V AC ±5 %, 3 phase, 50/60 Hz, 4 wire + E'], ['Room', 'Up to 35 °C; 500–600 mm clear on three sides; 1″ BSP drain']
      ]
    },
    lineup: [{
      title: 'EA series, models', cols: ['Model', 'Ramp rate', 'Refrigeration', 'Compressor stage', 'Temperature', 'Humidity'],
      rows: [
        { group: '600 L' },
        ['EA600-35T-5K-W', '5 K/min', 'Air / water cooled', 'Single', '−35 to +180 °C', '—'],
        ['EA600-35H-5K-W', '5 K/min', 'Air / water cooled', 'Single', '−35 to +180 °C', '10 to 98 % at 10 to 85 °C'],
        ['EA600-70T-5K-W', '5 K/min', 'Air / water cooled', 'Cascade', '−70 to +180 °C', '—'],
        ['EA600-70H-5K-W', '5 K/min', 'Air / water cooled', 'Cascade', '−70 to +180 °C', '10 to 98 % at 10 to 85 °C'],
        { group: '950 L' },
        ['EA950-35T-5K/10K/15K-W', '5, 10 or 15 K/min', 'Water cooled', 'Single', '−35 to +180 °C', '—'],
        ['EA950-35H-5K/10K/15K-W', '5, 10 or 15 K/min', 'Water cooled', 'Single + ambient', '−35 to +180 °C', '10 to 98 % at 10 to 85 °C'],
        ['EA950-70T-5K/10K/15K-W', '5, 10 or 15 K/min', 'Water cooled', 'Cascade', '−70 to +180 °C', '—'],
        ['EA950-70H-5K/10K/15K-W', '5, 10 or 15 K/min', 'Water cooled', 'Cascade + ambient', '−70 to +180 °C', '10 to 98 % at 10 to 85 °C'],
        { group: '1400 L' },
        ['EA1400-40H-W (built)', '3 °C/min', 'Water cooled', 'Single', '−40 to +180 °C', '10 to 98 % at 10 to 85 °C']
      ],
      notes: ['T models hold temperature only; H models add humidity. The K figure is the ramp rate (5K = 5 K per minute); A is air-cooled, W water-cooled.', 'Water-cooled chambers need chilled water from the user.']
    }],
    build: [
      { title: 'Construction', points: ['Mono-block on an I-section base frame, 2 mm CRCS powder coated', '10 mm stainless inner walls, so nothing bows under vacuum', 'Vacuum-tight D-type silicone door seal; square-threaded screw door locking', 'Heated viewing window; 115 mm feed-through on either side'] },
      { title: 'Vacuum', points: ['Two-stage pump: rotary vane with a dry roots pump', 'Moisture trap in the line to protect the pump', 'In-line solenoid valve to hold the set altitude; equalising valve to set the climb rate', 'Manual bypass for a power failure; pressure transmitter for measurement and control'] },
      { title: 'Humidity under vacuum', points: ['Pneumatic, vacuum-sealed humidity valve: shut under vacuum, open for climatic runs', 'Self-pressurised humidity generator with Inconel immersion heaters', 'Refrigeration dehumidification with dew-point control'] },
      { title: 'Safety', points: ['EMI filter and surge protection; phase, under- and over-voltage protection', 'Mechanical and software high/low temperature cut-outs', 'Refrigerant high/low pressure trips; compressor protection', 'Door-open sensor that stops the chamber'] }
    ]
  },
  // from the ETB600-40H-A and ETB1400-70H-5K-W technical offers (company-data/BATTERY)
  battery: {
    studio: {
      headline: [["Temperature", "−70 to 180", "°C"], ["Humidity", "10 to 98", "% RH"], ["Hazard level", "Up to EUCAR 7", ""], ["Ramp rate", "3 to 5", "°C/min average"]],
      bars: [
        {"label": "Temperature", "unit": "°C", "min": -80, "max": 200, "from": -40, "to": 180, "ticks": [-80, -40, 0, 40, 80, 120, 160, 200], "ext": [-70, -40], "note": "Down to −70 °C on the 70T and 70H variants."},
        {"label": "Humidity", "unit": "% RH", "min": 0, "max": 100, "from": 10, "to": 98, "ticks": [0, 20, 40, 60, 80, 100], "note": "On the H variants, between 10 °C and 85 °C."}
      ],
      models: [
        { name: "ETB600", volume: "600 L", w: 800, d: 850, h: 900, ext: "1155 × 1960 × 2115 mm", cooling: "Air-cooled, single stage", noise: "75–82 dB(A) at 1 m" },
        { name: "ETB1400", volume: "1400 L", w: 1100, d: 1350, h: 950, ext: "1460 × 2559 × 2320 mm", cooling: "Water-cooled, cascade" }
      ],
      perModel: {
        ETB600: [['As built (40H)', '−40 to +180 °C'], ['Hazard level', 'Up to EUCAR 7'], ['Ramp rate', '3 °C/min average, 2 °C/min linear, +120 to −20 °C'], ['Access ports', '115 mm left, 65 mm right'], ['Mobility', '4″ heavy-duty castors with levelling pads']],
        ETB1400: [['As built (70H)', '−70 to +180 °C'], ['Hazard level', 'Up to EUCAR 6'], ['Ramp rate', '5 °C/min average; 3 °C/min with 1 kW and 150 kg load, −30 to +90 °C']]
      },
      common: [
        ['Temperature', '−40 / −70 to 180 °C'], ['Deviation in time', '±0.1 to ±1.2 °C at the control sensor'],
        ['Uniformity', '1.5 °C below 1000 L, 2.0 °C to 2000 L (IEC 60068-3-5)'],
        ['Humidity', '10 to 98 % RH between 10 and 85 °C, ±3 % RH (H variants)'],
        ['Safety limit', 'Separate temperature safety controller, set to 120 °C'],
        ['Controller', '10.1″ multi-touch on Linux, 50 programs of 49 segments, VNC remote, PDF reports'],
        ['Supply', '415 V AC ±5 %, 3 phase, 50/60 Hz, 4 wire + E'], ['Room', 'Up to 35 °C; 600–1000 mm clear on three sides (air-cooled); 1″ BSP drain']
      ]
    },
    lineup: [{
      title: 'ETB series, models', cols: ['Model', 'Temperature', 'Humidity'],
      rows: [['ETB150', '−40 / −70 to 180 °C', '10 to 98 % RH'], ['ETB300', '−40 / −70 to 180 °C', '10 to 98 % RH'], ['ETB600', '−40 / −70 to 180 °C', '10 to 98 % RH'], ['ETB950', '−40 / −70 to 180 °C', '10 to 98 % RH'], ['ETB1400', '−40 / −70 to 180 °C', '10 to 98 % RH']],
      notes: ['T models hold temperature only; H models add humidity, between 10 and 85 °C.', 'Power supply: 415 V AC, 3 phase, 50/60 Hz, customisable to the destination country.']
    }],
    tables: [{ title: 'EUCAR hazard levels, what the chamber is built to contain', rows: [
      ['0, no effect', 'No loss of function'],
      ['1, passive protection activated', 'No defect, leakage, venting, fire, rupture, explosion or thermal runaway; the protection device needs repair'],
      ['2, defect or damage', 'No leakage, venting, fire, rupture or explosion; the cell is damaged and needs repair'],
      ['3, leakage', 'No venting, fire, rupture or explosion; less than 50 % of the electrolyte lost'],
      ['4, venting', 'No fire, rupture or explosion; more than 50 % of the electrolyte lost'],
      ['5, fire or flame', 'No rupture or explosion (no flying parts)'],
      ['6, rupture', 'No explosion, but parts of the active mass are thrown out'],
      ['7, explosion', 'The cell comes apart']
    ] }],
    build: [
      { title: 'Fire', points: ['CO₂ suppression: two pre-filled liquid CO₂ cylinders on a solenoid line, flooding the chamber automatically when fire is detected (the CO₂ also cools)', 'More cylinders can be added in series; a manual extinguisher port as well', 'CO and O₂ electrochemical detectors in flameproof housings, plus an LEL monitor for combustible gas', 'O₂ sensors last about 1.5 years and are then replaced'] },
      { title: 'Pressure and gas', points: ['Reversible pressure-relief flap that reseats when pressure falls', 'Mechanical relief port on top with a one-way valve that opens up to 90 %', 'Exhaust damper and blower that clear the chamber when a detector trips', 'Automatic purge with dry air or nitrogen after every test, out through the user’s wet scrubber'] },
      { title: 'Door and status', points: ['Electromagnetic door lock while running, plus a safety chain if the latch fails', 'Three status lamps: amber ready, green running, red with alarm for a fault', 'Separate temperature safety controller at 120 °C', 'Door-open sensor that stops the chamber'] },
      { title: 'Chamber', points: ['Mono-block on an I-section base, 2 mm CRCS outside, stainless test space, X-ray welded and leak tested', 'Mineral-wool insulation; diagonally joined silicone door seals', 'Nitrogen-filled, vacuum-glazed window with defog heater', 'Refrigeration: single stage (−40) or cascade (−70), R-449A / R-404A with R-23'] }
    ],
    notes: ['Scrubber, exhaust ducting to outside and the CO₂ cylinders are supplied by the user.']
  },
  // from the ETC 2TR–50TR installation-requirement sheets (company-data/ETC/specs); the full figures are in src/data/etc-specs.json (tools/etc_sheet.py)
  chillers: {
    studio: {
      headline: [['Capacity', '2 – 60', 'TR'], ['Water flow', '20 – 600', 'LPM'], ['DM water tank', '40 – 1200', 'L'], ['Ambient', 'Up to 40', '°C']],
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
        { name: 'ETC50', volume: '50 TR', w: 3700, d: 1600, h: 2000, weight: '1250 kg (approx.)', load: '50.1 kW (max)', noise: '80–84 dB(A) at 1 m' },
        { name: 'ETC60', volume: '60 TR', w: 3000, d: 2100, h: 2300, load: '78 kW rated' }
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
        'ETC50': [['Water flow', '500 LPM at 3–4 bar'], ['DM water tank', '1000 L per fill'], ['Heat rejected', '165,000 kcal/h'], ['Water in / out', '2½″'], ['Clear space around', '1.5 m']],
        'ETC60': [['Capacity', '180,000 kcal/h'], ['Water flow', '600 LPM at 3–4 bar'], ['Water tank', '1200 L'], ['Water in / out', '3″ BSP'], ['Compressors', 'Hermetic scroll, double circuit, 400 V, 130 A'], ['Condenser', '4 fans, 60,000 CFM']]
      },
      common: [
        ['Supply', '415 V AC, 3 phase, 50/60 Hz, 3 wire + E'], ['Water', 'DM water, delivered at 3–4 bar'],
        ['Condensers', 'Air-cooled fin and tube, 1 to 10 by model'], ['Ambient', '15–40 °C, 10–90 % RH'], ['Sizes and weights', 'Approximate'],
        ['Water out', '15 °C ± 5 °C'], ['Compressors', 'Hermetic to 5 TR, hermetic scroll above; single circuit to 25 TR, double above'], ['Refrigerant', 'R407C or R22'], ['Evaporator', 'Brazed plate heat exchanger'], ['Pipe run', 'Designed for 10–15 m to the chamber and 10 m head; longer runs need a bigger pump']
      ],
      space: 'Outside size',
      rating: 'Capacity'
    },
    tables: [{ title: 'Water to fill it with (DM water, plus 20–30 % glycol against icing)', rows: [['pH', '5 to 7'], ['Conductivity', '10 to 1000 µS'], ['Resistivity', '50,000 to 100,000 Ω·cm'], ['Total dissolved solids', 'Below 0.1 mg/L'], ['Total suspended solids', 'None'], ['Chlorides', '1.0 ppm at most']] }],
    build: [
      { title: 'Construction', points: ['Hermetic scroll or reciprocating compressors', 'Finned-coil condensers with copper tubes and aluminium fins, A-frame on top with exhaust fans', 'Axial fans with die-cast aluminium blades', 'BPHE evaporators', 'Heavy MS base frame, CRCA panels, sand blasted and weatherproof powder coated; 19 mm nitrile insulation', 'Pressure switches, gauges and a compressor crankcase heater'] },
      { title: 'Tank and pump', points: ['Built-in SS 304, 16-gauge tank, TIG welded, 20–25 mm PU foam; outlet, inlet, make-up, drain and overflow', 'Horizontal multistage stainless pump in a closed loop, with dry-run and freeze protection', 'Bypass valve for flow and pressure, pressure gauge, suction valve and strainer', 'Chiller and chamber supplied separately; the pipes between them are the user’s'] },
      { title: 'Control and safety', points: ['Digital temperature controller on the tank water', 'IP-sealed control panel, emergency stop on the door', 'MPCB / MCB, phase, voltage, EMI and surge protection', 'Low-water dry-run trip, antifreeze protection, high/low pressure cut-outs, compressor thermal and reverse-rotation protection'] }
    ]
  },
  // from the ESC-series sheet (SUB ZERO.pdf, company-data/SUBZERO). Outside heights print as 'H 1200 +600mm': the base height plus a
  // second figure the sheet does not explain (lid or refrigeration section); the drawing uses the base height
  'sub-zero': {
    studio: {
      headline: [['Temperature', '−35 to −80', '°C'], ['With LN2', 'Down to −175', '°C'], ['Volume', '150 to 2500', 'L'], ['Cooling', '25 to 300', 'kg/h']],
      bars: [],
      models: [
        { name: 'ESC150-80-T', volume: '150 L', w: 750, d: 450, h: 450, ext: '1100 × 850 × 1200 mm, + 600 mm', load: '5 kW', cooling: 'Water-cooled', noise: '68–72 dB(A)' },
        { name: 'ESC300-80-T', volume: '300 L', w: 1200, d: 500, h: 500, ext: '1600 × 900 × 1250 mm, + 650 mm', load: '8 kW', cooling: 'Water-cooled', noise: '68–72 dB(A)' },
        { name: 'ESC600-80-T', volume: '600 L', w: 1200, d: 750, h: 750, ext: '2100 × 1150 × 1150 mm, + 850 mm', load: '16 kW', cooling: 'Water-cooled', noise: '68–72 dB(A)' },
        { name: 'ESC950-80-T', volume: '950 L', w: 1250, d: 850, h: 900, ext: '2200 × 1250 × 1300 mm, + 950 mm', load: '20 kW', cooling: 'Water-cooled', noise: '68–72 dB(A)' },
        { name: 'ESC1800-80-F', volume: '1800 L', w: 1150, d: 1300, h: 1250, ext: '1600 × 1900 × 2400 mm, + 1400 mm', load: '20 kW', cooling: 'Water-cooled', noise: '68–72 dB(A)' },
        { name: 'ESC2500-80-F', volume: '2500 L', w: 1150, d: 1800, h: 1250, ext: '1600 × 2400 × 2400 mm, + 1400 mm', load: '32 kW', cooling: 'Water-cooled', noise: '70–74 dB(A)' }
      ],
      perModel: {
        'ESC150-80-T': [['Cooling capacity', '25 kg/h'], ['Loading height', '1100 mm']],
        'ESC300-80-T': [['Cooling capacity', '95 kg/h'], ['Loading height', '1150 mm']],
        'ESC600-80-T': [['Cooling capacity', '125 kg/h'], ['Loading height', '1050 mm']],
        'ESC950-80-T': [['Cooling capacity', '250 kg/h'], ['Loading height', '1200 mm']],
        'ESC1800-80-F': [['Cooling capacity', '225 kg/h'], ['Loading height', '1200 mm']],
        'ESC2500-80-F': [['Cooling capacity', '300 kg/h'], ['Loading height', '1200 mm']]
      },
      common: [
        ['Temperature', '−35 to −80 °C; optional LN2 cooling to −175 °C'], ['Control accuracy', '±0.1 to ±1.2 K'], ['Uniformity', '±0.1 to ±2.2 K'],
        ['Refrigeration', 'Cascade, with a water-cooled condenser'], ['Insulation', 'High-efficiency PUF'], ['Controller', 'Programmable Eurotherm'],
        ['Supply', '400–415 V AC ±5 %, 3 phase, 50/60 Hz, 4 wire + E; other voltages to order'], ['Drain', '1″ BSP female, gravity']
      ],
      na: ['envelope', 'ramp']
    },
    lineup: [{
      title: 'ESC series, models', cols: ['Model', 'Volume', 'Interior, W × D × H (mm)', 'Outside, W × D × H (mm)', 'Cooling capacity', 'Connected load'],
      rows: [
        ['ESC150-80-T', '150 L', '750 × 450 × 450', '1100 × 850 × 1200 (+ 600)', '25 kg/h', '5 kW'],
        ['ESC300-80-T', '300 L', '1200 × 500 × 500', '1600 × 900 × 1250 (+ 650)', '95 kg/h', '8 kW'],
        ['ESC600-80-T', '600 L', '1200 × 750 × 750', '2100 × 1150 × 1150 (+ 850)', '125 kg/h', '16 kW'],
        ['ESC950-80-T', '950 L', '1250 × 850 × 900', '2200 × 1250 × 1300 (+ 950)', '250 kg/h', '20 kW'],
        ['ESC1800-80-F', '1800 L', '1150 × 1300 × 1250', '1600 × 1900 × 2400 (+ 1400)', '225 kg/h', '20 kW'],
        ['ESC2500-80-F', '2500 L', '1150 × 1800 × 1250', '1600 × 2400 × 2400 (+ 1400)', '300 kg/h', '32 kW']
      ],
      notes: ['T models are temperature only; F models are the large floor units. Every model: −35 to −80 °C, LN2 option to −175 °C.', 'Outside heights are printed with a second figure (e.g. 1200 + 600 mm); ask for the drawing.', 'Power supply: 400–415 V AC, 3 phase, 50/60 Hz, customisable to the destination country.']
    }],
    build: [{ title: 'Strip cooling, for razor blades', points: ['Temperature limits: Ambient to −80 °C', 'Strip passes: 2 or 4', 'Strip slot dimensions: 50 × 15 mm', 'Strip slot to slot: 12 mm', 'Ground to strip pass height: 700 mm', 'Maximum speed: 70 ft/min', 'Suitable for: Thickness 0.4 mm, width up to 15 mm'] }, { title: 'Construction', points: ['Strip-cooled deep freezers for sub-zero treatment of razor blades and automotive parts', 'Solid aluminium block heat exchanger with a circulation coil and brass strips', 'Glycol-based refrigerant system for uniform sub-zero conditioning', 'Two-channel digital set-point PID controllers: strip cooling and chamber set separately'] }]
  },
  // from the EO-series model table (unnamed.png, Nov 2026) and the EO300-300T technical offer (Tecnical Details.pdf, company-data/OVEN)
  'ovens-dryers': {
    studio: {
      headline: [["Oven temperature", "Up to 250", "°C"], ["Dryer temperature", "Up to 150", "°C"], ["Oven volume", "150 to 3000", "L"], ["Dryer trays", "12 to 192", ""]],
      bars: [],
      models: [
        { name: "EO150", volume: "150 L", w: 550, d: 400, h: 700 },
        { name: "EO300", volume: "300 L", w: 650, d: 600, h: 800, ext: "1000 × 1265 × 1400 mm (approx., 300T build)" },
        { name: "EO600", volume: "600 L", w: 800, d: 850, h: 900 },
        { name: "EO950", volume: "950 L", w: 1000, d: 1000, h: 950 },
        { name: "EO1400", volume: "1400 L", w: 1100, d: 1350, h: 950 }
      ],
      perModel: {
        EO300: [['300 °C build (EO300-300T)', '25 °C above ambient to 300 °C, ±1.0 °C, gradient ±1.5 °C, 2 °C/min']]
      },
      common: [
        ["Oven temperature", "180T models: ambient + 20–30 °C to 180 °C, with a window. 250T models: to 250 °C, no window (EO950-250T to 200 °C)"],
        ["300 °C", "Built to order (EO300-300T)"], ["Dryer temperature", "Up to 150 °C (see the dryers in the full table)"],
        ["Control", "Single set-point microprocessor PID, heaters on zero-crossing relays"],
        ["Supply", "400–415 V AC, 3 phase, 50/60 Hz, neutral and earth"]
      ],
      space: "Oven interior",
      na: ["envelope"]
    },
    lineup: [
      { title: 'EO series industrial ovens', cols: ['Model', 'Volume', 'Temperature', 'Window'], rows: [
        { group: 'To 180 °C' },
        ['EO150-180T', '150 L', 'Ambient + 20 to 180 °C', 'Yes'], ['EO300-180T', '300 L', 'Ambient + 20 to 180 °C', 'Yes'], ['EO600-180T', '600 L', 'Ambient + 20 to 180 °C', 'Yes'],
        ['EO950-180T', '950 L', 'Ambient + 25 to 180 °C', 'Yes'], ['EO1400-180T', '1400 L', 'Ambient + 30 to 180 °C', 'Yes'], ['EO3000-180T', '3000 L', 'Ambient + 30 to 180 °C', 'Yes'],
        { group: 'To 250 °C' },
        ['EO150-250T', '150 L', 'Ambient + 20 to 250 °C', 'No'], ['EO300-250T', '300 L', 'Ambient + 20 to 250 °C', 'No'], ['EO600-250T', '600 L', 'Ambient + 20 to 250 °C', 'No'],
        ['EO950-250T', '950 L', 'Ambient + 25 to 200 °C', 'No'], ['EO1400-250T', '1400 L', 'Ambient + 30 to 250 °C', 'No'], ['EO3000-250T', '3000 L', 'Ambient + 30 to 250 °C', 'No']
      ], notes: ['Power supply: 415 V AC, 3 phase.', 'Inner sizes (W × D × H): EO150 550 × 400 × 700, EO300 650 × 600 × 800, EO600 800 × 850 × 900, EO950 1000 × 1000 × 950, EO1400 1100 × 1350 × 950 mm.'] },
      { title: 'ETD series industrial dryers', cols: ['Model', 'Trays', 'Inner size (mm)', 'Trolleys'], rows: [['ETD12-150T', '12', '840 × 460 × 920', '—'], ['ETD24-150T', '24', '840 × 920 × 920', '1'], ['ETD48-150T', '48', '1020 × 920 × 1830', '1'], ['ETD96-150T', '96', '2040 × 920 × 1830', '2'], ['ETD192-150T', '192', '2040 × 1830 × 1830', '4']], notes: ['Up to 150 °C.', 'Power supply: 415 V AC, 3 phase, 50/60 Hz, customisable to the destination country.'] }
    ],
    build: [
      { title: 'Built for', points: ['Curing, heat processing, ageing and annealing', 'Uniform temperature distribution and process stability', 'Energy efficiency; multiple capacities, customised to the process'] },
      { title: 'Construction', points: ['Mono-block, CRCS powder-coated outside, high-grade stainless inside', 'Floor reinforced for distributed loads; adjustable stainless rod shelf', 'Silicone door seals on isolation mounts; compression cam locks with key interlock', '115 mm and 65 mm access ports; 4″ castors with levelling pads'] },
      { title: 'Heating and safety', points: ['Co-axial fan on a stainless extended shaft; heaters in the plenum, out of sight of the load', 'Inconel-sheathed or nichrome heaters on zero-crossing relays or thyristors', 'Mechanical and software high/low temperature cut-outs; heater over-temperature trip', 'EMI filter, surge, phase and voltage protection'] }
    ]
  },
  'e-motor': { tables: [{ title: 'Key figures', rows: [['Motor power', '10 kW to 200 kW'], ['Refrigeration', 'Common water-cooled remote unit'], ['Air delivery', 'Conditioned air through insulated flexible ducts'], ['Set-up', 'Standalone environmental chamber, several test volumes']] }] },
  // from the drop testing machine technical spec (company-data/DROP)
  // from the old envisystech.com solar panel testing page
  'solar-pv': { tables: [{ title: 'PV module tests', rows: [
    ['IEC 61215 (crystalline silicon)', 'Thermal cycling −40 to +85 °C, 50 or 200 cycles; humidity freeze −40 to +85 °C at 85 % RH, 10 cycles; damp heat +85 °C at 85 % RH'],
    ['IEC 61646 (thin film)', 'The same thermal cycling, humidity freeze and damp heat sequences, for thin-film modules'],
    ['IEC 61730', 'PV module safety qualification, part 2: requirements for testing'],
    ['IEC 62108', 'Concentrator PV modules and assemblies: design qualification'],
    ['UL 1703', 'Flat-plate PV modules and panels'],
    ['ASTM E1171', 'PV modules in cyclic temperature and humidity']
  ] }] },
  'drop-test': {
    headline: [['Drop height', 'Up to 2000', 'mm'], ['Tolerance', '± 10', 'mm'], ['Load', '0 – 80', 'kg'], ['Specimen', 'Up to 900 × 500 × 900', 'mm']],
    tables: [
      { title: 'The drop', rows: [['Drop height', 'Adjustable, up to 2000 mm'], ['Drop tolerance', '±10 mm'], ['Drops', 'Face, edge and corner'], ['Load', '0 to 80 kg'], ['Largest specimen', '900 × 500 × 900 mm (W × D × H)'], ['Height setting', 'Motorised, by gear motor, with a digital height display']] },
      { title: 'The machine', rows: [['Drop arms (flange)', 'About 700 × 350 × 10 mm each'], ['Base plate', '1200 × 1400 × 10 mm; SS, painted MS or wood'], ['Safety', 'Fence and photoelectric sensor'], ['Weight', 'About 400 kg'], ['Supply', '380 V, 50 Hz, 5 A']] }
    ]
  },
  // from the two UV technical specifications (company-data/UV): the panel tester and the cabinet chamber
  uv: {
    headline: [['Irradiance', '0.3 – 1.77', 'W/m²'], ['Lamps', '8 × 40', 'W'], ['Black panel', 'Up to 80', '°C'], ['Exposure area', '5175', 'cm²']],
    lineup: [{
      title: 'UV chambers, the two versions', cols: ['', 'Panel UV tester', 'Cabinet UV chamber'],
      rows: [
        ['Samples', '48 panels of 75 × 150 mm, 75° from horizontal', 'Flat on a shelf'],
        ['Lamp to sample', '50 mm, parallel', 'Adjustable, 40 to 520 mm in 50 mm steps (40–50 mm advised)'],
        ['Irradiance', '0.3 to 1.75 W/m²', '0.3 to 1.77 W/m²'],
        ['Interior, W × D × H', 'Not stated', '1080 × 600 × 595 mm'],
        ['Outside, W × D × H', '1300 × 600 × 1340 mm', '1330 × 720 × 1658 mm'],
        ['Weight', '161 kg', '298 kg'],
        ['Supply', '220 V AC, 50 Hz, 11.5 A max (16 A breaker)', '220 V AC, 50 Hz, 11.5 A max (16 A breaker)']
      ],
      notes: ['Both: UVA-340 or UVB-313 lamps, 8 × 40 W, 6000 h; exposure area 5175 cm²; light, condensation and spray cycles.', 'Both run in a room at 20 to 30 °C and up to 85 % RH, with ventilation.']
    }],
    tables: [
      { title: 'Light and climate', rows: [['Lamps', 'UVA-340 (sunlight, 295–365 nm) or UVB-313 (harsher, for quick screening)'], ['Irradiance control', 'Closed loop: 4 sensors, one per pair of lamps; corrected as the lamps age'], ['Black panel', 'Room +10 °C to 80 °C; light cycle about 45–80 °C, condensation about 40–60 °C'], ['Condensation', '100 % RH from a heated water tray; dew forms on the cooler samples'], ['Water spray', '0 to 4 L/min, for rain and thermal shock']] },
      { title: 'Water and site', rows: [['Water', 'pH 6 to 8, below 5 µS/cm, solids below 1 ppm, silica below 0.1 ppm'], ['Use', 'Condensation 7 L a day; spray up to 5 L/min'], ['Drain', 'Pipe over 26 mm, no higher than 100 mm off the floor'], ['Room', '20 to 30 °C, 0 to 85 % RH, ventilated, free of dust']] }
    ],
    build: [
      { title: 'Construction', points: ['SUS304 stainless-steel test space', 'Coated stainless sheet-metal body on lockable PU castors', 'Anodised aluminium sample holders', 'Eight lamps, four on each side'] },
      { title: 'Control', points: ['Siemens S7-200 PLC with a 7″ touch screen', '6 programs of 10 segments, or a fixed set point; 1 to 9999 h', 'Logs every minute; Excel export by USB; Ethernet TCP/IP', 'Power-failure memory'] },
      { title: 'Protection', points: ['Low water level, with automatic top-up', 'Independent over-temperature cut-out with a buzzer', 'Leakage and heater overload alarms', 'Irradiance error alarm and calibration prompt'] }
    ]
  },
  // from the SX/6500/H technical specification (company-data/XENON)
  xenon: {
    headline: [['Xenon lamp', '6.5', 'kW'], ['Exposure area', '6500', 'cm²'], ['Black panel', '50 – 100', '°C'], ['Humidity', '10 – 95', '% RH']],
    tables: [
      { title: 'Light', rows: [['Lamp', '6.5 kW water-cooled long-arc xenon, 2000 h'], ['Filters', 'Borosilicate inner, quartz outer; others to order'], ['Irradiance control', '0.30–0.85 W/m² at 340 nm · 0.5–1.65 W/m² at 420 nm · 30–100 W/m² at 300–400 nm · 300–800 W/m² at 300–800 nm'], ['Samples', '63 to 65 panels of 150 × 70 mm on a rotating drum, 1 to 7 rpm']] },
      { title: 'Temperature and humidity', rows: [['Light cycle', 'Black panel 50–100 °C, black standard 55–105 °C'], ['Light, IR filter', 'Black panel 35–85 °C, black standard 40–90 °C'], ['Dark cycle', '25–45 °C'], ['With immersion', 'Light 35–55 °C, dark 30–50 °C'], ['Chamber air', 'Light 35–65 °C, dark 25–45 °C'], ['Humidity', 'Light 10–75 % RH; dark or spray 50–95 % RH']] },
      { title: 'Site', rows: [['Outside, W × D × H', '1000 × 1350 × 1950 mm'], ['Weight', '500 kg'], ['Supply', '380 V, 3 phase 5 wire, 50 Hz, 15 kW, 30 A'], ['Lamp cooling', 'Water-cooled lamp: needs a chiller (offered with the chamber)'], ['Water', 'Deionised, below 0.1 µS, silica below 0.2 ppm; humidity 0.2 L/min, spray 0.21 L/min front and back'], ['Air', '0.4 to 0.7 MPa for humidification'], ['Room', '16 to 30 °C, up to 85 % RH; hot, wet exhaust ducted outside; drain 2 L/min']] }
    ],
    build: [
      { title: 'Construction', points: ['SUS304 stainless-steel test space', 'Corrosion-resistant coated steel body on lockable PU castors', 'Tilted, rotating drum holder with stainless spring clips', 'Fin heaters in SUS304, air heating for even temperature'] },
      { title: 'Control', points: ['Siemens PLC with a 10″ touch screen', '9 programs of 10 segments, plus 6 preset standard programs; 1 to 99999 h', 'Controls on black panel, black standard or chamber air temperature', 'Logs every minute; Excel export by USB; power-failure memory'] },
      { title: 'Protection', points: ['Irradiance error and over-temperature alarms', 'Water conductivity too high', 'Cooling water too hot, too little flow, tank low', 'Heater overload; independent over-temperature cut-out'] }
    ]
  },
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
