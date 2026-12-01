/**
 * The test standards Envisys chambers are built to run, one page each (/standards/<slug>), for the engineers who search by standard.
 * Which chambers run each one comes from `standards` in config/products.ts; this file only says, in plain words, what the standard is.
 */
import { products, stdFamily, type Product } from './products'

export interface Standard { family: string; slug: string; title: string; what: string; body: string; conditions: [string, string][] }

const S: [string, string, string, string][] = [
  // family, short title, one line, a short paragraph
  ['IEC 60068', 'Environmental testing', 'The international family of environmental tests for electrical and electronic products.',
    'IEC 60068-2 sets out how to test a product in cold (-2-1), dry heat (-2-2), change of temperature (-2-14), damp heat (-2-30 cyclic, -2-78 steady), salt mist (-2-11, -2-52), vibration (-2-6, -2-64), shock (-2-27), low air pressure (-2-13) and more. IEC 60068-3-5 describes how a temperature chamber itself should perform. Most product specifications in electronics, automotive and defence point to one of its parts.'],
  ['MIL-STD-810', 'Environmental engineering for defence equipment', 'The US defence standard for proving equipment survives the environments it will meet.',
    'Each environment is a numbered method: low pressure (500), high temperature (501), low temperature (502), temperature shock (503), solar radiation (505), humidity (507), salt fog (509), sand and dust (510), vibration (514) and combined environments (520). It is widely used beyond defence as a benchmark for rugged products.'],
  ['MIL-STD-883', 'Test methods for microelectronics', 'US defence test methods for microcircuits and semiconductor devices.',
    'Method 1010 is temperature cycling: devices are moved between hot and cold extremes for a set number of cycles to expose weak bonds, solder joints and packaging faults.'],
  ['JESD22-A104', 'Temperature cycling (JEDEC)', 'The JEDEC semiconductor industry test for temperature cycling.',
    'Used to qualify semiconductor packages and solder joints by cycling them between temperature extremes, usually in a two-zone thermal shock chamber.'],
  ['MIL-STD-202', 'Test methods for electronic component parts', 'The US defence test methods for electronic and electrical component parts.',
    'Covers environmental tests on parts such as resistors, capacitors, relays and connectors, including high- and low-temperature exposure, thermal shock and humidity.'],
  ['MIL-STD-331', 'Environmental tests for fuzes', 'The US defence test methods for fuzes, safe-and-arm devices and their components.',
    'Its climatic tests include temperature, humidity and thermal cycling, run on small, high-value parts.'],
  ['JESD22-A119', 'Low-temperature storage (JEDEC)', 'The JEDEC semiconductor test for storage at low temperature.',
    'Devices are held unpowered at a low temperature for a set time, then checked, to show that cold storage does not damage them.'],
  ['JESD22-A105', 'Power and temperature cycling (JEDEC)', 'The JEDEC test that cycles temperature while the device is switched on and off.',
    'Combining power and temperature cycles exposes faults in solder joints, bonds and packages that appear in real use.'],
  ['EN 300019', 'Environmental conditions for telecom equipment', 'The European (ETSI) standard for the environments telecom equipment must survive.',
    'Part 2-4 covers equipment installed at outdoor, non-weatherprotected locations, with its temperature, humidity and cycling tests.'],
  ['JSS 55555', 'Environmental testing of defence equipment (India)', 'The Indian Joint Services specification for environmental testing of defence equipment.',
    'Used across Indian defence procurement, it sets climatic tests such as dry heat, cold, damp heat and temperature change, with their severities.'],
  ['RTCA DO-160', 'Environmental conditions for airborne equipment', 'The aviation standard for testing equipment carried on aircraft.',
    'Section 4 covers temperature and altitude: equipment is run at the low pressure and temperatures of flight, including rapid decompression. Avionics suppliers test to it to certify their equipment.'],
  ['UN 38.3', 'Lithium battery transport tests', 'The UN tests a lithium battery must pass before it can be shipped.',
    'Test T.2 is the thermal test: cells and batteries are cycled between hot and cold extremes, then checked for leakage, venting or loss of voltage. T.1 simulates the low pressure of air transport.'],
  ['IEC 62133', 'Safety of portable batteries', 'Safety requirements for portable sealed cells and batteries.',
    'IEC 62133-2 covers lithium systems, with tests that include high-temperature exposure, temperature cycling and abuse conditions run in a controlled chamber.'],
  ['IEC 62660', 'Lithium-ion cells for electric vehicles', 'Performance and reliability tests for EV traction cells.',
    'IEC 62660-2 sets out reliability and abuse tests for lithium-ion cells used in electric vehicles, many of them at controlled temperature.'],
  ['AIS-156', 'Indian EV battery safety', 'The Indian automotive standard for the safety of electric vehicle batteries.',
    'Brought in for L-category electric vehicles (two- and three-wheelers), it includes thermal and environmental tests on battery packs.'],
  ['ISO 16750', 'Road vehicles: environmental conditions', 'Environmental conditions and tests for electrical equipment in road vehicles.',
    'Part 3 covers mechanical loads, including the vibration profiles for parts mounted on the engine, the body and the chassis, often run with temperature at the same time.'],
  ['IEC 60529', 'Degrees of protection (IP code)', 'The IP code: how well an enclosure keeps out dust and water.',
    'The first digit rates dust (IP5X dust-protected, IP6X dust-tight); the second rates water, from dripping (IPX1) to spraying (IPX3, IPX4), jets (IPX5, IPX6) and immersion (IPX7, IPX8).'],
  ['ISO 20653', 'Road vehicles: degrees of protection', 'The vehicle version of the IP code, including high-pressure washing.',
    'It adds IPX9K: hot water at high pressure from close range, as in a vehicle wash, and dust tests for vehicle parts.'],
  ['DIN 40050', 'Road vehicles: IP protection (DIN)', 'The German standard that first defined IPX9K for vehicle parts.',
    'Part 9 sets the high-pressure, high-temperature water jet test now carried into ISO 20653.'],
  ['ASTM B117', 'Salt spray (fog) testing', 'The most widely cited salt spray test in the world.',
    'Parts sit in a continuous neutral salt fog at a controlled temperature, and the time to corrosion is recorded. Used for coatings, plating and finished parts.'],
  ['ASTM G85', 'Modified salt spray (fog) testing', 'The ASTM practice for modified salt spray tests that build on ASTM B117.',
    'Five annexes change the solution, temperature or cycle to match a harsher environment: A1 acetic acid salt spray, A2 cyclic acidified salt fog, A3 sea-water acidified cyclic test (SWAAT), A4 salt spray with sulphur dioxide, and A5 dilute electrolyte fog and dry cycles (Prohesion). The cyclic annexes need a chamber that can switch between fog, dry and humid phases.'],
  ['ISO 9227', 'Salt spray tests', 'The international salt spray standard: neutral, acetic and copper-accelerated.',
    'Covers neutral salt spray (NSS), acetic acid salt spray (AASS) and copper-accelerated acetic acid salt spray (CASS) for comparing the corrosion resistance of metals and coatings.'],
  ['IEC 61215', 'PV module design qualification', 'The qualification tests for crystalline silicon solar modules.',
    'IEC 61215-2 includes thermal cycling (MQT 11), humidity freeze (MQT 12) and damp heat at 85 °C and 85 % RH for 1000 hours (MQT 13).'],
  ['IEC 61730', 'PV module safety', 'Safety qualification for photovoltaic modules.',
    'Builds on the IEC 61215 environmental sequences to show a module stays electrically safe over its life.'],
  ['ISTA 1A', 'Packaged product test (ISTA)', 'A basic integrity test for packaged products up to 68 kg.',
    'It combines vibration and drop tests to show a package protects its contents in normal shipping.'],
  ['ASTM D5276', 'Drop test of loaded containers', 'Free-fall drop testing of loaded shipping containers.',
    'Drops a filled container from set heights and orientations to judge how well it protects the product.'],
  ['DIN 75220', 'Solar simulation for vehicle parts', 'Ageing of vehicle components under simulated sunlight.',
    'Exposes interior and exterior parts to simulated solar radiation, dry or humid, to check fading, cracking and deformation.'],
  ['ISO 4892', 'Plastics: exposure to laboratory light sources', 'Accelerated weathering of plastics under artificial light.',
    'Part 3 uses fluorescent UV lamps with cycles of light and condensation to simulate years of outdoor exposure.'],
  ['ASTM G154', 'Fluorescent UV exposure', 'The standard practice for fluorescent UV lamp weathering of non-metallic materials.',
    'Cycles UV light and condensation to reproduce the damage caused by sunlight and dew on paints, plastics and coatings.'],
  ['ASTM G155', 'Xenon arc exposure of non-metallic materials', 'The ASTM practice for weathering materials under filtered xenon arc light.',
    'A filtered xenon arc lamp reproduces the full spectrum of sunlight. Irradiance, black panel temperature, chamber air temperature, humidity and water spray are set and repeated in light and dark cycles. Material standards such as ASTM D6695 (paints) call up a G155 cycle.'],
  ['ASTM D4329', 'Fluorescent UV exposure of plastics', 'Fluorescent UV weathering, specifically for plastics.',
    'Applies the G154 practice to plastics, with set lamp types, temperatures and cycles.']
]

