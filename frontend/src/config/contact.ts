// Contact details, as published on the company's own contact page (envisystech.com/contact-us). Used by /contact, the footer and seo.ts.
export const units = [
  { name: 'Manufacturing unit and head office', addr: 'SB-58, 2nd Cross Road, 1st Stage, Peenya Industrial Estate, Bengaluru 560058, Karnataka, India' },
  { name: 'Testing service unit (Vistara – Envisys Test Lab, NABL accredited)', addr: 'SB-118, 3rd Cross Road, 1st Stage, Peenya Industrial Estate, Bengaluru 560058, Karnataka, India' }
]

export const lines: { what: string; phone?: string; email: string }[] = [
  { what: 'Buy a chamber', phone: '+91 99000 14150', email: 'enquiry@envisystech.com' },
  { what: 'Testing services', phone: '+91 73378 72579', email: 'testlab@envisystech.com' },
  { what: 'After-sales service', phone: '+91 73535 99800', email: 'services@envisystech.com' },
  { what: 'Rentals', phone: '+91 96066 97688', email: 'help@envisystech.com' },
  { what: 'Supply materials to us', phone: '+91 97408 12791', email: 'purchase@envisystech.com' },
  { what: 'Careers', phone: '+91 73378 72577', email: 'hrd@envisystech.com' },
  { what: 'Business collaborations', phone: '+91 91806 01317', email: 'smartsolutions@envisystech.com' } // Smart Solutions, from the client (Dec 2026)
]

export const regional = [
  { region: 'North India', city: 'Faridabad', addr: 'D-681, Street No. 5, OM Enclave, Part-2, Faridabad 121013', phone: '+91 99583 86420' },
  { region: 'West India', city: 'Pune', addr: 'Sukhwani Panorama B-502, SUS, Pune 411021', phone: '+91 97174 12098' },
  { region: 'Tamil Nadu and Kerala', city: 'Coimbatore', addr: 'Door No. 18, E/3, Kannapa Nagar, Coimbatore 641027', phone: '+91 89398 98057' },
  { region: 'Andhra Pradesh and Telangana', city: 'Hyderabad', addr: 'No. 16-69/6, Sri Sai Ram Happy Homes, Gandhamguda, Bandlaguda Jagir, Hyderabad 500091', phone: '+91 98490 45560 · +91 95816 03884' }
]

// distributors are listed by territory with the contacts the company publishes for them
export const distributors = [
  { area: 'USA and Canada', phone: '+1 844 444 ARES · +1 917 673 3408', email: 'info@aresscientific.com' },
  { area: 'United Kingdom and Ireland', phone: '+44 1621 772833 · +44 7976 961559', email: 'info@jbee.co.uk' },
  { area: 'Russia', phone: '+7 499 753 32 26', email: 'info@inteltest.ru' },
  { area: 'South-East Asia (Singapore, Malaysia, Vietnam, Myanmar, Indonesia, Thailand, the Philippines)', phone: '', email: 'support@higgsbosonsystems.com' },
  { area: 'Ukraine', phone: '+380 95 662 6406 · +380 96 667 6305', email: 'alex@weimer-test.com' },
  { area: 'UAE, Saudi Arabia, Kuwait and Qatar', phone: '+971 55 209 6329', email: 'salesintl@shivaslab.com' }
]

// the company's own profiles (linked from envisystech.com)
export const socials = [
  { n: 'LinkedIn', href: 'https://www.linkedin.com/company/envisystech/' },
  { n: 'YouTube', href: 'https://www.youtube.com/@EnvisysTechnologies' },
  { n: 'Instagram', href: 'https://www.instagram.com/envisys_tech/' },
  { n: 'Facebook', href: 'https://www.facebook.com/envisystech/' },
  { n: 'X', href: 'https://twitter.com/Envisys_Tech' },
  { n: 'WhatsApp', href: 'https://wa.me/919900014150' }
]
