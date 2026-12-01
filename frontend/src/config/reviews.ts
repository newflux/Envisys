// Customer reviews posted on the company's Google Business profile (from Envisys Testimonials.pdf). Used by the home page's
// customer cards (TestimonialsSection) and the Google reviews block (ReviewsSection).
// shortcut: copied by hand, so new Google reviews need adding here; a live feed needs a Places API key and the place ID.
// pull: a short verbatim excerpt for the home's Google band (the full text runs in the customer cards above it)
export interface Review { name: string; sector: string; text: string; pull: string }

export const reviews: Review[] = [
  { name: 'Prakash Rathod', sector: 'Since day one', text: 'We have been using the products from Envisys since the inception of the company. Unique about this company is service support, quality of products and innovation every time we procure a new product.', pull: 'Service support, quality of products and innovation.' },
  { name: 'VR Prabu', sector: 'Ten years on', text: 'We are using the ECS 300 chamber for the last 10 years, and now one more order. Quality wise, very good.', pull: 'The ECS 300 chamber for the last 10 years, and now one more order.' },
  { name: 'Venu Gopal', sector: 'Built to order', text: 'Envisys is one of the best options for climatic chambers built with customized features. Their technical know-how gives them an edge over other competitors. Their service support is excellent.', pull: 'Their service support is excellent.' },
  { name: 'Baikunthanath Khuntia', sector: 'Testing lab', text: 'Their recent NABL accreditation confirms their high testing standards. The lab is well equipped, organized and delivers clear, reliable reports with reasonable turnaround times.', pull: 'Clear, reliable reports with reasonable turnaround times.' },
  { name: 'Sunil Nambiar', sector: 'After sales', text: 'We have been using their chambers for the last 7 years. There has not been a single issue on these. Their maintenance is also excellent.', pull: 'There has not been a single issue.' }
]

// the overall Google rating, shown once the company confirms it (null hides it; never estimated)
export const googleRating: { stars: number; count: number } | null = null
// the company's Google reviews, opened in Google's own reviews panel (the link the client gave, tracking parameters removed)
export const googleReviewsUrl = 'https://www.google.com/search?q=Envisys+Technologies+reviews#lrd=0x3bae3c49558e3227:0x75785b50b89b11fe,1,,,,'
