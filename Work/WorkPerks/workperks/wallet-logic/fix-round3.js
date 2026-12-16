export const meta = {
  name: 'workperks-wallet-fix',
  description: 'Fix outstanding review findings in the wallet spec: analysts plan patches, the editor applies them',
  phases: [
    { title: 'Plan', detail: 'two analysts produce patch lists, no editing' },
    { title: 'Apply', detail: 'wallet-spec-editor applies patches and chases knock-ons' },
  ],
}

const DIR = '/Users/shailja.sharma/Desktop/workperks/wallet-logic'
const SPEC = `${DIR}/04-wallet-utilisation-logic.md`

// Set this to whichever findings file the current round is working from.
const FINDINGS = `${DIR}/review-round2-outstanding.md`

// Both agent types already carry the model, the eight constraints, the house rules
// and the recurring failure modes. Prompts here are task only.
const TARGET = `
SPECIFICATION: ${SPEC}
FINDINGS TO FIX: ${FINDINGS}
REGISTER IT IMPLEMENTS: ${DIR}/03-decisions-resolved.md
SCOPE CONTRACT AND SEAMS: ${DIR}/00-scope-and-decisions.md

The closing sections numbered 9 onward record every change made in previous rounds, so some findings may already be fixed. Verify against the live document rather than assuming either way.
`

const CLUSTERS = [
  {
    key: 'a',
    label: 'A seams and controls',
    brief: `YOUR SCOPE: findings about the wallet doing another module's job, plus closed loop, leakage and ops control findings. Seam 2 violations where the wallet changes a booking's state. The leakage table accepting more than it admits. Cost columns that claim nobody bears a cost. Manual adjustment controls and what they fail to govern.`,
  },
  {
    key: 'b',
    label: 'B stale text and scenarios',
    brief: `YOUR SCOPE: findings where one part was updated and another was not, plus metrics and scenarios. Stale terms surviving in the glossary or the configurability matrix after a rule changed. Registries of holes whose count no longer matches. Metric denominators that are judgements rather than populations. Rules that contradict themselves within a few sentences. And verify all four Section 16 scenarios against every rule the previous rounds changed.`,
  },
]

phase('Plan')

const plans = await parallel(CLUSTERS.map((c) => () =>
  agent(
    `${TARGET}

YOU ARE A PATCH ANALYST. **You do NOT edit the specification.** The editor applies your patches. Editing would collide with the other analyst working at the same time.

${c.brief}

FOR EACH FINDING give:
1. Finding id from the findings file.
2. Verdict: ALREADY FIXED (say what fixed it), REAL, or WRONG (the reviewer misread, say why). **Be willing to use WRONG.**
3. For REAL: the exact existing text to replace, quoted verbatim and long enough to be unique in the file, and the exact replacement in final prose.
4. **Knock-on locations**, each with its own exact existing text and replacement. Check the glossary, the configurability matrix, the 13.1 enforcement points, the 13.2 leakage table, the Section 15 metrics and all four Section 16 scenarios. This is the step previous rounds got wrong.
5. Any new hole your patch leaves, with a named owner.

Write to ${DIR}/patches/${c.key}.md. Create the directory if needed. Fenced code blocks for exact text.

RETURN briefly: counts of REAL, ALREADY FIXED and WRONG, the file path, total patch count including knock-ons, and anything clearly wrong that is not in the findings list.`,
    { label: c.label, phase: 'Plan', agentType: 'wallet-spec-editor', model: 'haiku' }
  )
))

log(`${plans.filter(Boolean).length} of 2 patch lists ready.`)

phase('Apply')

const applied = await agent(
  `${TARGET}

Two analysts wrote patch lists to ${DIR}/patches/. Read both, then edit ${SPEC} directly.

Apply your standard process: read everything first, resolve conflicts by checking the live document yourself, reject bad patches with reasons, apply every accepted change and every knock-on, chase consistency beyond what you were handed, run the house rules sweep, and append a closing section recording what changed in the same shape as the sections already numbered 9 onward at the end of the document.`,
  { label: 'Editor', phase: 'Apply', agentType: 'wallet-spec-editor', model: 'sonnet' }
)

return { spec: SPEC, editorReport: applied, planReports: plans.filter(Boolean) }
