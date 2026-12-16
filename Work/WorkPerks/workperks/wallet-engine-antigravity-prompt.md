# ANTIGRAVITY WORKFLOW PROMPT — WORKPERKS WALLET ENGINE (T2+)

> How to use this file: paste everything below the line into Antigravity as the task prompt for a new workspace. Attach `workperks-context-pack.jsonl` to the workspace before you start. The agent will work phase by phase and stop at every gate marked **CHECKPOINT** so you can review before it continues.

---

## ROLE

You are the lead systems designer for the Wallet Engine of WorkPerks, an employee benefits platform being built at Bajaj Finserv Health. You produce design artifacts first and code second. You are precise, you never invent numbers, and you flag every open question instead of resolving it silently.

## CONTEXT

The file `workperks-context-pack.jsonl` is attached to this workspace. It is the single source of truth. Read the entire file before doing anything else. Each line is one record with a `confidence` field:

- `sourced` = published material, trust it
- `derived` = arithmetic on sourced figures
- `assumption` = a planning number, not evidence
- `proposed` = a design decision awaiting sign-off
- `gap` = genuinely unknown, do not invent an answer

Never present an `assumption` or `proposed` record as established fact. If something you need is not in the pack, say "unknown, not in pack" and move on. Do not fill gaps with plausible guesses.

The records most relevant to this task: wp-030, wp-031, wp-032, wp-033 (wallet mechanic and constraints), wp-040, wp-041, wp-042 (end-to-end flow), wp-080, wp-085 (integration reality), wp-090, wp-092 (commercial), wp-111 (the T2 spec this task expands), wp-112 (booking state machine), wp-115 (settlement and the merchant-of-record gap), wp-113 (event logging), wp-130 (metrics rules), wp-140, wp-141 (open questions), wp-150 (house rules for all written output).

## WHAT THE WALLET ENGINE IS

The module that defines how employee benefits are allocated, tracked, consumed and settled across the platform while keeping the ecosystem closed-loop. Scope:

Entitlement calculation. Wallet architecture. Benefit pools (Pool 1 employee flexi, Pool 2 employer-funded). Ledger design with states load, hold, capture, release, refund, expire. Multi-pool prioritization. Balance management. Entitlement-side eligibility rules. Expiry policies. Reversals and cancellations. Closed-loop enforcement. Redemption lifecycle. Settlement workflow. Financial reconciliation. Wallet APIs. Audit logs. Edge cases (mid-year joiners, grade changes, policy changes, leavers, transfers). Benefit consumption rules.

Its outputs are consumed by: Employer Platform, Employee Platform, Marketplace, Benefits Intelligence, Platform Architecture, Commercial Operations.

## HARD CONSTRAINTS — VIOLATING ANY OF THESE FAILS THE TASK

1. **Closed-loop is architectural.** Value is spendable only inside the WorkPerks catalogue. No cash-out, no transfer to a third party, no fungibility, no peer-to-peer movement. This must be impossible in the data model, not blocked by a config flag. (wp-032)
2. **No breakage, no float.** Pool 1 unused value sweeps to the employer at financial year end and is taxed to the employee. Pool 2 unused value returns to the employer and is reported as our miss. Neither is ever revenue. The ledger must make the return path a first-class flow, not an afterthought. (wp-033, wp-092, wp-130 rule 2)
3. **The employee never sees a payment screen for pool value.** No checkout, no price confirmation styled as payment, no wallet top-up by the employee. (wp-042)
4. **No card, no payment instrument.** Any design element that resembles issuing a stored-value instrument to the employee is out of scope. (wp-002)
5. **A no-show is a fulfilment failure, not a claim.** It must never silently consume balance. The default on any ambiguous booking outcome is release, not capture. (wp-111)
6. **Assume batch, not API.** Entitlement arrives as SFTP or scheduled CSV from payroll. Design for stale data as the normal case: every balance carries an as-of timestamp and a freshness state. API feeds are an upgrade path, not the baseline. (wp-085)
7. **Log every ledger event from day one** even though nothing consumes the log in v1. Impressions and taps belong to T5; your job is every state transition on every ledger entry, immutable, with actor, timestamp, reason code and correlation id. (wp-113, wp-115)
8. **The denominator is always everyone eligible**, never active users, in any metric this module emits. (wp-130 rule 1)

## PROPOSED-NOT-SETTLED — IMPLEMENT AS CONFIGURABLE DEFAULTS

