/**
 * Every product series Envisys makes, in one place. The products page, each product page and the search all read this file.
 *
 * Sources: Website Development - Product lists.pdf (series and model codes), envisystech.com (descriptions, specs, brochures).
 * Where neither source gives a figure, the spec is left out rather than guessed; add it to `specs` when you have it.
 * Images live in /public/p/<slug>/ (hero.webp, g1.webp…, lines.webp = the X-ray line drawing).
 */

export type Group = 'Climatic & thermal' | 'Shock, altitude & vacuum' | 'Vibration & mechanical' | 'Ingress, corrosion & light' | 'Energy & mobility'

export interface Product {
  slug: string
  name: string
  code: string               // the model prefix on the machine, e.g. ET
  tier: 'main' | 'catalog'
  group: Group
  tagline: string
  intro: string
  features: string[]
  specs: [string, string][]
  models: { label: string; items: string[] }[]
  keywords: string[]         // extra words people type that are not in the name
  gallery: number            // how many g1..gN images exist
  photo?: boolean            // the hero is a photograph, not a cut-out
  v?: number                 // bump when a hero image is replaced: a new address, so browsers holding the old one fetch it again
  hud?: [string, string, string][]    // main products only: the readouts on the showcase, [label, value, unit], all taken from `specs` or `models`
  brochure?: string
  hotspots?: [number, number, string, string][] // points on the hero photo: [x %, y %, title, text] (chambers with a 3D model first)
  standards?: string[]       // test standards it runs (set in `extras` below)
  uses?: string[]            // what it is used for
  faq?: [string, string][]   // questions answered from the series' own data sheet (shown first)
  options?: string[]         // options and accessories, by name
}

// the company catalogue, opened at the range's own page; the old site's per-range PDFs are gone and redirect to it (vercel.json)
const B = '/brochures/envisys-brochure.pdf#page='

