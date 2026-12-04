// Public addresses: the SEO plan puts each page's focus keyword in its URL (New Website Analysis sheet, "URL plan" tab, Dec 2026).
// Inside the code a product keeps its short id (image folders /p/<id>/, models, specs); only the address shown to people and Google
// changes. The old addresses (/products/<id>, and the WordPress ones) forward here in one hop (vercel.json -> _redirects).
export const PRODUCT_URL: Record<string, string> = {
  "et": "environmental-test-chambers",
  "mini": "benchtop-environmental-chamber",
  "walk-in": "walk-in-environmental-chamber",
  "sub-zero": "sub-zero-chamber",
  "chillers": "water-cooled-industrial-chiller",
  "ovens-dryers": "industrial-oven-dryer",
  "temperature-forcing": "temperature-forcing-system",
  "ets": "thermal-shock-chambers",
  "eta": "altitude-test-chambers",
  "vacuum": "vacuum-degassing-chamber",
  "vibration-chambers": "vibration-test-chamber",
  "utm": "utm-interface-environmental-test-chamber",
  "drop-test": "drop-test-machine",
  "thermomechanical": "thermomechanical-test-chamber",
  "rain": "rain-test-chamber",
  "dust": "dust-test-chambers",
  "salt-spray": "salt-spray-test-chamber",
  "fogging": "fogging-test-chambers",
  "solar-radiation": "solar-simulation-chambers",
  "uv": "uv-weathering-test-chamber",
  "xenon": "xenon-arc-test-chamber",
  "battery": "battery-test-chambers",
  "solar-pv": "solar-panel-testing-chambers",
  "e-motor": "e-motor-test-chamber"
}
export const VERTICAL_URL: Record<string, string> = {
  "design": "custom-environmental-test-chamber",
  "testing": "environmental-testing-services",
  "rentals": "environmental-test-chamber-rental"
}
export const IN_STOCK = "/environmental-test-chambers-in-stock"

export const productPath = (id: string) => `/products/${PRODUCT_URL[id] ?? id}`
export const verticalPath = (id: string) => `/verticals/${VERTICAL_URL[id] ?? id}`
const reverse = (m: Record<string, string>) => Object.fromEntries(Object.entries(m).map(([k, v]) => [v, k]))
const productIds = reverse(PRODUCT_URL), verticalIds = reverse(VERTICAL_URL)
/** the internal id behind an address segment (also accepts the id itself) */
export const productIdOf = (seg: string) => productIds[seg] ?? seg
export const verticalIdOf = (seg: string) => verticalIds[seg] ?? seg
/** every address that moved: old path -> new path */
export const MOVED: [string, string][] = [
  ...Object.keys(PRODUCT_URL).map((id): [string, string] => [`/products/${id}`, productPath(id)]),
  ...Object.keys(VERTICAL_URL).map((id): [string, string] => [`/verticals/${id}`, verticalPath(id)]),
  ...(IN_STOCK !== '/in-stock' ? [['/in-stock', IN_STOCK] as [string, string]] : []),
]
