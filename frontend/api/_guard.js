// Shared by the api functions: only this site's own pages may call them. A request from another site's page is refused (403), and
// the body must be sent as JSON (415 otherwise): a plain-text POST skips the browser's cross-site check, so without this another
// site could make its visitors' browsers spend our AI quota or send spam to the sales inbox. (Scripts outside a browser are held
// back by the per-IP limits in each function.) Files starting with _ are not routes on Vercel.
const OWN = /^https:\/\/((www\.)?envisystech\.com|envisys(-[a-z0-9-]+)?\.vercel\.app|([a-z0-9-]+\.)?envisys(-[a-z0-9]+)?\.pages\.dev)$|^http:\/\/localhost(:\d+)?$/

export function refuse(request) {
  const origin = request.headers.get('origin')
  if (origin && !OWN.test(origin)) return Response.json({ error: 'not allowed' }, { status: 403 })
  if (request.headers.get('sec-fetch-site') === 'cross-site') return Response.json({ error: 'not allowed' }, { status: 403 })
  if (!(request.headers.get('content-type') || '').startsWith('application/json')) return Response.json({ error: 'send JSON' }, { status: 415 })
  return null
}
