import { products } from './products'
import { verticalPath } from './urls'
// The six business verticals: the hub (/verticals) and one page each (/verticals/<id>; Express Factory has its own page).
// Copy comes from the CII National Shining MSME Awards 2026 deck, envisystech.com, the About page and the company's own vertical
// pages (envisys-<vertical>.creativebizdev.chatgpt.site: blocks, steps and FAQs); nothing is invented.
// Every page has its own photographs (public/media/verticals), used nowhere else on the site, and its own motif: a small
// animated drawing that says what the vertical is at a glance (components/VMotif.vue), shown on the hub and on the page.
// Testing Services is Vistara's own website: paste the address the company gives here and every Testing link on the site
// (hub, menus, footer, next-vertical links) opens it in a new tab instead of our own page. Empty until then.
export const VISTARA_URL = 'https://envisyslab.com/'

export type Motif = 'blueprint' | 'route' | 'instrument' | 'calendar' | 'dial' | 'loop'

export interface Vertical {
  id: string
  name: string
  short: string
  motif: Motif
  img: string
  img2: string
  external?: string
  // HUD tags over the hero photograph: [x %, y %, label], placed on what the label names
  tags: [number, number, string][]
  cta: string
  text: string
  offer: { t: string; d: string; href?: string; img?: string }[]
  steps: string[]
  stepText?: string[]                                                    // one line under each step
  facts: { v: string; l: string }[]
  blocks?: { eye: string; h: string; p?: string; items: { t: string; d?: string; li?: string[] }[]; note?: string }[]
  faq?: [string, string][]
}

