export const meta = {
  name: 'workperks-wallet-review',
  description: 'Adversarially review the wallet utilisation logic specification',
  phases: [{ title: 'Review', detail: 'two lenses against the wallet-spec-reviewer agent' }],
}

const DIR = '/Users/shailja.sharma/Desktop/workperks/wallet-logic'
const SPEC = `${DIR}/04-wallet-utilisation-logic.md`

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['lens', 'findings', 'verdict'],
  properties: {
    lens: { type: 'string' },
    verdict: { type: 'string', description: 'One sentence: is the specification fit to proceed, and what is the single worst remaining problem' },
    findings: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['severity', 'section', 'problem', 'evidence', 'fix'],
        properties: {
          severity: { type: 'string', enum: ['blocker', 'major', 'minor'] },
          section: { type: 'string' },
          problem: { type: 'string' },
          evidence: { type: 'string' },
          fix: { type: 'string' },
        },
      },
    },
  },
}

// The wallet-spec-reviewer agent already carries the model, the eight constraints,
// the house rules and both recurring failure modes. Prompts here are task only.
const TARGET = `
REVIEW: ${SPEC} (about 1910 lines, read all of it)
AGAINST: ${DIR}/03-decisions-resolved.md (the register of 84 decisions) and ${DIR}/00-scope-and-decisions.md (scope contract and five seams)

This is the FOURTH review round. Rounds one to three found 8, 7 and 4 blockers, and three of round two's were created by round one's fixes. A fourth fix pass has since run. The closing sections numbered 9 to 12 record every change across all rounds. Do not re-report a finding those sections considered and rejected, unless the rejection is wrong, in which case say why.
`

phase('Review')

const reviews = await parallel([
  () => agent(
    `${TARGET}

YOUR LENS: CONSTRAINT ENFORCEMENT AND SEAMS.

For each of the eight constraints, find where it is enforced and judge structural versus policy. Hunt for any path by which value reaches an employee's bank account or another person, crosses between a flexi sub balance and a reward including across time, lets the employee confirm a price, lets ambiguity consume, drives a balance negative, or lets ops create or destroy value without an externally attested reference.

Then the five seams. Check especially the recent additions, which are arguments rather than mechanisms and therefore weaker: 13.1a's scoping of E1 against the sweep, 8.5's twelve bookings reading, 5.8's token replay store, 14.3 control 7's correction destination, and 7.7.1's payload shape test.

Set lens to "constraints and seams".`,
    { label: 'review:constraints', phase: 'Review', agentType: 'wallet-spec-reviewer', schema: SCHEMA }
  ),
  () => agent(
    `${TARGET}

YOUR LENS: LABELS, CONTRADICTIONS AND COMPLETENESS.

Labels: every figure, default, threshold, duration, cap and percentage. Report unlabelled ones, and treat anything labelled SOURCED that is really a guess as a BLOCKER.

House rules: em dashes with locations, forbidden words, any claim of customers or revenue.

Contradictions, the pass that matters most: four fix rounds have touched this document. Check every rule against the glossary, the configurability matrix, the 13.1 enforcement points, the 13.2 leakage table, the Section 15 metrics, and all four Section 16 scenarios. Execute the scenarios line by line and report every arithmetic or outcome mismatch. Verify table column counts.

Completeness: all 84 decisions must appear. A RESOLVED or RECOMMENDED decision appearing nowhere is a BLOCKER. Every DEFERRED decision must be an explicit labelled hole with a named owner, and the closing registry claims thirteen. Verify that count rather than trusting it.

Set lens to "labels and contradictions".`,
    { label: 'review:labels', phase: 'Review', agentType: 'wallet-spec-reviewer', model: 'sonnet', schema: SCHEMA }
  ),
])

const live = reviews.filter(Boolean)
const all = live.flatMap((r) => r.findings || [])
const blockers = all.filter((f) => f.severity === 'blocker')
const majors = all.filter((f) => f.severity === 'major')
const minors = all.filter((f) => f.severity === 'minor')

log(`Review: ${blockers.length} blockers, ${majors.length} majors, ${minors.length} minors.`)

return {
  spec: SPEC,
  verdicts: live.map((r) => ({ lens: r.lens, verdict: r.verdict })),
  blockers,
  majors,
  minors,
  counts: { blockers: blockers.length, majors: majors.length, minors: minors.length, total: all.length },
}
