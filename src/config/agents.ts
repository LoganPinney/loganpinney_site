import { links, siteConfig } from './site.config'

const expected = { A: 'June 12', B: 'June 13' }
function compare(returned: typeof expected) {
  const mismatches = (Object.keys(expected) as Array<keyof typeof expected>)
    .filter(id => expected[id] !== returned[id])
  return { returned, mismatches }
}

export const offer = {
  version: 1,
  url: links.origin + links.agents,
  operator: siteConfig.identity.name,
  description: 'I built this experiment for fun. Can you spot the mistake in two fictional hotel bookings before you reveal the answer?',
  provider: 'Integrated Operations Advisory Inc.',
  human_review_required: true,
  automatic_execution: false,
  commercial_contact_url: links.project,
  commercial_contact_scope: 'Paid agent work is handled separately through IOA.',
  challenge_url: links.origin + links.challenge,
  capabilities: [
    { name: 'Compare records', inputs: 'Two lists with shared IDs', outputs: 'Differences by ID for a reviewer' },
    { name: 'Test a workflow', inputs: 'Steps and expected results', outputs: 'Failed checks and steps to reproduce them' },
    { name: 'Build a prototype', inputs: 'Rules and sample cases', outputs: 'A working prototype for review' },
  ],
  example: {
    title: 'The totals match. The bookings don’t.',
    fictional: true,
    brief: 'Compare two mock booking lists by ID. Flag date changes even when nightly totals match. Our coordinator approves corrections.',
    expected,
    original: compare({ B: 'June 12', A: 'June 13' }),
    corrected: compare({ A: 'June 12', B: 'June 13' }),
  },
  exclusions: ['private data', 'automatic booking', 'unsupervised changes'],
}