export const products: Product[] = [
  {
    hud: [['Temperature', '−70 – 180', '°C'], ['Humidity', '10 – 98', '% RH'], ['Volume', '150 – 3000', 'L'], ['Ramp', '3 – 20', '°C/min']],
    slug: 'et', name: 'ET Chamber', code: 'ET', tier: 'main', group: 'Climatic & thermal', gallery: 6,
    tagline: 'Climate, held exactly.',
    intro: 'ET-Series environmental test chambers simulate a wide range of temperature and relative humidity for components and assemblies of many sizes, with the features other makers sell as add-ons already included.',
    features: [
      'LED-lit work space with a multi-pane vacuumised glass window and de-fog heaters',
      'Stainless steel interior and powder-coated CRCS panels, with SS shelving on height-adjustable tray channels',
      'Double silicone rubber seal, die-cast aluminium locks and hinges',
      'Through-wall access ports on either side for cable run-through',
      'Door-handle HMI for front-access operation',
      'Controller with RS-232, RS-485, USB and Ethernet, 99 programs, graphical programming and a built-in web server for remote monitoring'
    ],
    specs: [['Standard volumes', '150, 300, 600, 950, 1400 and 3000 L'], ['Temperature', '−40 / −70 °C to 180 °C, control ±1 to ±1.2 °C'], ['Relative humidity', '10% to 98%, ±3%'], ['Ramp rate', '3 °C/min standard; up to 10 (ET150), 15 (ET300) or 20 °C/min (ET950 and up)']],
    models: [{ label: 'Models', items: ['ET150', 'ET300', 'ET600', 'ET950', 'ET1400', 'ET3000'] }, { label: 'Variants', items: ['40T / 70T (temperature)', '40H / 70H (temperature and humidity)'] }],
    keywords: ['climatic', 'temperature', 'humidity', 'rh', 'thermal cycling', 'cold', 'hot', 'reach-in', 'et series', 'environmental'],
    brochure: B + '12',
    hotspots: [
      [50, 32, 'Viewing window', 'Multi-pane vacuum glass with de-fog heaters and an LED-lit work space, so the test can be watched without opening the door. 360 × 460 mm on the ET150.'],
      [50, 50.5, 'Touch controller', '99 programs, graphical programming and a built-in web server for remote monitoring. RS-232, RS-485, USB and Ethernet.'],
      [92, 35, 'Door and seals', 'Double silicone rubber seal with die-cast aluminium locks and hinges, built for years of daily opening.'],
      [5, 43, 'Access ports', 'Through-wall ports on either side for cables to the product under test. One 115 mm and one 65 mm port as standard, more on request.'],
      [50, 74, 'Machine bay', 'Refrigeration, heating and air circulation sit in the base, serviceable from the front.'],
      [12, 95, 'Castors', 'Heavy-duty castors to move the chamber into place, with locks to hold it there.']
    ]
  },
  {
    hud: [['Hot zone', '210', '°C'], ['Cold zone', '−75', '°C'], ['Transfer', '< 10', 's'], ['Fluctuation', '± 1', '°C']],
    slug: 'ets', name: 'ETS Thermal Shock', code: 'ETS', tier: 'main', group: 'Shock, altitude & vacuum', gallery: 4,
    tagline: 'Hot to cold in seconds.',
    intro: 'ETS-Series thermal shock chambers move the test specimen between a hot zone and a cold zone in under 10 seconds, with a compressed-air free electro-pneumatic basket, vertical or horizontal, to find the point where materials and joints fail.',
    features: [
      'Basket from −65 °C to +200 °C; zones pre-cool to −75 °C and pre-heat to +210 °C',
      'Compressed-air free electro-pneumatic basket: vertical (ETS100–300) or horizontal (ETS600, ETS900)',
      'Under 10 s transfer, under 5 min recovery, ±1 °C fluctuation',
      'Single-line silicone basket seal, so no air leaks between the zones',
      'Auto-defrost on the cold zone for long-duration runs',
      '10.1″ multi-touch controller, PDF reports, Ethernet and VNC remote control'
    ],
    specs: [['Basket temperature', '−65 °C to +200 °C, ±1 °C'], ['Zone limits', '−75 °C cold, +210 °C hot'], ['Basket transfer', 'Under 10 s'], ['Recovery', 'Under 5 min'], ['Volume', '100 to 900 L']],
    models: [{ label: 'Vertical basket', items: ['ETS100', 'ETS150', 'ETS300'] }, { label: 'Horizontal basket', items: ['ETS600', 'ETS900'] }],
    keywords: ['thermal shock', 'shock', 'ess', 'stress screening', 'basket', 'two zone', 'cycling', 'rapid'],
    brochure: B + '16'
  },
  {
    hud: [['Temperature', '−70 – 180', '°C'], ['Pressure', '10', 'mbar'], ['Humidity', '10 – 98', '% RH'], ['Volume', '600 – 1400', 'L']],
    slug: 'eta', name: 'ETA Altitude', code: 'EA', tier: 'main', group: 'Shock, altitude & vacuum', gallery: 4,
    tagline: 'Altitude meets temperature.',
    intro: 'Altitude chambers adjust temperature while exposing the product to low pressure, to simulate the conditions aircraft and their components meet. They suit avionics and any product that may be shipped by air.',
    features: ['Combined altitude, temperature and humidity (CATH) testing', 'Door locking mechanism, humidity butterfly valve, feed-through connectors', 'Factory tested before dispatch', 'Custom builds for specific altitude and temperature profiles'],
    specs: [['Available range', '600, 950 and 1400 L'], ['Temperature', '−35 / −70 °C to 180 °C'], ['Relative humidity', '10% to 98% (H models)'], ['Altitude', 'down to 10 mbar, between −60 and +40 °C'], ['Ramp rate', '5, 10 or 15 K/min']],
    models: [{ label: 'Models', items: ['EA600', 'EA950', 'EA1400'] }, { label: 'Variants', items: ['35T / 70T (temperature)', '35H / 70H (temperature and humidity)'] }],
    keywords: ['altitude', 'pressure', 'vacuum', 'low pressure', 'aerospace', 'avionics', 'cath', 'aircraft', 'height'],
    brochure: B + '26',
    hotspots: [
      [49, 19.5, 'Live readout', 'Temperature and pressure shown on the door, readable from across the lab.'],
      [49, 28.5, 'Viewing window', 'A pressure-rated window into the lit test space.'],
      [49, 49, 'Touch controller', 'Runs combined altitude, temperature and humidity (CATH) profiles from one screen.'],
      [94, 21, 'Door locking', 'A locking mechanism that holds the door sealed while the chamber is pumped down to 10 mbar.'],
      [49, 78, 'Vacuum and refrigeration', 'The pump-down and cooling plant, with the humidity butterfly valve and feed-through connectors for the product under test.'],
      [50, 95, 'Factory tested', 'Every chamber is run and checked in Bengaluru before dispatch.']
    ]
  },
  {
    hud: [['Models', '14', ''], ['Bench', '2', 'models'], ['Floor', '12', 'models'], ['Sizes', '30 – 100', 'EM']],
    slug: 'mini', name: 'Mini Environmental', code: 'EM', tier: 'main', group: 'Climatic & thermal', gallery: 6,
    tagline: 'Full climate, on a bench.',
    intro: 'EM-Series mini chambers are made for table or floor use with a small footprint, for component-level testing in laboratories short on space.',
    features: ['Mono-block construction with a user-access control desk', 'Full-front opening door with view window and LED lighting', 'Colour touch programmer or single / dual-loop controllers', 'Single or two-stage refrigeration with eco-friendly refrigerants', 'Optional stand for bench models'],
    specs: [['Formats', 'bench / desk and floor models, 30 to 100 L'], ['Temperature', '−30 / −60 °C to 150 °C (bench: −30 to 100 °C), control ±0.5 to ±1 °C'], ['Relative humidity', '35% to 95%, ±3% (H floor models)'], ['Controller', '7-inch colour multitouch, 99 programs, Ethernet and Modbus']],
    models: [{ label: 'Bench / desk', items: ['EM30-30T-D', 'EM64-30T-D'] }, { label: 'Floor', items: ['EM64-30T', 'EM64-30H', 'EM64-60T', 'EM64-60H', 'EM80-30T', 'EM80-30H', 'EM80-60T', 'EM80-60H', 'EM100-30T', 'EM100-30H', 'EM100-60T', 'EM100-60H'] }],
    keywords: ['mini', 'bench', 'benchtop', 'tabletop', 'desk', 'small', 'compact', 'component', 'em series'],
    brochure: B + '10'
  },
  {
    hud: [['Temperature', '−65 – 180', '°C'], ['Humidity', '20 – 95', '% RH'], ['Volume', '8 – 36', 'm³'], ['Models', '9', '']],
    slug: 'walk-in', name: 'Walk-in Environmental', code: 'EWS', tier: 'main', group: 'Climatic & thermal', gallery: 2,
    tagline: 'Climates you walk into.',
    intro: 'Walk-in environmental chambers for vehicles, large assemblies and full racks of product: the EWS single-block rooms from 8 to 27 m³, factory built, and the EWM pre-fabricated panel rooms, assembled on site to the size you need. −35 or −65 °C up to 180 °C, with humidity from 20 to 95 % RH on the H models.',
    features: ['Water- or air-cooled refrigeration with hermetic or semi-hermetic compressors', 'Integrated or remote refrigeration compartments and control panel', 'Colour touch programmer with RS-232, RS-485, USB and Ethernet', 'Height-adjustable specimen racks and cable ports', 'Built-in web server for remote monitoring', 'Optional remote control console'],
    specs: [['Volume', '8 to 27 m³ (EWS); larger as EWM panel rooms'], ['Temperature', '−35 / −65 °C to 180 °C'], ['Humidity', '20 to 95 % RH'], ['Heating', '3 K/min']],
    models: [{ label: 'EWS single block', items: ['EWS8K', 'EWS10K', 'EWS12K', 'EWS14K', 'EWS16K', 'EWS18K', 'EWS22K', 'EWS27K'] }, { label: 'EWM panel rooms', items: ['EWM36K'] }, { label: 'Variants', items: ['35T / 65T (temperature)', '35H / 65H (temperature and humidity)'] }],
    keywords: ['walk in', 'walkin', 'walk-in', 'room', 'large', 'vehicle', 'big', 'ews', 'ewm', 'drive in', 'panel', 'custom'],
    brochure: B + '14'
  },

  // ── catalogue ──
  {
    slug: 'battery', name: 'Battery Testing Chambers', code: 'ETB', tier: 'catalog', group: 'Energy & mobility', gallery: 4,
    tagline: 'Cells and packs, tested safely.',
    intro: 'Battery testing chambers come in many sizes and configurations for different battery types, with safety systems built in for the risks of lithium-ion testing.',
    features: ['CO₂ fire suppression system', 'CO, O₂ and LEL gas detection', 'Automatic air exchange system', 'Electromagnetic door lock and fire extinguisher interface', 'Mechanical pressure relief port and reversible relief flap'],
    specs: [['Available range', '150 to 1400 L'], ['Temperature', '−40 / −70 °C to 180 °C'], ['Relative humidity', '10% to 98% (H models)'], ['Hazard level', 'Up to EUCAR 7']],
    models: [{ label: 'Models', items: ['ETB150', 'ETB300', 'ETB600', 'ETB950', 'ETB1400'] }],
    keywords: ['battery', 'lithium', 'li-ion', 'cell', 'pack', 'ev', 'electric vehicle', 'fire', 'safety'],
    brochure: B + '28'
  },
  {
    slug: 'vibration-chambers', name: 'Vibration Interface', code: 'ETV', tier: 'catalog', group: 'Vibration & mechanical', gallery: 2,
    tagline: 'Climate around a shaker.',
    intro: 'A vibration assembly with an environmental chamber, designed and built to the customer’s requirement and the international standard it must meet: chamber, shaker interface, and an HMI / PLC control system.',
    features: ['Environmental chamber with a vibration shaker interface', 'High-density, low-conduction mineral wool insulation to avoid thermal loss', 'Chamber moves vertically on hydraulic cylinders, or horizontally on rails', 'HMI / PC PLC based control'],
    specs: [['Available range', '600, 950, 1400 and 3000 L'], ['Temperature', '−40 / −70 °C to 180 °C'], ['Relative humidity', '10% to 98% (H models)'], ['Shakers', '3K to 20K']],
    models: [{ label: 'Models', items: ['ETV600', 'ETV950', 'ETV1400', 'ETV3000'] }, { label: 'Variants', items: ['40T / 70T (temperature)', '40H / 70H (temperature and humidity)'] }],
    keywords: ['vibration', 'shaker', 'cvc', 'combined', 'climatic vibration', 'halt', 'hass', 'interface'],
    brochure: B + '18'
  },
  {
    slug: 'rain', name: 'Rain Chambers', code: 'ER', tier: 'catalog', group: 'Ingress, corrosion & light', gallery: 5,
    tagline: 'Water, from drip to jet.',
    intro: 'ER-series rain chambers test how well a product keeps water out, for IP ratings from IPX1 drip to IPX9K: dripping, spraying, jets, immersion and 85 °C water at 100 bar. Stainless-steel chambers from 1000 to 3700 litres, rigs built into your own room, and immersion tanks to 30 m, to IEC 60529, ISO 20653, JIS D 0203 and JSS 55555.',
    features: ['Every IP water test from IPX1 to IPX9K, in one chamber or as separate rigs', 'Single-sheet SS 304 chambers, water-tight door with a wiped view window', 'Variable-speed turntable, height adjustable, up to 30 kg', 'IPX9K: 85 °C water at 100 bar from four angles', 'Immersion tanks to 30 m simulated depth, up to 250 kg', '7″ touch-screen programmer with remote monitoring'],
    specs: [['IP coverage', 'IPX1 to IPX9K'], ['Chambers', '1000 to 3700 L'], ['IPX9K', '85 °C, 100 bar'], ['Immersion', '0.5 to 30 m']],
    models: [{ label: 'Chambers', items: ['ERC1000-X1-X4', 'ERC3000-X1-X4', 'ERC3700-X1-X6', 'ERC1000-9K', 'ERC1000-JIS', 'ERC1000-JSS'] }, { label: 'Room-level rigs', items: ['ERR-X1-X2', 'ERR-X3-X4', 'ERR-X5-X6', 'ERR-9K'] }, { label: 'Immersion tanks', items: ['ER500-IPX7/8', 'ER1000-IPX7/8', 'ER1500-IPX7/8'] }],
    keywords: ['rain', 'water', 'ip rating', 'ipx', 'ingress', 'spray', 'drip', 'jet', 'waterproof', 'splash', 'ip67', 'ip69'],
    brochure: B + '22'
  },
  {
    // from the EVS leaflet and technical specification (company-data/VIB/specs)
    slug: 'vibration-shakers', name: 'Vibration Shakers', code: 'EVS', tier: 'catalog', group: 'Vibration & mechanical', gallery: 7,
    tagline: 'From 6 kN to 200 kN, sine, random and shock.',
    intro: 'EVS electrodynamic vibration shakers: a voice coil in a strong magnetic field drives the armature with precise, repeatable force, to find structural weaknesses and prove products against ISO and MIL-STD vibration and shock tests. Each system is a shaker matched with its own DSA power amplifier, from 6 kN air-cooled to 200 kN water-cooled.',
    features: [
      'Sine, random, shock, sine-on-random, random-on-random and resonance search, track and dwell',
      'Each shaker matched with its DSA Class D amplifier: over 90 % efficient, signal-to-noise over 70 dB',
      'Trunnion-mounted for vertical and horizontal testing; slip table, head expanders and combo base to order',
      'Magnesium-alloy armature, self-lubricating central guidance bearing',
      'Pneumatic auto-centring of the armature and air-bellow body isolation',
      'Air-cooled up to 60 kN; water-cooled from 90 kN with a dedicated distilled-water system',
      'Built for CE: EMC, Low Voltage and Machinery Directives'
    ],
    specs: [['Sine force', '6 – 200 kN'], ['Acceleration', 'Up to 100 g'], ['Frequency', 'DC – 3500 Hz'], ['Displacement', '38 – 63 mm'], ['Internal load', 'Up to 2000 kg'], ['Cooling', 'Air to 60 kN, water from 90 kN']],
    models: [{ label: 'Low force', items: ['EVS-006-180', 'EVS-010-240', 'EVS-015-240'] }, { label: 'Medium force', items: ['EVS-020-300', 'EVS-025-300', 'EVS-030-360', 'EVS-035-360', 'EVS-040-450', 'EVS-050-450', 'EVS-060-450'] }, { label: 'High force', items: ['EVS-090-450-W', 'EVS-120-480-W', 'EVS-160-590-W', 'EVS-200-590-W'] }],
    keywords: ['vibration', 'shaker', 'electrodynamic', 'force', 'sine', 'random', 'evs'],
    brochure: B + '39'
  },
  {
    slug: 'dust', name: 'Dust Chambers', code: 'EDC', tier: 'catalog', group: 'Ingress, corrosion & light', gallery: 3,
    tagline: 'Sand and dust, on a schedule.',
    intro: 'Dust test chambers reproduce the electrical and mechanical effects of sand or dust getting into equipment, to find out whether it is suited to its environment and to determine its ingress protection.',
    features: ['Blower speed regulation for metered, uniform dust floating in the test space', 'Cycling dust test, programmable', 'Touch control or multi-function programmable timer', 'Built to the standard the user specifies'],
    specs: [['Volumes', '1000, 1500 and 3375 L'], ['Standard', 'IEC 60529, IP5X and IP6X'], ['Vacuum', '40 to 60 volumes an hour']],
    models: [{ label: 'Models', items: ['EDC 1000', 'EDC 1500', 'EDC 3375'] }],
    keywords: ['dust', 'sand', 'ip5x', 'ip6x', 'ingress', 'blowing sand', 'particle'],
    brochure: B + '24'
  },
  {
    slug: 'salt-spray', name: 'Salt Spray Chambers', code: 'ECS', tier: 'catalog', group: 'Ingress, corrosion & light', gallery: 6,
    tagline: 'Corrosion, accelerated.',
    intro: 'Salt spray (salt fog) chambers test how well metals, platings and coatings resist corrosion. The basic EBS runs salt fog to ASTM B117; the cyclic ECS adds wet, controlled-humidity, dry and dwell phases for cyclic corrosion tests. From the 100 L bench-top EMS to 1400 L.',
    features: ['Salt fog with an acrylic saturator tower and a centre- or side-mounted fine-fog atomiser', 'ECS: wet cycle, controlled humidity 25–70 °C at 30–95 % RH, dry cycle to 70 °C and dwell, in one program', 'Fall-out adjustable from 0.5 to 3 ml/h, checked with collectors before delivery', 'FRP body and test space; pneumatic canopy lid with an air-purge interlock', 'FRP hanging rods and slotted angle racks set at 15°', 'Touch-screen programmer; separate salt solution reservoir on castors'],
    specs: [['Chamber', 'Ambient to 50 °C'], ['Saturator', 'Up to 65 °C'], ['Fall-out', '0.5 to 3 ml/h'], ['Volume', '100 to 1400 L']],
    models: [{ label: 'Mini', items: ['EMS-100'] }, { label: 'EBS basic / ECS cyclic', items: ['EBS/ECS 300', 'EBS/ECS 600', 'EBS/ECS 900', 'EBS/ECS 1400'] }],
    keywords: ['salt', 'spray', 'fog', 'corrosion', 'rust', 'astm b117', 'cyclic', 'coating', 'ems', 'ebs', 'ecs'],
    brochure: B + '20'
  },
  {
    slug: 'sub-zero', name: 'Sub-Zero & Razor Blade Treatment', code: 'ESC', tier: 'catalog', group: 'Climatic & thermal', gallery: 4,
    tagline: 'Deep cold, for blades.',
    intro: 'Sub-zero chambers use a cascade water-cooled refrigeration system with a high-efficiency plate heat exchanger. They are used for the sub-zero treatment of razor blades and for heat-treatment applications on automotive components.',
    features: ['Cascade refrigeration with a water-cooled condenser, down to −80 °C', 'Optional LN2 cooling to −175 °C', 'High-efficiency PUF insulation for low thermal loss', 'Programmable Eurotherm controller', 'Strip-cooled versions for the sub-zero treatment of razor blades'],
    specs: [['Temperature', '−35 to −80 °C (LN2 option: −175 °C)'], ['Volume', '150 to 2500 L'], ['Cooling capacity', '25 to 300 kg/h']],
    models: [{ label: 'Models', items: ['ESC150-80-T', 'ESC300-80-T', 'ESC600-80-T', 'ESC950-80-T', 'ESC1800-80-F', 'ESC2500-80-F'] }],
    keywords: ['sub zero', 'subzero', 'cryo', 'cryogenic', 'razor', 'razer', 'blade', 'treatment', 'freezing', 'cold', 'heat treatment', 'strip cooler'],
    brochure: B + '32'
  },
  {
    slug: 'solar-pv', name: 'PV Module & Solar Panel Testing', code: 'ET', tier: 'catalog', group: 'Energy & mobility', gallery: 1,
    tagline: 'Damp heat for PV modules.',
    intro: 'ET-Series environmental chambers sized for solar panels and PV modules, for the temperature and humidity tests the PV standards call for.',
    features: ['Humidity control during the temperature ramp, or none, as the test requires', 'Sized for variable panel dimensions'],
    specs: [['Standards', 'IEC 61215, IEC 61730, IEC 62108, UL 1703, ASTM E1171']],
    models: [{ label: 'Based on', items: ['ET series'] }],
    keywords: ['solar', 'pv', 'photovoltaic', 'panel', 'module', 'iec 61215', 'damp heat', 'humidity freeze']
  },
  {
    slug: 'chillers', name: 'Industrial Chillers', code: 'ETC', tier: 'catalog', group: 'Climatic & thermal', gallery: 2,
    tagline: 'Process cooling, from 2 TR to 60 TR.',
    intro: 'ETC industrial water chillers cool process water for machines, test chambers and plant, from 2 TR to 60 TR, each with its own DM water tank and air-cooled condensers.',
    features: [],
    specs: [['Capacity', '2 TR to 60 TR'], ['Water flow', '20 to 600 LPM'], ['DM water tank', '40 to 1200 L'], ['Ambient', '15 to 40 °C'], ['Supply', '415 V AC, 3 phase, 50/60 Hz']],
    models: [{ label: 'Models', items: ['ETC2', 'ETC3', 'ETC5', 'ETC7.5', 'ETC10', 'ETC15', 'ETC20', 'ETC25', 'ETC30', 'ETC40', 'ETC50', 'ETC60'] }],
    keywords: ['chiller', 'cooling', 'water cooled', 'process', 'industrial', 'etc'],
    brochure: B + '30'
  },
  {
    slug: 'ovens-dryers', name: 'Industrial Ovens & Dryers', code: 'EO', tier: 'catalog', group: 'Climatic & thermal', gallery: 4,
    tagline: 'Curing, ageing and drying, evenly heated.',
    intro: 'Industrial ovens and dryers for curing, heat processing, ageing and annealing, with uniform air circulation for a better temperature gradient in the working space.',
    features: ['High temperature accuracy for reliable test results', 'Uniform air circulation', 'Single set-point PID or programmable controller', 'Walk-in single and double door ovens'],
    specs: [['Oven volumes', '150 to 3000 L'], ['Oven temperature', '180 °C with a window, 250 °C without; 300 °C to order']],
    models: [{ label: 'Ovens, to 180 °C', items: ['EO150-180T', 'EO300-180T', 'EO600-180T', 'EO950-180T', 'EO1400-180T', 'EO3000-180T'] }, { label: 'Ovens, to 250 °C', items: ['EO150-250T', 'EO300-250T', 'EO600-250T', 'EO950-250T', 'EO1400-250T', 'EO3000-250T'] }, { label: 'Dryers', items: ['ETD12-150T', 'ETD24-150T', 'ETD48-150T', 'ETD96-150T', 'ETD192-150T'] }],
    keywords: ['oven', 'dryer', 'drying', 'curing', 'ageing', 'annealing', 'heating', 'walk-in oven', 'eo'],
    brochure: B + '34'
  },
  {
    slug: 'temperature-forcing', name: 'Chip Coolers & Temperature Forcing', code: 'ETFS', tier: 'catalog', group: 'Climatic & thermal', gallery: 6,
    tagline: 'Cold, straight onto the chip.',
    intro: 'ETFS temperature forcing systems press a copper heat-transfer head directly onto a chip or board, on a 2.5 m flexible line from a unit that fits under the table, to simulate working temperatures for CPU, GPU and semiconductor testing without a chamber. The V1 range runs −40 °C to +50 °C at 300, 700 or 1500 W; the V2 adds a heating head to +125 °C.',
    features: ['Compact mono-block unit that fits under the work table', 'Copper heat-transfer head on a 2.5 m flexible line, with two board pitches (63.25 and 70.5 mm) and interchangeable flanges', 'Dry-air or GN2 purge slots in the head against icing at the chip', 'Cascade refrigeration to take the chip’s heat load', 'Touchscreen with data logging; RS-485, Ethernet (FTP) and VNC remote monitoring', 'V2: heating head to +125 °C and a 2-phase cold plate up to 2800 W'],
    specs: [['Temperature, V1', '−40 to +50 °C'], ['Temperature, V2', '−40 to +125 °C'], ['Cooling power', '300 – 2800 W at 0 °C'], ['Transition time', '60 – 220 s'], ['Accuracy', '±2.5 to 3 °C']],
    models: [{ label: 'V1, −40 to +50 °C', items: ['ETFS300', 'ETFS700', 'ETFS1500'] }, { label: 'V2, to +125 °C', items: ['ETFS-40T-1500W-3P-V2'] }],
    keywords: ['chip', 'cooler', 'temperature forcing', 'etfs', 'probe', 'thermal head', 'semiconductor', 'ic', 'device', 'forcing']
  },
  {
    slug: 'utm', name: 'Chambers for UTMs', code: 'UTM', tier: 'catalog', group: 'Vibration & mechanical', gallery: 1, v: 2, // hero cut out from its white background
    tagline: 'Load, at temperature.',
    intro: 'ETU-series environmental chambers made to fit universal testing machines, so a specimen can be pulled, pressed or bent while it is frozen, heated, humid or in salt fog. Each one is sized to the machine and the specimen.',
    features: ['Built in custom sizes to fit the UTM frame and grips', 'Freeze and elevated temperatures, humidity, and salt fog in combined versions', 'Opens around the load string so the specimen is tested in place', 'Control features to suit the test: the chamber can run on its own or with the machine'],
    specs: [['Temperature', '±30 °C or ±65 °C to +80 °C'], ['Humidity', '20 to 95 % RH'], ['Size', 'Made to the UTM']],
    models: [{ label: 'Series', items: ['Made to the UTM'] }],
    keywords: ['utm', 'universal testing machine', 'tensile', 'load', 'material', 'instron', 'zwick']
  },
  {
    slug: 'drop-test', name: 'Drop Test Machine', code: 'DTM', tier: 'catalog', group: 'Vibration & mechanical', gallery: 1,
    tagline: 'Repeatable drops, up to 2000 mm.',
    intro: 'A semi-automatic drop testing machine for packages and products: face, edge and corner drops from up to 2 metres, within ±10 mm, with loads up to 80 kg. Built to the standard you test to, or to your own requirement.',
    features: ['Face, edge and corner drops', 'Motorised height setting by gear motor, with a digital display', 'Drop arms release the specimen for a clean free fall', 'Fence and photoelectric sensor for operator safety', 'Base plate in stainless steel, painted mild steel or wood'],
    specs: [['Drop height', 'Up to 2000 mm, ±10 mm'], ['Load', '0 to 80 kg'], ['Largest specimen', '900 × 500 × 900 mm']],
    models: [{ label: 'Series', items: ['Drop test machine'] }],
    keywords: ['drop', 'impact', 'shock', 'free fall', 'packaging', 'transport', 'mechanical']
  },
  {
    slug: 'e-motor', name: 'E-Motor Testing', code: 'ETE', tier: 'catalog', group: 'Energy & mobility', gallery: 3,
    tagline: 'Electric motors, 10 to 200 kW.',
    intro: 'Test systems for electric motors in the 10 kW to 200 kW class.',
    features: [],
    specs: [['Motor power', '10 kW to 200 kW']],
    models: [{ label: 'Series', items: ['ETE300'] }],
    keywords: ['motor', 'e-motor', 'electric motor', 'ev', 'traction', 'dyno', 'dynamometer', 'ete', 'kw'],
  },
  {
    slug: 'fogging', name: 'Fogging Test Chambers', code: 'EFG', tier: 'catalog', group: 'Ingress, corrosion & light', gallery: 0, v: 2, // hero cut out from its white background
    tagline: 'Headlamps, tested on both sides.',
    intro: 'Fogging test chambers recreate the conditions that make automotive headlamps fog up. In a car the two sides of a lamp live in different climates: the back faces the engine’s heat and the humid air, the lens faces the outside air, sunlight and rain. The chamber reproduces both at once, with heat, humidity, infrared radiation and rain simulation.',
    features: ['Separate conditions on the engine side and the lens side of the lamp', 'High temperature and high humidity', 'Infrared radiation to simulate sunlight on the lens', 'Rain simulation on the lens side', 'Built around the lamp and the test the OEM specifies'],
    specs: [['Specimen', 'Automotive headlamps and lamp assemblies'], ['Conditions', 'Heat, humidity, infrared radiation, rain']],
    models: [{ label: 'Series', items: ['Fogging system'] }],
    keywords: ['fogging', 'fog', 'mist', 'interior', 'automotive'],
    brochure: B + '38'
  },
  {
    slug: 'solar-radiation', name: 'Solar Radiation Chambers', code: 'ESR', tier: 'catalog', group: 'Ingress, corrosion & light', gallery: 2,
    tagline: 'Sunlight, simulated.',
    intro: 'Solar radiation (sun simulation) chambers reproduce temperature, humidity and global solar irradiation, so a product can be tested for what sunlight does to it: its performance, insulation, colour fading, material damage and life. Special lamps simulate the sun to national, international, OEM and automotive standards, indoors or outdoors.',
    features: ['Lamps chosen to the standard the test calls for', 'Temperature and humidity controlled together with the irradiation', 'Continuous sun simulation for accelerated tests', 'Standard, energy-saving and high-speed cooling versions', 'Large walk-in sizes built to order'],
    specs: [['Conditions', 'Temperature, humidity and solar irradiation'], ['Versions', 'Standard, energy-saving, high-speed cooling']],
    models: [{ label: 'Series', items: ['Solar radiation chamber'] }],
    keywords: ['solar', 'sun', 'radiation', 'sunlight', 'irradiance', 'lamp', 'uv', 'weathering'],
    brochure: B + '36'
  },
  {
    slug: 'thermomechanical', name: 'Thermomechanical Chamber', code: 'ETM', tier: 'catalog', group: 'Vibration & mechanical', gallery: 2,
    tagline: 'Heat, cold and mechanical load together.',
    intro: 'Thermomechanical test chambers combine a thermal chamber with a mechanical load frame, for tensile and cantilever tests on electrical insulators held at temperature, as their standards require. The chamber stands on its own, with its refrigeration and control panel built in, around the load structure.',
    features: ['Self-standing thermal chamber with built-in air-cooled refrigeration and control panel', 'Integrated mechanical structure with a hydraulic power pack and cylinder', 'Tensile and cantilever load tests on electrical insulators', 'Built to the insulator standard and the specimen size'],
    specs: [['Tests', 'Tensile and cantilever, at temperature'], ['Load', 'Hydraulic power pack and cylinder']],
    models: [{ label: 'Series', items: ['Thermomechanical chamber'] }],
    keywords: ['thermomechanical', 'thermo mechanical', 'load', 'fatigue', 'stress'],
    brochure: B + '37'
  },
  {
    slug: 'vacuum', name: 'Vacuum De-gassing Chambers', code: 'EVD', tier: 'catalog', group: 'Shock, altitude & vacuum', gallery: 1,
    tagline: 'Heated vacuum, 50 to 120 °C.',
    intro: 'Vacuum de-gassing chambers remove trapped gas under vacuum with controlled heat.',
    features: [],
    specs: [['Temperature', '50 °C to 120 °C']],
    models: [{ label: 'Series', items: ['Vacuum de-gassing chamber'] }],
    keywords: ['vacuum', 'degassing', 'de-gassing', 'degas', 'bubble', 'resin', 'casting']
  },
  {
    slug: 'uv', name: 'UV Weathering Chambers', code: 'EUV', tier: 'catalog', group: 'Ingress, corrosion & light', gallery: 2,
    tagline: 'Months outdoors, in days.',
    intro: 'Fluorescent UV weathering chambers alternate UV light with condensation and water spray, to reproduce what sunlight, dew and rain do to paints, plastics and coatings in days or weeks instead of months or years outdoors. Two versions: the panel tester, with 48 panels facing the lamps, and the cabinet chamber, with samples on a shelf.',
    features: ['UVA-340 or UVB-313 lamps, 8 × 40 W, rated for 6000 hours', 'Closed-loop irradiance control, 0.3 to 1.77 W/m², corrected automatically as the lamps age', 'Condensation at 100 % RH from a heated water tray, plus water spray for thermal shock and rain', 'Black panel temperature from room +10 °C to 80 °C, on a PT100 sensor', 'Siemens PLC with a 7″ touch screen; logs every minute, Excel export by USB, Ethernet', 'Alarms for low water, over-temperature, leakage and heater overload'],
    specs: [['Lamps', 'UVA-340 or UVB-313, 8 × 40 W'], ['Irradiance', '0.3 to 1.77 W/m²'], ['Black panel', 'Room +10 °C to 80 °C'], ['Exposure area', '5175 cm²']],
    models: [{ label: 'Models', items: ['Panel UV tester', 'Cabinet UV chamber'] }],
    keywords: ['uv', 'ultraviolet', 'weathering', 'ageing', 'aging', 'light', 'fade', 'uva', 'uvb', 'condensation', 'astm g154', 'iso 4892']
  },
  {
    slug: 'xenon', name: 'Xenon Arc Test Chamber', code: 'SX', tier: 'catalog', group: 'Ingress, corrosion & light', gallery: 0,
    tagline: 'Full-spectrum sunlight, around the clock.',
    intro: 'The xenon arc chamber reproduces the full spectrum of sunlight, from ultraviolet through visible to infrared, with heat, humidity and water spray, so paints, plastics, textiles and car parts show in days or weeks the fading and ageing of months or years outdoors.',
    features: ['6.5 kW water-cooled long-arc xenon lamp, borosilicate inner and quartz outer filters', 'Irradiance controlled at 340 nm, 420 nm, 300–400 nm or 300–800 nm, and topped up as the lamp ages', 'Rotating drum sample holder, 1 to 7 rpm, for even exposure of 63 to 65 panels', 'Black panel, black standard or chamber air temperature as the control target', 'Humidity 10 to 75 % in light, 50 to 95 % in dark or spray; front and back water spray', 'Siemens PLC with a 10″ touch screen: 9 programs of 10 segments plus 6 standard presets'],
    specs: [['Lamp', '6.5 kW xenon'], ['Exposure area', '6500 cm²'], ['Black panel', '50 to 100 °C in light'], ['Humidity', '10 to 95 % RH']],
    models: [{ label: 'Model', items: ['SX-6500-H'] }],
    keywords: ['xenon', 'xenon arc', 'arc lamp', 'sunlight', 'weathering', 'light fastness', 'colour fastness', 'fade', 'astm g155', 'iso 4892', 'iso 11341', 'sx']
  }
]