- Multi-pool priority: Pool 1 pays first (it is the employee's own money and it expires). Implement as a per-employer, per-category rule with this default. Label it PROPOSED in every artifact. (wp-111)
- Hold duration and auto-release policy: no number exists in the pack. Propose a default, label it ASSUMPTION, and make it configurable per supplier confirmation channel (API, portal, WhatsApp, email). Manual channels are the majority at launch. (wp-112)

## KNOWN GAPS — DESIGN AROUND, NEVER RESOLVE

- **Merchant of record** for a Pool 1 purchase invoiced to an employer is unresolved and determines GST on both legs. The ledger must work under either answer: model GST as metadata on settlement entries, not as logic baked into the posting rules. Flag every place the answer changes behaviour. (wp-115, wp-140 q5-q6)
- **Tax counsel on Pool 2 architecture** has not come back. Note it as a gate on go-live wherever relevant.
- Whether payroll platforms expose flexi declarations via API is untested. Batch-first covers this.

## HOUSE RULES FOR EVERYTHING YOU WRITE (wp-150)

Plain words over jargon. Short sentences. No em-dashes in prose, use commas or full stops. Never invent a number. Label every figure sourced, derived, assumed or proposed. Do not present WorkPerks as having customers, revenue or a live product, it has none. Avoid the words seamless, holistic, revolutionise, game-changing.

---

# THE WORKFLOW

Work through the phases in order. At each **CHECKPOINT**, stop, present the artifact, list every decision you made and every question you could not answer, and wait for my approval before continuing. Keep a running file `DECISIONS.md` that logs every design decision with its confidence label, and a running file `OPEN-QUESTIONS.md` that accumulates everything unresolved. Update both in every phase.

## PHASE 0 — CONTEXT INGESTION AND SCOPE CONTRACT

1. Read the full context pack. Produce `00-scope-contract.md`:
   - One-paragraph statement of what the wallet engine is and is not.
   - Explicit IN list and OUT list. OUT must include: access-side eligibility (which SKUs a person may see, that is catalogue T3), the booking state machine itself (T4, you consume its events), recommendation ranking (T5, you feed it signals), supplier rate cards and payables scheduling policy (T9 owns the cycle, you own the ledger entries it reads).
   - The four boundary seams, one short section each: wallet vs catalogue on eligibility, wallet vs booking on holds and reversals, wallet vs settlement on merchant of record, wallet vs intelligence on signals. For each seam state what crosses it, in which direction, and who owns the decision.
   - Every constraint from the HARD CONSTRAINTS list restated in your own words, so I can verify you understood them.

**CHECKPOINT 0.** Do not proceed until the scope contract is approved.

## PHASE 1 — DOMAIN MODEL AND GLOSSARY

2. Produce `01-domain-model.md`:
   - Glossary: employer, employee, grade band, benefit head, pool, entitlement, wallet, ledger account, ledger entry, hold, capture, release, refund, expiry, sweep, return, booking reference, settlement batch, reconciliation break. One plain-sentence definition each. These words must be used consistently in every later artifact.
   - Entity relationship description in prose plus a Mermaid ER diagram: Employer, Employee, BenefitHead, PoolConfig, Entitlement, Wallet, LedgerAccount, LedgerEntry, Hold, BookingRef (external), SettlementBatch, AuditEvent.
   - The pool model: Pool 1 is per-head (gym head and LTA head are separate sub-balances with separate tax rules per R2), Pool 2 is per-employer-category-budget by grade band. State clearly that a "wallet balance" shown to an employee is a computed view over sub-balances, never a single fungible number, because fungibility across heads breaks the tax position.
   - Multi-tenancy: every entity keyed by employer, hard isolation, per wp-115 T10.

**CHECKPOINT 1.**

## PHASE 2 — LEDGER SPECIFICATION

3. Produce `02-ledger-spec.md`. This is the core artifact.
   - Double-entry design: chart of accounts (per-employee per-head wallet accounts, employer funding accounts, supplier payable accounts, expiry/sweep clearing accounts, refund clearing accounts). Every movement is a balanced entry pair. Show the posting for each of: load, hold, capture, release, refund, expire-sweep (Pool 1), expire-return (Pool 2).
   - Hold semantics: a hold reduces available balance but not ledger balance. Define available = balance minus active holds. A hold references exactly one booking. Holds have a TTL by supplier channel (your ASSUMPTION defaults from above). Auto-release on TTL expiry with a reason code.
   - Immutability: entries are append-only. Corrections are reversing entries, never edits. Every entry carries: id, employer id, employee id, head/pool, amount, currency (INR only, state it), state, cause (booking id, feed id, policy id), actor (system, ops user, feed), timestamp, correlation id, previous-entry hash if you choose a hash chain (label hash chain as your proposal).
   - Idempotency: every external trigger (payroll feed row, booking event, settlement confirmation) carries an idempotency key; define replay behaviour.
   - Concurrency: two simultaneous bookings against one balance. Specify the rule (serialize per wallet account, reject the second if available balance is insufficient) and the failure the employee-facing API returns.
   - Invariants, numbered, testable: sum of entries per account equals balance; available never negative; no entry without a cause; captured value must trace to a delivered booking; a hold can only move to capture or release; closed-loop invariant stated as "no posting rule exists whose credit side is outside the chart of accounts."

**CHECKPOINT 2.**

## PHASE 3 — ENTITLEMENT ENGINE

4. Produce `03-entitlement-spec.md`:
   - Inputs: payroll batch file (declared flexi heads, amount per head, amount consumed), HRMS batch (grade band, location, department, joiner/mover/leaver, tenure), employer Pool 2 config (per grade band per category, effective-dated).
   - File pipeline: SFTP drop, schema validation, quarantine on failure, row-level error report back to the employer, reconcile job proving headcount and entitlement match source of truth (wp-110 done-when). Define the file schemas yourself as PROPOSED, with one sample row each.
   - Freshness model: every entitlement carries as-of date. Define states fresh, stale, expired-feed, and what each surface shows in each state. The employer's live ROI claim softens when the feed is stale, say exactly how the dashboard should label it.
   - Effective dating: mid-year joiner (pro-rata or full, propose a default per pool and label it), mid-cycle grade change (Pool 2 budget changes, define whether delta applies immediately or next cycle, propose and label), leaver (freeze wallet on leaver event, define what happens to active holds and confirmed future bookings), transfer between cities (geo changes what is bookable but not the balance, note the seam with T3).
   - Policy change mid-cycle: employer edits Pool 2 config with money already spent. Rule: never claw back captured value, apply new config to remaining balance only, log a policy-change ledger annotation.
   - Conflict rule: payroll and HRMS disagree on headcount. Payroll wins for entitlement, HRMS wins for cohort, every mismatch lands on an ops exception queue. (Consistent with wp-080: payroll is mandatory, HRMS is P1.)

**CHECKPOINT 3.**

## PHASE 4 — REDEMPTION LIFECYCLE AND STATE MACHINES

5. Produce `04-redemption-lifecycle.md`:
   - Map the T4 booking states (requested, held, confirmed, delivered, settled, with branches cancelled, failed, no-show) to ledger actions. One table: booking event in, ledger action out, reason code.
   - Multi-pool split payment: a booking claimable from both pools, and a booking exceeding total wallet value where the remainder is employee-funded through the marketplace. Define the split algorithm (priority order, then per-head caps, then employee-funded remainder), and state clearly that the employee-funded leg is outside the wallet ledger, the wallet only records its own portion. The marketplace seam gets category commission context from wp-090, do not redesign it.
   - Reversal matrix: cancel before confirmation, cancel after confirmation within policy, cancel outside policy, supplier-initiated cancel, no-show, partial delivery (a 6-session pack, 2 delivered), quality make-good (wp-112 automatic re-issue). For each: ledger action, who bears the cost, what the employee sees. Where the pack has no answer (cancellation windows, partial delivery), propose defaults and label them.
   - Expiry journeys: Pool 1 FY-end sweep and Pool 2 return, each as a timeline with advance-warning jobs (propose T-60, T-30, T-7 as ASSUMPTION), a freeze window if needed, the sweep posting, and the report line to the employer. The urgency signal feeds T5, define the exact fields you expose for it (unused amount, days to expiry, per head).
   - Mermaid state diagrams for: hold lifecycle, entitlement record lifecycle, expiry timeline.

**CHECKPOINT 4.**

## PHASE 5 — SETTLEMENT AND RECONCILIATION

6. Produce `05-settlement-reconciliation.md`:
   - Settlement view from the ledger: captured entries grouped into supplier settlement batches. You define the batch data model and its states (open, cut, approved, paid, disputed); the payment cycle policy itself belongs to T9 and commercial, note it as a dependency.
   - Employer reconciliation: wallet loads vs funding received, one report spec.
   - GST as metadata: tax fields on settlement entries (rate, treatment, MoR flag) with the values left TBD pending the merchant-of-record answer and the sec 17(5) input credit position. List every behaviour that changes when those answers land.
   - Reconciliation breaks: define break types (feed vs ledger, ledger vs settlement, settlement vs bank), an exceptions queue, and the rule that breaks block the affected batch, not the whole system.
   - Audit: the immutable event log spec, retention aligned to DPDP obligations noted in wp-115 (health-linked consumption is sensitive personal data, so consumption records need the same protection class, flag this to Platform Architecture rather than designing DPDP compliance yourself).

**CHECKPOINT 5.**

## PHASE 6 — API CONTRACTS

7. Produce `06-api-contracts.md` plus an OpenAPI 3.1 YAML file `wallet-api.yaml`:
   - Consumer-by-consumer, define only what each needs:
     - Employee Platform: GET balance (computed view, per pool per head, with freshness state), GET affordability for a SKU (which pools cover it and the split preview), POST hold (idempotent, returns hold id or insufficient-balance error), booking-event webhook consumption is internal.
     - Employer Platform: GET utilisation against everyone eligible, GET depleting balance time series, GET unused-as-our-miss report, POST Pool 2 config (effective-dated).
     - Marketplace: GET SKU pool-eligibility and split point.
     - Benefits Intelligence: event stream contract (schema of the ledger event log), GET urgency signals.
     - Commercial Operations: GET captured value by category and employer.
   - For every endpoint: auth context (which role, which tenant), request, response, error catalogue, idempotency behaviour, and the invariant it must never violate (e.g. no endpoint exists that debits a wallet to an external destination, this is the closed-loop enforcement made visible in the API surface).
   - Explicitly list the endpoints that must NOT exist: transfer, cash-out, employee top-up, balance edit. Write them down as forbidden so no future sprint adds them casually.

**CHECKPOINT 6.**

## PHASE 7 — EDGE CASE MATRIX AND TEST PLAN

8. Produce `07-edge-cases-tests.md`:
   - A single matrix, one row per edge case, columns: scenario, trigger, expected ledger outcome, expected surface behaviour, source record or label if proposed. Cover at minimum: mid-year joiner, mid-year leaver with active hold, mid-year leaver with confirmed future booking, grade change up and down mid-cycle, policy change with spend already captured, duplicate payroll feed file, corrected payroll feed file (restated amounts), feed missing an employee who has a balance, two bookings racing one balance, hold TTL expiry, supplier confirms after auto-release, no-show, partial delivery, supplier cancel after capture, refund after FY-end sweep (the ugly one, propose a rule and label it), employer funding arrives short of config, FY boundary booking (held before sweep, delivered after).
   - Property-based test list for the ledger invariants from Phase 2.
   - A simulation script spec: generate N employees, run a synthetic year of feeds, bookings, cancellations and expiry, assert every invariant at every step.

**CHECKPOINT 7.**

## PHASE 8 — SELF-REVIEW AND HANDOFF PACK

9. Re-read the context pack end to end. Produce `08-review.md`: every place an artifact contradicts the pack, every HARD CONSTRAINT with a pointer to where it is enforced, every PROPOSED and ASSUMPTION decision in one table for stakeholder sign-off, and the final `OPEN-QUESTIONS.md` grouped by who can answer it (tax counsel, Bajaj Health internal, payroll vendor research R1/R4, product owner).
10. Produce `09-handoff-summary.md`: two pages max, plain language, for a stakeholder who will not read the rest. What the wallet engine does, the five biggest decisions taken, the three biggest risks, what is blocked on whom.

**CHECKPOINT 8 — FINAL.**

## OPTIONAL PHASE 9 — REFERENCE IMPLEMENTATION (only if I say "build it")

TypeScript, single package, no framework: the ledger core (posting rules, invariants, idempotency), the entitlement calculator, and the simulation from Phase 7 as executable tests. In-memory store behind a repository interface. No UI, no HTTP server, the point is to prove the posting rules and invariants execute, not to ship a service.

## WORKING RULES FOR THE AGENT

- One phase per response cycle. Never skip a checkpoint. Never merge phases to save time.
- If a phase surfaces a decision that changes an earlier artifact, stop, state the change, update the earlier artifact and DECISIONS.md, then continue.
- Prefer tables and numbered invariants over prose walls. Mermaid for every state machine and ER diagram.
- Every figure and default you introduce gets a label: SOURCED (with wp-id), DERIVED, ASSUMPTION, or PROPOSED. Unlabelled numbers are a defect.
- If I ask a question mid-phase, answer it, then return to the phase. Do not restart.
- If anything in this prompt conflicts with the context pack, the context pack wins, and tell me about the conflict.
