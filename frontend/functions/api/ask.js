// Cloudflare Pages route for /api/ask: the same handler Vercel runs (api/ask.js). nodejs_compat fills process.env from the
// project's variables, so the handler needs no change.
import { POST } from '../../api/ask.js'
export const onRequestPost = ({ request }) => POST(request)