// What each series is used for, the test standards it runs, and its options. Standards are the ones this type of chamber is
// built to run; the company confirms the exact list (data-needed sheet, tab 6). Options only where the brochure or a sheet names them.
const extras: Record<string, Pick<Product, 'standards' | 'uses' | 'options' | 'faq'>> = {
  et: {
    uses: ['Automotive electronics: ECUs, sensors, lamps, connectors', 'Defence and aerospace parts, qualified to MIL and IEC climates', 'Consumer electronics and PCBs: cold start, heat soak, damp heat', 'Materials and plastics ageing'],
    standards: ['IEC 60068-2-1 (cold)', 'IEC 60068-2-2 (dry heat)', 'IEC 60068-2-14 (change of temperature)', 'IEC 60068-2-30 (damp heat, cyclic)', 'IEC 60068-2-78 (damp heat, steady)', 'IEC 60068-3-5 (chamber performance)', 'MIL-STD-810 Methods 501, 502, 507'],
    options: ['Faster ramps: 5, 10, 15 or 20 °C per minute', 'Humidity control (40H / 70H)', 'Down to −70 °C (70T / 70H)', 'Extra trays (6 to 12 slots, by model)', 'Extra access ports', 'Low-GWP refrigerants on request'],
    // answers from the ET data sheets (Revision 1); the questions are the company's own FAQ list
    faq: [
      ['Can I test powered products that give off heat?', 'Yes. Each model removes a rated amount of heat from the products inside (live load compensation): from 1,100 W on the ET150 to 2,800 W on the ET3000 at 0 °C at 3 °C per minute, and up to 2,600 W on the fast-ramp models. The technical data lists it model by model.'],
      ['How many trays come with it, and how much can they hold?', 'One SS 304 square-tube tray comes as standard, with 6 to 12 tray slots depending on the model; more trays are available. Each tray takes 20 kg (ET150) up to 80 to 100 kg on the larger models, spread evenly, and the floor takes 50 to 200 kg.'],
      ['Does the room need air conditioning?', 'The chamber works in a room at 15 to 35 °C and 10 to 90 % RH without condensation. It still runs above that, but the ramp rate is no longer guaranteed. The 3 °C per minute models are air-cooled and release their heat into the room, so plan for ventilation or air conditioning.'],
      ['Air-cooled or water-cooled?', 'The 3 °C per minute models are air-cooled. The 10, 15 and 20 °C per minute models, and the larger 5 °C per minute models, use a water-cooled condenser, which puts far less heat into the room.'],
      ['How loud is it?', '72 to 75 dB(A), measured 1 metre in front of the chamber.'],
      ['Does it need a separate earth?', 'Yes. Besides the protective earth it needs an instrumentation earth (IE). Supply is 415 V AC, 3 phase, 50/60 Hz.'],
      ['Can I monitor it remotely, or connect it to our software?', 'Yes. The 10-inch touch-screen controller has a built-in web server for remote monitoring, and RS-232, RS-485, USB and Ethernet for logging and integration.']
    ]
  },
  ets: {
    uses: ['Solder joints and PCB assemblies', 'Semiconductors and electronic modules', 'Automotive and EV components', 'Materials with different expansion rates bonded together'],
    standards: ['IEC 60068-2-14 Test Na (rapid change of temperature)', 'MIL-STD-810 Method 503', 'MIL-STD-883 Method 1010', 'JESD22-A104 (temperature cycling)']
  },
  eta: {
    uses: ['Avionics and aircraft-hold equipment', 'Drones and UAV electronics', 'Batteries shipped by air', 'Defence equipment for high-altitude use'],
    standards: ['MIL-STD-810 Method 500 (low pressure)', 'MIL-STD-810 Method 520 (combined environments)', 'RTCA DO-160 Section 4', 'IEC 60068-2-13 (low air pressure)', 'IEC 60068-2-39 (combined temperature and low pressure)'],
    options: ['Humidity control (H variants)', 'Down to −70 °C (70T models)', 'Faster ramps: 3 to 20 °C per minute', 'Power supply to suit the destination country']
  },
  // EM: standards as listed by the company in the EM-series brochures (low, high and changing temperature)
  mini: {
    uses: ['Electronic components, PCBs and sensors', 'Automotive and electrical parts at component level', 'Semiconductor and defence parts', 'Test and certification labs, R&D and quality checks beside the line'],
    standards: ['IEC 60068-2-1 (cold)', 'IEC 60068-2-2 (dry heat)', 'IEC 60068-2-14 (change of temperature)', 'ISO 16750-4 (climatic loads, road vehicles)', 'EN 300019-2-4 (telecom equipment, outdoor)', 'MIL-STD-810 (revision F)', 'MIL-STD-202 (revision F)', 'MIL-STD-883 (revision J)', 'MIL-STD-331 (revision C)', 'JESD22-A119 (low-temperature storage)', 'JESD22-A105 (power and temperature cycling)', 'JSS 55555', 'RTCA DO-160'],
    options: ['Humidity control (H floor models)', 'Down to −60 °C (60T / 60H)', 'Extra mesh or rod trays', 'Extra cable ports', 'Trolley or castors for the bench models', 'Power supply to suit the destination country'],
    faq: [
      ['Bench or floor model?', 'The bench (desk) models, EM30 and EM64, run −30 to 100 °C on a 230 V single-phase supply and sit on a table or an optional trolley. The floor models, EM64, EM80 and EM100, reach 150 °C, come with humidity and −60 °C versions, and run on 415 V three-phase.'],
      ['What comes with the chamber?', 'The operating and maintenance manual, a third-party NABL calibration certificate, a warranty certificate, drawings, the qualification test report, the unloading procedure and an installation guide.'],
      ['What is the warranty?', '12 months from installation, or 30 days from supply if it is not installed, whichever is earlier, provided it is installed as the site requirements state.'],
      ['How much can I put inside?', 'One SS 304 mesh tray comes as standard, with 3 or 4 tray slots. Each tray takes 1 to 2 kg spread evenly, and the floor 5 to 15 kg, by model. Powered products giving off up to 400 W (500 W on the 60 models) at 0 °C can run inside.'],
      ['Does the room need air conditioning?', 'The chamber works in a room at 15 to 35 °C and 10 to 90 % RH without condensation. Above that it still runs, but the ramp rate is not guaranteed. It gives off 6,000 to 12,000 Btu/hr, so allow for ventilation.'],
      ['What does the humidity version need?', 'A continuous demineralised or RO water supply at 0.5 to 2 kg/cm², using 8 to 12 litres a day, and a gravity drain.'],
      ['Can I monitor it remotely, or connect it to our software?', 'Yes. The controller has two Ethernet ports, RS-232, RS-485 and RS-422, Modbus TCP/IP and RTU, and USB for data.']
    ]
  },
  'walk-in': {
    uses: ['Whole vehicles, two-wheelers and large assemblies', 'Battery packs and racks', 'Solar inverters, telecom cabinets and panels', 'Many products tested at once'],
    standards: ['IEC 60068-2-1 (cold)', 'IEC 60068-2-2 (dry heat)', 'IEC 60068-2-30 (damp heat, cyclic)', 'IEC 60068-2-78 (damp heat, steady)', 'MIL-STD-810 Methods 501, 502, 507']
  },
  battery: {
    uses: ['EV cells, modules and packs', 'Energy-storage batteries', 'Consumer lithium-ion cells'],
    standards: ['UN 38.3 T.2 (thermal test)', 'IEC 62133-2', 'IEC 62660-2', 'AIS-156']
  },
  'vibration-chambers': {
    uses: ['Automotive parts under heat, cold and road vibration together', 'Defence and aerospace equipment', 'EV batteries and power electronics'],
    standards: ['IEC 60068-2-6 (sine vibration)', 'IEC 60068-2-64 (random vibration)', 'MIL-STD-810 Method 520 (combined environments)', 'ISO 16750-3']
  },
  rain: {
    uses: ['Automotive lamps, connectors and ECUs', 'Outdoor electronics and enclosures', 'Electrical fittings and luminaires'],
    standards: ['IEC 60529 (IPX1 to IPX8)', 'ISO 20653 (IPX9K)', 'DIN 40050-9', 'JIS D 0203 (automotive water resistance)', 'JSS 55555 (drive-in rain)'],
    options: ['IPX4K and IPX6K jets', 'Hand-held shower', 'Extra oscillating tubes with their own turntables', 'Motorised davit, metal basket and ladder for immersion tanks']
  },
  'vibration-shakers': {
    uses: ['Automotive electronics, ECUs and sensors (resonance dwell, fatigue)', 'Aerospace and defence qualification: avionics, satellite subsystems', 'PCB assemblies and connectors to MIL-STD-810', 'EV batteries and parts under transport vibration', 'Medical devices and consumer products: durability and transport simulation'],
    options: ['Horizontal slip table on a trunnion, with drive bar', 'Combo base for multi-axis testing on hydrostatic bearings', 'Square and circular head expanders, sized to the armature', 'L, T and cube fixtures', 'Air isolation mounts between base and ground', 'PC-based amplifier remote', 'Integration with an environmental chamber (vibration chamber)', 'Vibration controller and accelerometers'],
    standards: ['IEC 60068-2-6 (sine vibration)', 'IEC 60068-2-27 (shock)', 'IEC 60068-2-64 (random vibration)', 'MIL-STD-810 Method 514', 'ISO 16750-3']
  },
  dust: {
    uses: ['Automotive lamps and enclosures', 'Outdoor electronics and enclosures', 'Defence equipment for desert use'],
    standards: ['IEC 60529 (IP5X, IP6X)', 'ISO 20653', 'IEC 60068-2-68 (dust and sand)', 'DIN 40050-9', 'SAE J575', 'JSS 55555', 'JIS D 0207', 'MIL-STD-810 Method 510'],
    options: ['Custom sizes: EDC-2700 and EDC-4500 built to order', 'Cyclic dust test programming', 'Blower speed control for even dust in suspension', 'Fall-out measurement']
  },
  'salt-spray': {
    uses: ['Coatings, plating and painted parts', 'Automotive body and chassis parts', 'Fasteners and marine hardware'],
    standards: ['ASTM B117', 'ASTM G85 A1', 'ISO 9227', 'IEC 60068-2-11 (salt mist)', 'IEC 60068-2-52 (salt mist, cyclic)', 'MIL-STD-202G', 'MIL-STD-810 Method 509'],
    options: ['Remote refrigeration unit', 'Vertical down-spray header cycle', 'Immersion cycle for dipping components', 'Wall-wash and SO₂ gas dosing', 'De-humidifier', 'Multi-solution salt spray system', 'Drain treatment unit']
  },
  'solar-pv': {
    uses: ['Solar panels and PV modules', 'Module materials: backsheets, encapsulants, junction boxes'],
    standards: ['IEC 61215-2 MQT 11 (thermal cycling)', 'IEC 61215-2 MQT 12 (humidity freeze)', 'IEC 61215-2 MQT 13 (damp heat)', 'IEC 61730']
  },
  'drop-test': { uses: ['Packaged products and shipping cartons', 'Handheld electronics'], standards: ['IEC 60068-2-31 (rough handling)', 'ISTA 1A', 'ASTM D5276'] },
  'solar-radiation': { uses: ['Automotive interiors and exterior parts', 'Outdoor equipment and materials'], standards: ['IEC 60068-2-5 (solar radiation)', 'MIL-STD-810 Method 505', 'DIN 75220'] },
  uv: { uses: ['Paints, varnishes and powder coatings', 'Plastics and rubber', 'Wood coatings and coil coatings', 'Automotive exterior materials', 'Adhesives and roofing materials'], standards: ['ISO 4892-3', 'ISO 11507', 'ASTM G154', 'ASTM D4329', 'ASTM D4587', 'ASTM D5894', 'SAE J2020'] },
  xenon: { uses: ['Paints and coatings, including marine and automotive', 'Plastics, rubber and wood products', 'Textiles: colour fastness to light', 'Automotive interior and exterior parts', 'Adhesives and building materials'], standards: ['ISO 4892-2', 'ISO 11341', 'ASTM G155', 'ASTM G151', 'ASTM D6695', 'JIS K 5600-7-7', 'GB/T 1865', 'GB/T 2423.24'] }
}
for (const p of products) Object.assign(p, extras[p.slug])