// The key test conditions of each standard, as the standard sets them (typical severities; the customer's test plan or the
// product specification picks the exact one). Checked against the published standards; an engineer should confirm before quoting.
const conditions: Record<string, [string, string][]> = {
  'IEC 60068': [['Cold (2-1, test A)', 'Held at a set low temperature, e.g. −40 °C or −55 °C, for 2 to 96 hours'], ['Dry heat (2-2, test B)', 'Held at a set high temperature, e.g. +70 °C to +125 °C, for 2 to 96 hours'], ['Change of temperature (2-14)', 'Test Na: rapid transfer between two extremes; test Nb: a set rate, e.g. 1, 3 or 5 K/min'], ['Damp heat, cyclic (2-30, Db)', '24-hour cycles between +25 °C and +40 °C or +55 °C at 93 to 95 % RH'], ['Damp heat, steady (2-78, Cab)', '+40 °C at 93 % RH, typically for 4 to 56 days'], ['Salt mist (2-11, Ka)', '5 % NaCl fog at +35 °C']],
  'MIL-STD-810': [['Method 501 / 502', 'High and low temperature, storage and operation, set by the climatic region (e.g. hot-dry up to +71 °C storage, cold down to −51 °C)'], ['Method 503', 'Temperature shock: transfer between extremes within one minute'], ['Method 507', 'Humidity: aggravated cycles between +30 °C and +60 °C at 95 % RH, at least ten 24-hour cycles'], ['Method 509', 'Salt fog: 5 % NaCl at +35 °C, 24 hours wet and 24 hours dry, at least two cycles'], ['Method 500', 'Low pressure (altitude): storage and operation at the pressure of the expected altitude, plus rapid decompression']],
  'MIL-STD-883': [['Method 1010, condition B', '−55 °C to +125 °C'], ['Method 1010, condition C', '−65 °C to +150 °C'], ['Dwell', 'At least 10 minutes at each extreme, after the load reaches temperature'], ['Transfer', 'Within one minute between zones'], ['Cycles', 'At least 10, more for qualification']],
  'JESD22-A104': [['Condition G', '−40 °C to +125 °C'], ['Condition B', '−55 °C to +125 °C'], ['Condition C', '−65 °C to +150 °C'], ['Soak mode', 'Set dwell at each extreme (e.g. 1, 5, 10 or 15 minutes)'], ['Rate', 'Typically one to three cycles an hour; hundreds to thousands of cycles']],
  'MIL-STD-202': [['Method 107', 'Thermal shock between set extremes, e.g. −65 °C and +125 °C'], ['Method 103', 'Steady-state humidity: +40 °C at 90 to 95 % RH'], ['Method 106', 'Moisture resistance: ten cycles between +25 °C and +65 °C at 90 to 98 % RH'], ['Method 108', 'Life at elevated ambient temperature']],
  'MIL-STD-331': [['Climatic tests', 'Temperature and humidity cycling, thermal shock and extreme-temperature storage of fuzes and safe-and-arm devices'], ['Why a chamber', 'Small, high-value parts need tight temperature control and repeatable cycles']],
  'JESD22-A119': [['Temperature', 'A set low temperature, typically −40 °C'], ['Duration', 'Typically 1000 hours, unpowered'], ['Then', 'The devices are returned to room temperature and tested electrically']],
  'JESD22-A105': [['What', 'Temperature cycling with the device switched on and off during the cycle'], ['Range', 'Set by the device class, e.g. −40 °C to +125 °C'], ['Why', 'Self-heating while powered adds the stresses a device sees in use']],
  'EN 300019': [['Class 4.1 (outdoor)', '−33 °C to +40 °C'], ['Class 4.1E (extended)', '−45 °C to +45 °C'], ['Humidity', 'Up to 100 % RH, with condensation'], ['Also', 'Solar radiation, rain, salt mist and mechanical tests for the same class']],
  'JSS 55555': [['Climatic tests', 'Dry heat, cold, damp heat, thermal shock, low pressure (altitude), salt mist and mould growth'], ['Severities', 'Set by the equipment category and where it will be stored, carried and used'], ['Used by', 'Indian Army, Navy and Air Force procurement and their suppliers']],
  'RTCA DO-160': [['Section 4', 'Temperature and altitude: ground survival, operating low and high temperature, altitude and decompression by equipment category'], ['Section 5', 'Temperature variation at 2, 5 or 10 °C per minute (categories C, B, A)'], ['Section 6', 'Humidity: 48 hours (A), 240 hours (B) or 144 hours (C) of cycles up to +50 °C or +65 °C at 95 % RH'], ['Section 14', 'Salt fog']],
  'UN 38.3': [['T.1 altitude', '11.6 kPa or less for at least 6 hours at 20 °C ±5 °C'], ['T.2 thermal', '+72 °C and −40 °C, 6 hours at each (12 hours for large cells and batteries), 10 cycles'], ['T.2 transfer', 'Within 30 minutes between extremes'], ['Pass', 'No leakage, venting, disassembly, rupture or fire, and less than 10 % voltage loss (T.1 to T.5)']],
  'IEC 62133': [['Thermal abuse (cells)', 'Heated at 5 °C per minute to +130 °C and held for 10 minutes'], ['Moulded case stress', '+70 °C for 7 hours'], ['Also', 'External short circuit, crush, overcharge and forced discharge'], ['Part 2', 'Lithium systems; part 1 covers nickel systems']],
  'IEC 62660': [['Part 1', 'Performance: capacity, power, energy efficiency and life at controlled temperatures'], ['Part 2', 'Reliability and abuse: thermal stability, temperature cycling, mechanical shock, crush, overcharge and forced discharge'], ['Part 3', 'Safety requirements for the cells']],
  'AIS-156': [['Based on', 'UNECE Regulation 136 for L-category electric vehicles'], ['Tests', 'Thermal shock and cycling, vibration, mechanical shock, fire resistance, overcharge, over-discharge and short circuit'], ['Water', 'Amendment 3 adds IPX7 immersion of the battery pack'], ['Applies to', 'Electric two- and three-wheelers sold in India']],
  'ISO 16750': [['Part 3', 'Mechanical loads: vibration profiles by mounting location, mechanical shock, free fall'], ['Part 4', 'Climatic loads: operating temperature, temperature cycling and shock, damp heat, salt spray, dust and water'], ['Operating classes', 'e.g. −40 °C to +85 °C, +105 °C or +125 °C, set by where the part is mounted']],
  'IEC 60529': [['IP5X / IP6X', 'Talcum powder in a dust chamber for up to 8 hours; IP6X with underpressure inside the enclosure'], ['IPX1 / IPX2', 'Dripping water, 1 mm and 3 mm per minute (IPX2 tilted 15°)'], ['IPX3 / IPX4', 'Spraying and splashing from an oscillating tube or spray nozzle, ±60° and ±180°'], ['IPX5 / IPX6', 'Jets: 6.3 mm nozzle at 12.5 L/min, and 12.5 mm nozzle at 100 L/min, from 2.5 to 3 m'], ['IPX7 / IPX8', 'Immersion: 1 m for 30 minutes, and beyond as agreed']],
  'ISO 20653': [['IPX9K', 'Water at +80 °C, 14 to 16 L/min, 8 to 10 MPa, from 100 to 150 mm, 30 seconds at each of 0°, 30°, 60° and 90°'], ['IPX4K / IPX6K', 'Higher-pressure versions of the splash and jet tests'], ['IP5KX / IP6KX', 'Dust tests for vehicle parts']],
  'DIN 40050': [['Part 9', 'The first IPX9K test: hot water at high pressure from close range, as in a vehicle wash'], ['Now', 'Replaced by ISO 20653, which keeps the same IPX9K test']],
  'ASTM B117': [['Solution', '5 % ±1 % sodium chloride (NaCl) in pure water'], ['pH', '6.5 to 7.2'], ['Temperature', '+35 °C (+1.1 / −1.7 °C) in the exposure zone'], ['Fog collection', '1.0 to 2.0 mL per hour on each 80 cm²'], ['Samples', 'Supported 15° to 30° from vertical; run for a set number of hours or until corrosion appears']],
  'ASTM G85': [['A1', 'Acetic acid salt spray, pH 3.1 to 3.3, +35 °C'], ['A2', 'Cyclic acidified salt fog at +49 °C'], ['A3 (SWAAT)', 'Synthetic sea water acidified with acetic acid, pH 2.8 to 3.0, +49 °C: 30 minutes spray, 90 minutes soak'], ['A4', 'Salt spray with sulphur dioxide'], ['A5 (Prohesion)', '0.05 % NaCl and 0.35 % ammonium sulphate: 1 hour fog at +24 °C, 1 hour dry at +35 °C']],
  'ISO 9227': [['NSS', 'Neutral salt spray: 50 g/L NaCl, pH 6.5 to 7.2, +35 °C ±2 °C'], ['AASS', 'Acetic acid salt spray: pH 3.1 to 3.3, +35 °C'], ['CASS', 'Copper-accelerated: copper chloride added, pH 3.1 to 3.3, +50 °C ±2 °C'], ['Fog collection', '1.5 mL ±0.5 mL per hour on each 80 cm²']],
  'IEC 61215': [['MQT 11, thermal cycling', '−40 °C to +85 °C, 200 cycles (TC200), with current flowing above +25 °C'], ['MQT 12, humidity freeze', '+85 °C at 85 % RH for 20 hours, then down to −40 °C, 10 cycles (HF10)'], ['MQT 13, damp heat', '+85 °C at 85 % RH for 1000 hours (DH1000)']],
  'IEC 61730': [['Part 1', 'Construction requirements for safe PV modules'], ['Part 2', 'Safety tests, run after the IEC 61215 thermal cycling, humidity freeze and damp heat sequences'], ['Checks', 'Insulation, wet leakage current, hot spots and fire']],
  'ISTA 1A': [['Weight', 'Packaged products up to 68 kg'], ['Vibration', 'Fixed displacement (25 mm) for 14,200 impacts, or random vibration'], ['Drops', '10 drops; height by weight, from 76 cm (under 9.5 kg) down to 20 cm (45 to 68 kg)']],
  'ASTM D5276': [['What', 'Free-fall drops of a loaded container'], ['Set by', 'Drop height, the face, edge or corner that hits first, and the number of drops'], ['Result', 'Damage to the container and the product inside']],
  'DIN 75220': [['Light', 'Simulated sunlight from metal-halide lamps, around 1000 W/m²'], ['Profiles', 'Dry and humid climate cycles, for parts inside and outside the vehicle'], ['Checks', 'Fading, cracking, gloss loss and deformation of plastics, trims and coatings']],
  'ISO 4892': [['Part 2', 'Xenon arc lamps'], ['Part 3', 'Fluorescent UV lamps (UVA-340 or UVB-313) with condensation cycles'], ['Part 4', 'Open-flame carbon arc'], ['Part 1', 'General guidance for all three']],
  'ASTM G154': [['Cycle 1 (most used)', 'UVA-340 lamps at 0.89 W/m²/nm at 340 nm'], ['Light', '8 hours of UV at +60 °C black panel'], ['Dark', '4 hours of condensation at +50 °C black panel'], ['Used for', 'Paints, plastics, coatings and sealants']],
  'ASTM G155': [['Cycle 1', 'Daylight filters, 0.35 W/m²/nm at 340 nm'], ['Light and spray', '102 minutes of light, then 18 minutes of light with water spray'], ['Temperature', '+63 °C black panel'], ['Used for', 'Non-metallic materials: plastics, textiles, coatings']],
  'ASTM D4329': [['Cycle A', 'UVA-340 lamps at 0.89 W/m²/nm at 340 nm'], ['Light', '8 hours of UV at +60 °C'], ['Dark', '4 hours of condensation at +50 °C'], ['Used for', 'Plastics, following the ASTM G154 practice']],
}

const slugOf = (f: string) => f.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const standards: Standard[] = S.map(([family, title, what, body]) => ({ family, slug: slugOf(family), title, what, body, conditions: conditions[family] ?? [] }))
export const standardBySlug = (s: string) => standards.find((x) => x.slug === s)
/** The page for this standard, or undefined when the site has no page for its family (then it is shown, not linked). */
export const standardUrl = (entry: string) => { const s = slugOf(stdFamily(entry)); return standardBySlug(s) ? `/standards/${s}` : undefined }
/** The chambers that run this standard, and the parts of it each one names. */
export const chambersFor = (family: string): { p: Product; parts: string[] }[] =>
  products.flatMap((p) => { const parts = (p.standards ?? []).filter((s) => stdFamily(s) === family); return parts.length ? [{ p, parts }] : [] })

// every family used in products.ts has a page (checked at build in dev)
if (import.meta.env?.DEV) for (const p of products) for (const s of p.standards ?? []) console.assert(standards.some((x) => x.family === stdFamily(s)), `No standards page for ${stdFamily(s)}`)