export const verticals: Vertical[] = [
  {
    id: 'design', name: 'Design & Build', short: 'Your chamber, engineered.', motif: 'blueprint',
    img: '/media/verticals/design.webp', img2: '', tags: [[28, 38, 'designed.to.spec'], [54, 20, 'envisys.system'], [52, 47, 'control.panel']], cta: 'Start a project',
    text: 'Choose a proven standard chamber, or work with us on one engineered around your application, specimen, performance range, safety needs and factory workflow.',
    offer: [
      { t: 'Temperature & humidity', d: '150 to 3000 L', href: '/products/environmental-test-chambers' },
      { t: 'Thermal shock', d: 'Hot to cold in under 10 s', href: '/products/thermal-shock-chambers' },
      { t: 'Altitude', d: 'Low pressure and temperature', href: '/products/altitude-test-chambers' },
      { t: 'Walk-in rooms', d: 'Built to order', href: '/products/walk-in-environmental-chamber' }
    ],
    steps: ['Share the requirement', 'Technical review', 'Choose the path', 'Feasibility and concept', 'Proposal', 'Approval and design freeze', 'Detailed engineering', 'Fabrication and integration', 'Testing and FAT', 'Delivery and commissioning'],
    stepText: ['Application, standard, specimen, chamber type, workspace, range and site', 'Operating conditions, utilities, safety needs and workflow', 'A standard Envisys platform, or a custom build', 'Configuration, major systems, interfaces and limits', 'Scope, specification, inclusions, exclusions and terms in writing', 'Requirements and deviations confirmed before engineering starts', 'Mechanical, refrigeration, electrical, controls and software', 'Fabricated, assembled and integrated with its control and safety systems', 'Functional and agreed performance checks before dispatch', 'Installed and commissioned to the approved scope'],
    facts: [{ v: String(products.length), l: 'Product series' }, { v: '150–3000 L', l: 'Standard volumes' }, { v: '40+', l: 'Years of combined experience' }],
    blocks: [
      { eye: 'Two engineering paths', h: 'Start with the closest proven platform. Customise only where the test needs it.', p: 'The aim is not to custom-build every chamber. It is to pick the most dependable, commercially sensible route to the test result.', items: [{ t: 'Standard chambers', d: 'Established Envisys platforms from a defined model range, for tests that fit standard performance, workspace and features.', li: ['Faster technical selection', 'Proven platform architecture', 'Defined configuration options', 'Suited to repeatable requirements'] }, { t: 'Custom-built chambers', d: 'Engineered when the job needs a unique size, conditioning system, test interface, safety architecture, control logic or site integration.', li: ['Requirement-led engineering', 'Custom workspace and performance', 'Fixtures, interfaces and utilities', 'Application-specific controls and safety'] }], note: 'Typical platforms run from −70 °C to +180 °C, up to 98 % RH, with ramps from 3 to 20 °C per minute. Final capability depends on the model and the application.' },
      { eye: 'Define the request', h: 'A good chamber design starts with the right inputs.', p: 'We turn the test objective into an equipment specification by looking at the product, the process, the site and the acceptance criteria together.', items: [{ t: 'Application', d: 'What will be tested, and why' }, { t: 'Test standard', d: 'IEC, MIL-STD, ASTM, ISO or your own method' }, { t: 'Specimen', d: 'Size, weight, heat load, and whether it runs during the test' }, { t: 'Performance', d: 'Temperature, humidity, ramp rate and uniformity' }, { t: 'Workspace', d: 'Usable inside size and access' }, { t: 'Utilities', d: 'Power, water, exhaust, compressed air and site limits' }, { t: 'Safety', d: 'Interlocks, protection and the risks of the application' }, { t: 'Integration', d: 'Fixtures, ports, software, communication and data' }] },
      { eye: 'Engineering and build scope', h: 'Many systems. One coordinated chamber.', p: 'A chamber performs well when its mechanical, thermal, electrical, control and safety systems are designed together, not when one part is.', items: [{ t: 'Mechanical design', d: 'Workspace, structure, insulation, airflow, doors, ports and loading' }, { t: 'Thermal systems', d: 'Heating, cooling, humidity and airflow sized to the performance' }, { t: 'Electrical and safety', d: 'Power distribution, protection, interlocks, alarms and application safety logic' }, { t: 'Controls and software', d: 'Controller, HMI, recipes, data logging, communication and remote monitoring' }, { t: 'Fixtures and interfaces', d: 'Product supports, cable ports, load connections and test-system integration' }, { t: 'Validation and documents', d: 'Agreed checks, FAT records, operating documents and project deliverables' }], note: 'Design and build covers temperature and humidity chambers, mini chambers, walk-in rooms, thermal shock, altitude, salt spray, rain and dust, battery chambers, industrial ovens and other feasible test equipment.' }
    ],
    faq: [
      ['What is the difference between a standard and a custom-built chamber?', 'A standard chamber uses an established Envisys platform with set configurations. A custom-built chamber is engineered around requirements a standard model cannot meet: an unusual workspace, performance, interface, safety system or operating condition.'],
      ['What information do you need to begin?', 'The test application, the standard, the specimen size and heat load, the workspace, the temperature and humidity range, the ramp rate, the utilities, the site location and any special safety or integration needs.'],
      ['Can you recommend a chamber if my specification is incomplete?', 'Yes. We review what you have, point out the missing inputs and ask the technical questions needed before proposing a configuration.'],
      ['Can a standard model be modified?', 'It depends on what the change does to performance, safety, validation and delivery. If the changes are large, a custom build is usually the better route.'],
      ['Can a chamber be designed for a specific test standard?', 'Yes, after technical review. We need the standard, the test method, the specimen condition and the acceptance criteria to scope the chamber correctly.'],
      ['When does manufacturing begin?', 'Once the technical scope, the commercial terms and the approvals are complete and the design is frozen enough to build.'],
      ['How is the chamber’s performance verified?', 'It goes through agreed functional and performance checks before dispatch. FAT, documents and acceptance criteria follow the approved project scope.'],
      ['What support is there after commissioning?', 'Service, preventive maintenance, AMCs, calibration coordination, refurbishment and feasible upgrades, for the life of the chamber.']
    ]
  },
  {
    id: 'express', name: 'Express Factory', short: 'Standard models, from stock.', motif: 'route',
    img: '/p/et/g5.webp', img2: '', tags: [[38, 42, 'standard.model'], [64, 55, 'ready.to.ship'], [84, 72, 'dispatch.lane']], cta: 'Order a standard model',
    text: 'Dedicated lines and supply chain for standard models, kept in stock and delivered in 10–15 days.',
    offer: [], steps: [], facts: []
  },
  {
    id: 'testing', name: 'Testing Services', short: 'An accredited lab, next door.', motif: 'instrument',
    img: '/media/verticals/testing.webp', img2: '/media/verticals/testing-2.webp', tags: [[16, 32, 'ipx.spray.rig'], [46, 36, 'test.chamber'], [65, 56, 'water.circuit']], external: VISTARA_URL, cta: 'Book a test',
    text: 'Vistara – Envisys Test Lab, our lab in Peenya, is NABL-accredited for environmental testing.',
    // from the company catalogue (Vistara page) and the lab's opening announcement (August 2024)
    blocks: [
      { eye: 'The lab', h: 'Vistara – Envisys Test Lab', p: 'Where engineering expertise meets certified reliability: Vistara delivers environmental and reliability testing backed by Envisys’ experience in designing test chambers. As an NABL-accredited facility (ISO/IEC 17025:2017, certificate TC-16215), it offers both certified and non-certified testing, to help products meet global performance, durability and compliance standards.',
        items: [{ t: 'Opened', d: 'August 2024, at SB-118, 1st Stage, Peenya Industrial Estate, Bengaluru, next to the Envisys factory' }, { t: 'Size', d: 'A 6,000 sq ft facility' }, { t: 'Tests', d: 'Hot and cold temperature, humidity, dust, vibration, rain and corrosion' }, { t: 'Sectors', d: 'Automotive, electronics, aerospace, defence and emerging technologies' }] }
    ],
    stepText: ['Tell us the product, the standard and the test profile.', 'We confirm the chamber, fixtures, schedule and whether you need a certified (NABL) report.', 'Your parts run in the lab’s chambers, monitored and logged.', 'You get the data and a test report, NABL-certified where the test is in scope.'],
    offer: [
      { t: 'Temperature & humidity', d: 'MIL-810 · DO-160 · IEC 60068-2' },
      { t: 'Salt spray', d: 'ASTM B117 · ISO 9227' },
      { t: 'Dust', d: 'IP, IEC 60529' },
      { t: 'Rain', d: 'IP, up to 3500 L' },
      { t: 'HALT & HASS', d: 'Stress screening' },
      { t: 'Prototype', d: 'Material analysis' }
    ],
    steps: ['Send the brief', 'Plan', 'Test', 'Report'],
    facts: [{ v: 'NABL', l: 'Accredited' }, { v: '6,000 sq ft', l: 'Lab floor' }, { v: '3500 L', l: 'Largest rain chamber' }]
  },
  {
    id: 'rentals', name: 'Rentals', short: 'Short test? Rent the chamber.', motif: 'calendar',
    img: '/media/verticals/rentals.webp', img2: '', tags: [[74, 26, 'chamber.ready'], [50, 42, 'short.term'], [32, 52, 'project.budget']], cta: 'Ask about a rental',
    text: 'Rent temperature, humidity and climatic chambers across India for short, periodic or project testing, without the upfront cost of owning one.',
    offer: [
      { t: 'Renting a climatic chamber', d: 'Short-term testing', href: '/blog/where-can-i-rent-a-climatic-test-chamber-for-short-term-testing' },
      { t: 'Thermal shock rental', d: 'A buyer’s guide', href: '/blog/thermal-shock-chamber-rental' },
      { t: 'What sets the price', d: 'Rental price factors', href: '/blog/factors-affecting-environmental-chamber-rental-price' },
      { t: 'Rent, buy or use a lab', d: 'How to decide', href: '/blog/environmental-test-chamber-rental-vs-buying-vs-testing-labs' }
    ],
    steps: ['Share the requirement', 'We match a chamber', 'Agree the terms', 'Deploy', 'Extend or return'],
    stepText: ['Chamber type, range, workspace, location and duration', 'We check the rental fleet for the closest configuration', 'Security deposit, monthly rental, logistics and scope', 'Delivered and commissioned as agreed', 'Keep it longer, or arrange the return'],
    facts: [],
    blocks: [
      { eye: 'Why rent?', h: 'Not every test needs a new chamber.', p: 'Rentals let manufacturers and labs meet temporary demand while keeping long-term investment decisions open.', items: [{ t: 'Lower upfront commitment', d: 'Keep capital for core work and still get the testing capacity' }, { t: 'Flexible periods', d: 'Monthly, quarterly, annual or for the length of a project' }, { t: 'Faster access', d: 'Add capacity without waiting for a new chamber to be built' }, { t: 'Scale with demand', d: 'Extend the rental, or return the chamber when the need ends' }], note: 'Rent for temporary, variable or project demand. Buy when testing is continuous, permanent or highly specific to your application.' },
      { eye: 'Use cases', h: 'Capacity for changing workloads.', p: 'For companies, R&D teams, quality departments and labs whose test schedules move.', items: [{ t: 'Product development', d: 'Extra capacity for qualification and validation' }, { t: 'Seasonal peaks', d: 'Meet a temporary rise in testing volume' }, { t: 'Capacity overflow', d: 'Urgent programmes when your own chambers are full' }, { t: 'Temporary replacement', d: 'Keep testing while your chamber is serviced or upgraded' }, { t: 'Pilot programmes', d: 'Prove a process before committing to equipment' }, { t: 'Infrastructure transition', d: 'Bridge the gap while a new lab or line is prepared' }, { t: 'Try before you buy', d: 'Run a model in your own workflow first' }, { t: 'Certification deadlines', d: 'A chamber for a sudden MIL-STD, IEC or ISO requirement' }] }
    ],
    faq: [
      ['What can I rent?', 'Today, temperature and humidity chambers and industrial ovens. Other equipment will be added to the rental fleet.'],
      ['Are rentals available across India?', 'Yes. Delivery, installation, commissioning and logistics are agreed for each chamber, project location and scope.'],
      ['How long can I rent for?', 'Short-term, periodic, annual or for a project, subject to availability and the agreed terms.'],
      ['Is there a security deposit?', 'A refundable deposit may apply. The deposit, monthly rental, logistics and installation are stated in the proposal.'],
      ['Can I extend the rental?', 'Yes, if the chamber is still available and the terms are agreed.'],
      ['Should I rent or buy?', 'Rent for temporary, variable, overflow or project demand. Buy for continuous testing, permanent capacity or a highly customised application.'],
      ['How do you pick the right chamber?', 'Tell us the temperature and humidity range, workspace, ramp rate, application, site and how long you need it; we check it against the fleet.']
    ]
  },
  {
    id: 'aftersales', name: 'After Sales & AMCs', short: 'Answered within 24 hours.', motif: 'dial',
    img: '/media/verticals/aftersales.webp', img2: '', tags: [[38, 26, 'response.24h'], [52, 50, 'engineer.onsite'], [76, 62, 'refrigeration.unit']], cta: 'Set up an AMC',
    text: 'From installation to preventive maintenance, breakdowns, calibration and upgrades, we keep your chamber running and your testing on schedule.',
    offer: [
      { t: 'Annual maintenance', d: 'AMCs' },
      { t: 'Calibration', d: 'Of chambers' },
      { t: 'Repair and spares', d: 'Engineering support' }
    ],
    steps: ['Share the chamber details', 'Technical assessment', 'Define the scope', 'Receive the proposal', 'Support begins'],
    stepText: ['Make, model, location, condition, use and what you need', 'Our service team reviews it and may suggest an inspection', 'AMC type, visit frequency, inclusions, exclusions and response terms', 'A clear technical and commercial proposal', 'Service is planned to the agreed scope'],
    facts: [{ v: '24 h', l: 'To respond' }, { v: '4', l: 'Regional offices' }],
    blocks: [
      { eye: 'Service coverage', h: 'Maintenance built around continuity.', p: 'A chamber runs on refrigeration, electrical, control, safety and airflow systems working together. Regular inspection and quick corrective action keep tests from stopping.', items: [{ t: 'Preventive maintenance', d: 'Planned inspections that catch developing issues before they stop a test' }, { t: 'Breakdown support', d: 'Diagnosis and repair when a chamber develops a fault' }, { t: 'Performance checks', d: 'Review of the critical systems and how the chamber behaves' }, { t: 'Lifecycle support', d: 'From installation and commissioning to repair, upgrades and continued use' }] },
      { eye: 'AMC options', h: 'Preventive or comprehensive.', p: 'Two kinds of contract, to match how critical the chamber is and what your own team can handle.', items: [{ t: 'Preventive Maintenance AMC', d: 'Scheduled care and early warning of developing issues.', li: ['Scheduled preventive visits', 'Visual and functional inspection', 'Refrigeration, electrical and control checks', 'Safety interlock and alarm review', 'Cleaning and service recommendations', 'Service report with observations and actions'] }, { t: 'Comprehensive AMC', d: 'Planned maintenance plus corrective service, for critical testing.', li: ['Scheduled preventive visits', 'Breakdown diagnosis and repair', 'Priority service coordination', 'Labour covered as agreed', 'Spares and components covered as agreed', 'Service history and reports'] }], note: 'Coverage, visit frequency, response time, labour, consumables, spares and exclusions are set in the approved AMC proposal.' }
    ],
    faq: [
      ['What does the warranty normally cover?', 'Manufacturing defects and failures of specified parts under normal use. Covered parts are replaced under the applicable terms; consumables and normal wear may be excluded.'],
      ['Can I keep using the chamber after a fault?', 'It depends on the fault. Stop if it could affect safety, the equipment or your results, and call the service team for guidance.'],
      ['Do unauthorised repairs affect the warranty?', 'Yes. Unauthorised repairs, modifications or intervention may void cover. Contact the authorised service team first.'],
      ['Are power problems, accidents and corrosion covered?', 'Damage from abnormal voltage, surges, incorrect supply, impact, mishandling, unsuitable conditions, corrosive samples, chemicals or improper cleaning is generally excluded unless specifically covered.'],
      ['Is calibration included?', 'Calibration is separate unless it is written into the purchase, warranty or AMC.'],
      ['How quickly can an engineer attend a breakdown?', 'It depends on the AMC terms, the location, engineer availability and the problem. Any committed response time is stated in the contract.'],
      ['Is an inspection needed before an AMC starts?', 'It is recommended, especially for older or previously unsupported chambers. Existing faults may need repair before the AMC begins.'],
      ['How are AMC scope and price set?', 'By chamber type, size, make, model, age, location, use, criticality, visit frequency, response time, calibration and spares cover. Refrigerant leaks and compressor failure are covered under a comprehensive AMC only when written into the scope.']
    ]
  },
  {
    id: 'refurb', name: 'Refurbishment & Buy-back', short: 'A second life for chambers.', motif: 'loop',
    img: '/media/verticals/refurb.webp', img2: '', tags: [[73, 62, 'refrigeration'], [50, 44, 'second.life'], [30, 64, 'restored']], cta: 'Discuss your chamber',
    text: 'Turn an idle chamber into recovered value, or keep it and give it a longer working life through refurbishment and feasible upgrades.',
    offer: [
      { t: 'Refurbishment', d: 'Restored to working order', img: '/media/verticals/refurb-3.webp' },
      { t: 'Modernisation', d: 'Controls brought up to date', img: '/media/verticals/refurb-2.webp' },
      { t: 'Buy-back', d: 'Trade in the old one' }
    ],
    steps: ['Identify', 'Share', 'Review', 'Choose the direction', 'Connect'],
    stepText: ['The chamber you want to sell, refurbish or upgrade', 'Make, model, year, condition, location, photographs and what you need', 'Technical feasibility and commercial suitability', 'Buy-back, refurbishment, upgrade or another step', 'We define the technical scope and the commercial discussion'],
    facts: [],
    blocks: [
      { eye: 'Refurbishment scope', h: 'Upgrade what is feasible. Restore what pays back.', p: 'Refurbishment is not a fixed package. The scope depends on the chamber’s age, design, condition, documents, parts availability and the performance you need.', items: [{ t: 'Condition assessment', d: 'Structure, refrigeration, electrical, controls, safety and operation' }, { t: 'Controls and electrical', d: 'Replacing obsolete controllers, displays, wiring and electrical parts' }, { t: 'Refrigeration', d: 'Repair or replacement of refrigeration parts and piping' }, { t: 'Sensors, safety and instruments', d: 'Sensors, alarms, interlocks and measurement' }, { t: 'Performance restoration', d: 'Agreed service work, then a check against the scope' }, { t: 'Upgrade advice', d: 'Feasible improvements that extend use or meet a new test need' }], note: 'We recommend refurbishing or upgrading only after reviewing feasibility, the expected result and whether it makes commercial sense. Chambers from any maker can be evaluated.' },
      { eye: 'Two practical paths', h: 'Sell the chamber, or restore the capability.', p: 'The evaluation shows whether buy-back or refurbishment is the better next step.', items: [{ t: 'Buy-back', d: 'For replaced, decommissioned or underused chambers: free the floor space and recover what the asset is worth.', li: ['Preliminary technical review', 'Condition and feasibility evaluation', 'Commercial discussion', 'Next steps coordinated'] }, { t: 'Refurbishment and upgrades', d: 'Keep the chamber and find out whether it can be repaired, modernised or upgraded.', li: ['Technical health assessment', 'Recommended refurbishment scope', 'Obsolescence and upgrade review', 'Expected performance discussed'] }], note: 'Sending details starts a preliminary review; it is not a buy-back offer or a refurbishment commitment.' }
    ],
    faq: [
      ['Which chambers can be considered?', 'Temperature, temperature-humidity, battery, salt spray, thermal shock, altitude, rain and dust chambers and other environmental test equipment, subject to evaluation.'],
      ['Who should send chamber details?', 'Manufacturers, R&D teams, quality departments and test labs that are upgrading, replacing, relocating or underusing chambers.'],
      ['Do you only evaluate Envisys chambers?', 'No. Chambers from other makers are evaluated on their design, documents, condition, parts availability and potential.'],
      ['What details should I share?', 'Make, model, serial number, year, chamber type, temperature and humidity range, condition, usage, location, photographs and any known issues.'],
      ['Will I get a buy-back value straight away?', 'No. The chamber is first reviewed for condition, refurbishment feasibility, logistics and commercial suitability.'],
      ['Can I refurbish instead of selling?', 'Yes. After the evaluation you can keep the chamber and discuss feasible repairs, refurbishment or upgrades.'],
      ['What can be upgraded?', 'Depending on feasibility: controls, electrical systems, refrigeration parts, sensors, safety systems and instruments.'],
      ['Will it perform to its original specification?', 'Subject to its design, age, condition, parts availability and the approved scope. The achievable performance is confirmed during evaluation.'],
      ['Why does Envisys buy used chambers?', 'Suitable chambers can be refurbished and redeployed instead of standing idle, a circular approach to test equipment.']
    ]
  }
]

export const offices = ['Faridabad', 'Pune', 'Hyderabad', 'Coimbatore']
export const vertical = (id: string) => verticals.find((v) => v.id === id)
// where a vertical's link goes: Vistara's site for Testing once it is set, otherwise the vertical's own page
export const to = (v: Vertical) => v.external || `${verticalPath(v.id)}`
export const attrs = (v: Vertical) => (v.external ? { href: v.external, target: '_blank', rel: 'noopener' } : { href: `${verticalPath(v.id)}` })

// the display face draws its hyphen as a long dash: set hyphens in the reading face (class .hy, styled where it is used)
export const hy = (s: string) => s.replace(/-/g, '<i class="hy">-</i>')