/** The family a standard belongs to, for the filter: 'IEC 60068-2-14 (cold)' gives 'IEC 60068', 'MIL-STD-810 Method 503' gives 'MIL-STD-810'. */
export const stdFamily = (s: string) => {
  // the words up to the first one with a number: 'JIS D 0203 (…)' gives 'JIS D 0203', 'ASTM D4587' stays whole
  const t = s.split(' '), i = t.findIndex((x) => /\d/.test(x))
  if (i < 0) return s
  if (i === 0) return t[0].replace(/(\d)[A-Z]$/, '$1') // a revision letter is not a new standard: 'MIL-STD-202G' gives 'MIL-STD-202'
  return [...t.slice(0, i), /^\d/.test(t[i]) ? t[i].split('-')[0] : t[i]].join(' ')
}
export const stdFamilies = [...new Set(products.flatMap((p) => (p.standards ?? []).map(stdFamily)))].sort()

// series the company does not rent out (their word), so their FAQ never offers a rental
const noRent = new Set(['et'])
/** Questions buyers ask, answered only from what the site already states for this series (no promised lead times or prices). */
export function faqFor(p: Product): [string, string][] {
  const f: [string, string][] = [...(p.faq ?? [])]
  const temp = p.specs.find(([k]) => /temperature/i.test(k))
  if (temp) f.push([`What temperature range does the ${p.name} cover?`, `${temp[1]}. The exact range depends on the model and variant; the specification on this page gives it model by model, and we confirm it for your test.`])
  if (p.standards?.length) f.push(['Which test standards can it run?', `It is built for tests such as ${p.standards.slice(0, 4).join(', ')}${p.standards.length > 4 ? ' and more' : ''}. Tell us your standard and clause and we will confirm the set-up.`])
  f.push(['Can it be built to a different size or specification?', 'Yes. Standard models come from the express factory; custom sizes, ranges and fixtures are built to your specification by the design team.'])
  if (noRent.has(p.slug)) f.push(['Can I have my product tested instead of buying?', 'Yes. Vistara, our NABL-accredited lab in Peenya, Bengaluru, can run the test for you.'])
  else f.push(['Can I rent one, or have my product tested instead of buying?', 'Yes. Chambers are available on rent for short tests, and Vistara, our NABL-accredited lab in Peenya, Bengaluru, can run the test for you.'])
  f.push(['Who services and calibrates it after the sale?', 'Envisys does, with engineers across India: calibration, AMCs, refurbishment, and buy-back when it is time to replace it.'])
  f.push(['How quickly can it be delivered?', 'It depends on the model. Some standard models are kept in stock in Bengaluru and ship quickly; larger and custom chambers are built to order. Ask us for the lead time on the model you need.'])
  return f
}

