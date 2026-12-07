// Who may publish posts and set their main image (thumbnail). Everyone else writes and saves drafts; an approver reviews, sets the
// thumbnail and publishes. Sanity's free plan has only Administrator and Viewer roles, so this is enforced in the editor's screens,
// not on Sanity's servers. shortcut: a technical member could still publish through the API; the Growth plan's Contributor role
// enforces it server-side if that ever matters. Add an approver: put their login email here (lower case) and redeploy (npm run deploy).
export const APPROVERS = ['smartsolutions@envisystech.com', 'santoshv.live@gmail.com', 'gmb.7eagles@gmail.com', 'deepak@the7eagles.com'] // the last two: the SEO team, publish without review (Dec 2026)
export const isApprover = (user?: { email?: string } | null) => !!user?.email && APPROVERS.includes(user.email.toLowerCase())
