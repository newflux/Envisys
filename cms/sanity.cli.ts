import { defineCliConfig } from 'sanity/cli'

export default defineCliConfig({
  api: { projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'jlrkowzd', dataset: process.env.SANITY_STUDIO_DATASET || 'production' },
  // the hosted editor: https://envisys.sanity.studio (pick another name at deploy time if this one is taken)
  studioHost: 'envisys',
  deployment: { appId: 'gd4lq8bcrblc9na0a28tju3i' },
})