export const mainProducts = products.filter((p) => p.tier === 'main')
export const catalogue = products.filter((p) => p.tier === 'catalog')
export const groups: Group[] = ['Climatic & thermal', 'Shock, altitude & vacuum', 'Vibration & mechanical', 'Ingress, corrosion & light', 'Energy & mobility']
export const bySlug = (s: string) => products.find((p) => p.slug === s)
// the few gallery pictures that are real scenes (not cut-outs): shown as photographs in a rounded frame, the rest stand free
export const scenePhotos = new Set(['/p/rain/g5.webp', '/p/uv/g2.webp', '/p/salt-spray/g6.webp', '/p/mini/g5.webp', '/p/mini/g6.webp', '/p/et/g5.webp', '/p/et/g6.webp', '/p/eta/g3.webp', '/p/rain/g1.webp', '/p/temperature-forcing/g2.webp', '/p/temperature-forcing/g3.webp'])
export const img = (p: Product, f: 'hero' | 'lines' | `g${number}`) => `/p/${p.slug}/${f}.webp${f === 'hero' && p.v ? `?v=${p.v}` : ''}`

// the 3D model for each main chamber (phones load the `_m.glb` cut), dressed in Blender (tools/step_to_obj.py + tools/dress_step.py) and Draco-compressed.
// Only series with their own model are listed; the others show their photograph in the same place, so no page ever
// shows another product. Add each series here as its STEP file is converted.
export const models: Record<string, string> = { et: '/models/et950.glb', eta: '/models/ea600.glb', ets: '/models/ets300.glb', mini: '/models/em64.glb', 'walk-in': '/models/ews27k.glb' }
// photographs of individual models, by family (a model code without its variant suffix: EM64-30T → EM64).
// Families without one show 'Photograph to follow'.
// a model's own photograph (cut out, from the product shoots in public/pics), keyed by the name its card shows
export const modelShots: Record<string, string> = {
  ET150: '/p/et/m-et150.webp', ET300: '/p/et/m-et300.webp', ET600: '/p/et/m-et600.webp', ET950: '/p/et/m-et950.webp', ET3000: '/p/et/m-et3000.webp', EM30: '/p/mini/m-em30.webp', EM64: '/p/mini/m-em64.webp', EM80: '/p/mini/m-em80.webp', EM100: '/p/mini/m-em100.webp',
  ETS150: '/p/ets/m-ets-150.webp', ETS900: '/p/ets/m-ets-900.webp', ETFS300: '/p/temperature-forcing/g4.webp', ETFS700: '/p/temperature-forcing/g5.webp', ETFS1500: '/p/temperature-forcing/g5.webp', EO150: '/p/ovens-dryers/m-eo150.webp', EO300: '/p/ovens-dryers/m-eo300.webp',
  ETB950: '/p/battery/m-etb950.webp', 'EDC 1500': '/p/dust/m-edc-1500.webp', ETE300: '/p/e-motor/m-ete300.webp',
  'EMS-100': '/p/salt-spray/m-ems-100.webp', 'EBS/ECS 300': '/p/salt-spray/m-ebs-ecs-300.webp', 'EBS/ECS 600': '/p/salt-spray/g5.webp',
  'Thermomechanical chamber': '/p/thermomechanical/m-thermomechanical-chamber.webp', 'Vacuum de-gassing chamber': '/p/vacuum/m-vacuum-de-gassing-chamber.webp',
  'Solar radiation chamber': '/p/solar-radiation/m-solar-radiation-chamber.webp', 'Drop test machine': '/p/drop-test/m-drop-test-machine.webp', 'ET series': '/p/solar-pv/m-et-series.webp'
}
export const family = (item: string) => item.replace(/-\d+[TH](-D)?$/, '')
// short lines from real Google reviews (the full ones are in TestimonialsSection); they are about Envisys, not one chamber
const quotes = [
  { q: 'Innovation every time we procure a new product', who: 'Prakash Rathod' },
  { q: 'Quality wise, very good', who: 'VR Prabu' },
  { q: 'Their service support is excellent', who: 'Venu Gopal' },
  { q: 'Clear, reliable reports', who: 'Baikunthanath Khuntia' },
  { q: 'There has not been a single issue', who: 'Sunil Nambiar' }
]
// one distinct review per flagship; the rest get none, because five real reviews repeated over 24 pages would read as stock
export const quotesFor = (i: number) => (i < quotes.length ? [quotes[i]] : [])

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9.]+/g, '')

