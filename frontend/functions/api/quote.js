// Cloudflare Pages route for /api/quote: the same handler Vercel runs (api/quote.js).
import { POST } from '../../api/quote.js'
export const onRequestPost = ({ request }) => POST(request)
