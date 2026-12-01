// Customer reviews posted on the company's Google Business profile (from Envisys Testimonials.pdf). Used by the home page's
// customer cards (TestimonialsSection) and the Google reviews block (ReviewsSection).
// shortcut: copied by hand, so new Google reviews need adding here; a live feed needs a Places API key and the place ID.
export interface Review { name: string; sector: string; text: string }

export const reviews: Review[] = [
  { name: 'Prakash Rathod', sector: 'Since day one', text: 'We have been using the products from Envisys since the inception of the company. Unique about this company is service support, quality of products and innovation every time we procure a new product.' },
  { name: 'VR Prabu', sector: 'Ten years on', text: 'We are using the ECS 300 chamber for the last 10 years, and now one more order. Quality wise, very good.' },
  { name: 'Venu Gopal', sector: 'Built to order', text: 'Envisys is one of the best options for climatic chambers built with customized features. Their technical know-how gives them an edge over other competitors. Their service support is excellent.' },
  { name: 'Baikunthanath Khuntia', sector: 'Testing lab', text: 'Their recent NABL accreditation confirms their high testing standards. The lab is well equipped, organized and delivers clear, reliable reports with reasonable turnaround times.' },
  { name: 'Sunil Nambiar', sector: 'After sales', text: 'We have been using their chambers for the last 7 years. There has not been a single issue on these. Their maintenance is also excellent.' }
]

// the overall Google rating, shown once the company confirms it (null hides it; never estimated)
export const googleRating: { stars: number; count: number } | null = null
export const googleReviewsUrl = 'https://www.google.com/maps?cid=8464615901895528958' // the company's own Google listing (from its reviews link)