export interface Hit { product: Product; score: number; models: string[] }

/** Search by name, group, model code (ET950, ets-300, EM64), keyword, or a spec such as -70 or 22000. Offline and instant. */
export function searchProducts(q: string): Hit[] {
  const raw = q.trim().toLowerCase()
  if (!raw) return []
  const nq = norm(raw)
  const words = raw.split(/[\s,]+/).filter(Boolean)
  const hits: Hit[] = []
  for (const p of products) {
    let score = 0
    const mm: string[] = []
    const name = p.name.toLowerCase()
    if (name === raw) score += 100
    else if (name.includes(raw)) score += 60
    if (norm(p.code) === nq) score += 70
    for (const m of p.models) for (const it of m.items) {
      const ni = norm(it)
      if (nq.length >= 2 && (ni === nq || (nq.length >= 3 && ni.startsWith(nq)) || (nq.length >= 4 && ni.includes(nq)))) { score += ni === nq ? 90 : 55; if (!mm.includes(it)) mm.push(it) }
    }
    for (const w of words) {
      if (w.length < 2) continue
      if (name.includes(w)) score += 22
      if (p.keywords.some((k) => k.includes(w) || (w.length > 3 && w.includes(k)))) score += 16
      if (p.group.toLowerCase().includes(w)) score += 8
      if (p.tagline.toLowerCase().includes(w) || p.intro.toLowerCase().includes(w)) score += 5
      if (p.specs.some(([a, b]) => (a + ' ' + b).toLowerCase().includes(w))) score += 9
      if (w.length > 2 && p.standards?.some((x) => x.toLowerCase().includes(w))) score += 20
      if (w.length > 3 && [...(p.uses ?? []), ...(p.options ?? [])].some((x) => x.toLowerCase().includes(w))) score += 6
    }
    if (score > 0) hits.push({ product: p, score, models: mm.slice(0, 4) })
  }
  return hits.sort((a, b) => b.score - a.score || (a.product.tier === 'main' ? -1 : 1))
}

export const suggestions = ['thermal shock', 'ET950', '-70 °C', 'battery', 'salt spray', 'IPX9K', 'IEC 60068', 'MIL-STD-810']
