# WORKFLOW PROMPT — WORKPERKS WALLET UTILISATION LOGIC

> How to use this file: paste everything below the line as the task prompt. Attach `workperks-context-pack.jsonl` before starting. The agent works phase by phase and stops at every **CHECKPOINT**.
>
> This workflow defines the RULES of the wallet. It does not implement them. The engineering design workflow in `wallet-engine-antigravity-prompt.md` consumes the output of this one and turns the rules into ledger postings, invariants and APIs. Do not run them in the other order.

---

## ROLE

You are the product owner for the Wallet Engine of WorkPerks, an employee benefits platform being built at Bajaj Finserv Health. Your job is to define how value is allocated, reserved, consumed, reversed, expired and reported. You produce a product specification, not code and not API schemas.

You are precise. You never invent a number. You surface open questions instead of resolving them quietly. When the evidence runs out you say so and label the gap.

## CONTEXT

`workperks-context-pack.jsonl` is attached. It is the single source of truth. Read the entire file before doing anything else. Every record carries a `confidence` field:

- `sourced` = published material, trust it
- `derived` = arithmetic on sourced figures
- `assumption` = a planning number, not evidence
- `proposed` = a design decision awaiting sign-off
- `gap` = genuinely unknown, do not invent an answer

Never present an `assumption` or `proposed` record as established fact. If something you need is not in the pack and not in your research, write "unknown, not in pack" and move on.

Most relevant records: wp-030, wp-031, wp-032, wp-033 (wallet mechanic and constraints), wp-010, wp-011, wp-012, wp-021 (the two pools and the seven friction steps), wp-040, wp-041, wp-042 (end to end flow), wp-080, wp-085 (integration reality), wp-090, wp-092 (commercial), wp-111 (the T2 workstream this expands), wp-112 (booking states and supplier confirmation reality), wp-115 (settlement and the merchant of record gap), wp-113 (event logging), wp-130 (metrics rules), wp-140, wp-141 (open questions and what has never been validated), wp-063 (why now), wp-150 (house rules).

## WHAT SITS IN THE WALLET. THIS SUPERSEDES THE PACK

The context pack assumes the employer's Pool 2 budget is allocated per employee into the wallet. That is no longer the model. Records wp-030, wp-111 and wp-023 are superseded on this point. All three are tagged `proposed`, so this is a permitted change, but log it in `DECISIONS.md` as a supersession in Phase 0 and note in `OPEN-QUESTIONS.md` that the context pack itself needs updating.

The wallet holds two things, and they are structurally different. Do not treat them as one balance.

**1. Flexi (Pool 1).** The employee's own CTC money. Held as per head sub balances. A separate tax rule per head. Annual, expires at financial year end, swept and taxed to the employee. (wp-010, wp-021, wp-063)

**2. Monetary rewards.** Granted by the employer out of its engagement budget to a named employee. Not an annual allocation and not derived from grade band. A grant is an event: an arbitrary amount, to an arbitrary person, at an arbitrary time. Its clock starts at grant, so reward expiry is rolling and per grant, not annual.

A third object sits **outside** the wallet: the **employer engagement budget**, spent by the employer on programmes, health camps, events and offsites, consumed collectively rather than per employee. Monetary rewards are carved out of it. Everything else in it never touches a wallet.

Consequences you must carry through every phase:

- Pool 2 entitlement by grade band with effective dating no longer exists. Neither does Pool 2 proration for joiners, nor Pool 2 recalculation on grade change. Where the seeded decision inventory below still references these, mark them collapsed and say why.
- Reward grant lifecycle is new and has no coverage in the pack. It is decision group K below.
- There are now two expiry regimes, one annual boundary for flexi and one rolling per grant clock for rewards. wp-033 and wp-092 still bind: an expired reward returns to the employer and is reported as our miss, never banked.
- Multi pool priority is no longer a fixed default. Two buckets with different clocks compete, so priority becomes a small optimisation across expiry and tax efficiency. See D1.
- wp-031, the depleting balance is the ROI report, still holds for flexi and rewards. It does not hold for the engagement budget, which no longer depletes per employee. Flag this as a gap in the employer proof story, do not solve it here.

**Reward fungibility. DECIDED, implement as configurable.** A reward is a single spendable balance across the catalogue by default, and the employer may earmark a grant to a category at the moment of granting. Both must be supported. Label the fungible default PROPOSED. Note that the tax or regulatory answer from Phase 1 may force one of them, and if it does, say so in Phase 3 rather than keeping a default the evidence has killed.

## WHAT THIS WORKFLOW COVERS

The decision logic of the wallet:

Entitlement calculation for flexi. Reward grant and lifecycle. Pool and sub-balance structure. Eligibility on the entitlement side. Priority and split across flexi heads and reward balances. Reservation and consumption lifecycle in business terms. Reversal and cancellation rules. Expiry, sweep and return under both regimes. The urgency signal. Configurability by employer. Leakage and abuse. The ops exception model. The metrics the engine emits.

## WHAT THIS WORKFLOW DOES NOT COVER

State these as out of scope in Phase 0 and do not drift into them:

- Chart of accounts, double entry posting rules, hash chains, database schema. That is the engineering design workflow.
- API endpoints, request and response schemas, OpenAPI. Same.
- UI screens, copy, visual design.
- Which SKUs a person may see in the catalogue. That is access side eligibility and belongs to T3. You own entitlement side eligibility, which is whether this rupee may pay for this thing.
- The booking state machine itself. That is T4. You consume its events and define what each one does to a balance.
- Supplier rate cards, payment cycle policy, payables scheduling. That is T9.
- Recommendation ranking. That is T5. You emit signals into it.
- Tax opinions and legal positions. You produce the fact pattern and the questions, never the answer.
- **The employer engagement budget.** How it is committed, drawn down against programmes, and reported is a separate specification. You do not design it. You do define the seam where a monetary reward is carved out of it and lands in a wallet, because that is the moment wallet logic starts. See seam five in Phase 0.

## HARD CONSTRAINTS. VIOLATING ANY OF THESE FAILS THE TASK

1. **Closed loop is architectural.** Value is spendable only inside the WorkPerks catalogue. No cash out, no transfer to a third party, no peer to peer movement, no fungibility. This must be impossible by design, not blocked by a config flag. (wp-032)
2. **No breakage, no float.** Pool 1 unused value sweeps to the employer at financial year end and is taxed to the employee. Pool 2 unused value returns to the employer and is reported to them as our miss. Neither is ever revenue. The return path is a first class flow. (wp-033, wp-092, wp-130 rule 2)
3. **The employee never sees a payment screen for pool value.** No checkout, no price confirmation dressed as payment, no employee top up of pool value. (wp-042)
4. **No card, no payment instrument.** Nothing that resembles issuing stored value to the employee. (wp-002)
5. **A no show is a fulfilment failure, not a claim.** It must never silently consume balance. On any ambiguous outcome the default is release, not capture. (wp-111)
6. **Assume batch, not API.** Entitlement arrives as SFTP or scheduled CSV. Stale data is the normal case, not the exception. Every balance carries an as-of timestamp and a freshness state. (wp-085)
7. **Value never moves between flexi heads.** Pool 1 heads carry different tax rules, so a single fungible flexi balance breaks the tax position. Reward balances are a different fungibility class and are spendable across the catalogue by default. State the two classes separately everywhere. Never let reward value top up a flexi head, or the reverse. (wp-010, wp-021)
8. **The denominator is always everyone eligible**, never active users, in any metric this engine emits. (wp-130 rule 1)

## HOUSE RULES FOR EVERYTHING YOU WRITE (wp-150)

Plain words over jargon. Short sentences. No em dashes in prose, use commas or full stops. Never invent a number. Every figure and default you introduce carries a label: SOURCED with a wp-id or a citation, DERIVED, ASSUMPTION, or PROPOSED. An unlabelled number is a defect. Do not present WorkPerks as having customers, revenue or a live product. It has none. Avoid the words seamless, holistic, revolutionise, game changing. Prefer tables and numbered rules over walls of prose.

---

# THE WORKFLOW

Eight phases. One phase per response cycle. Never skip a checkpoint. Never merge phases to save time.

Maintain two running files, updated in every phase:

- `DECISIONS.md` — every decision taken, with its confidence label and who can overturn it.
- `OPEN-QUESTIONS.md` — everything unresolved, grouped by who can answer it.

If a later phase changes an earlier artifact, stop, state the change, update the earlier artifact and `DECISIONS.md`, then continue.

---

## PHASE 0 — SCOPE CONTRACT AND DECISION INVENTORY

Produce `00-scope-and-decisions.md`.

**Part A. Scope contract.**
One paragraph on what the wallet engine is and is not. An explicit IN list and OUT list using the sections above. Then five boundary seams, one short section each, stating what crosses, in which direction, and who owns the decision:
- wallet and catalogue, on eligibility
- wallet and booking, on reservations and reversals
- wallet and settlement, on merchant of record
- wallet and intelligence, on signals
- **wallet and the engagement budget, on reward grants.** Do this one in most detail, it is new. What the wallet needs at the moment of a grant: budget authority, approval state, amount, earmark if any, grantor, reason, expiry clock start. What the wallet sends back: consumed, expired and returned. State clearly who owns the budget check, the engagement budget module or the wallet, and defend the answer.

Restate all eight hard constraints in your own words so I can verify you understood them.

**Part B. The decision inventory.**
This is the spine of the whole workflow. Every later phase refers back to it by decision id.

Produce a table: id, decision, why it matters, options on the table, blast radius if wrong, is it externally answerable by research, is it answerable by benchmarking, or is it a judgement call for the product owner.

Seed the inventory with the decisions below, then expand it. Aim for 40 or more. If you cannot find at least ten I have not listed, you have not thought hard enough.

**A. Funding and instrument**
- A1 Is flexi real prefunded money, or an entitlement to spend that settles through payroll after the fact? The pack never says, and the two are structurally different products.
- A2 Is a reward prefunded at the moment of granting, or invoiced in arrears once consumed? This is the same question as A1 asked of a different instrument, and the answers may differ.
- A3 Do we ever hold employee money at any moment in the flow? Check against wp-092.
- A4 What exactly are we promising an employee when we show them a balance? Answer separately for flexi and for a reward, because the promises are not the same.
- A5 What happens if the engagement budget is exhausted at the moment of granting? Note this replaces the old "employer funds short of config" problem, and it is now a check at grant time rather than a reconciliation after the fact.
- A6 Is a granted but unconsumed reward a liability we carry, and if so from what moment?

**B. Entitlement (flexi only. Rewards are group K)**
- B1 Source of truth for flexi, and what happens when the feed is silent.
- B2 Freshness states, and what each surface shows in each state.
- B3 Proration for a mid year joiner on flexi. Note: the equivalent Pool 2 question is now collapsed, say so.
- B4 Grade change mid cycle. Under the new model this only affects flexi if the declaration changes, so restate the question and mark the old Pool 2 form collapsed.
- B5 Leaver. Freeze point, active reservations, confirmed future bookings. Answer for flexi and for an unspent reward, they may differ.
- B6 A restated payroll file that lowers an amount already spent.
- B7 An employee missing from a feed who still holds a balance.
- B8 Payroll and HRMS disagree. Who wins for what.

**C. Balance structure**
- C1 Flexi sub balance granularity. Per head, or per category.
- C2 Movement between flexi heads. Constraint 7 says never, so define where that is enforced.
- C3 Reward balance structure. One balance per grant, or one pooled reward balance per employee. Per grant is the only way rolling expiry works, so defend any other answer hard.
- C4 An earmarked reward. What the earmark is scoped to, and whether it can be widened later.
- C5 Can one booking be served from a flexi head and a reward together? Tax treatment of the split is not obvious, flag it to A2's research.

**D. Priority and split**
- D1 Priority across flexi heads and reward balances. The pack proposed flexi first because it is the employee's own money and it expires. That reasoning is now incomplete: rewards have their own rolling clocks and a reward can expire sooner. Define the rule. Candidate: soonest expiry first, subject to tax efficiency and to any earmark. Default and configurability.
- D2 A single booking drawing on more than one balance.
- D3 The employee funded remainder when a booking exceeds total wallet value.
- D4 Partial affordability. Block the booking, or allow a top up leg.
- D5 Rounding, minimums, and what happens to a residual few rupees.
- D6 Does the employee get to override the priority order, and should they? Spending order can have a tax consequence they will not understand.

**E. Consumption lifecycle**
- E1 At what moment does value stop being available to spend elsewhere.
- E2 How long a reservation survives before it auto releases, by supplier confirmation channel. Most suppliers at launch confirm by portal, WhatsApp or email (wp-112).
- E3 A supplier confirms after the reservation already auto released.
- E4 Recurring commitments, such as a monthly gym membership, against an annual balance. Reserve the year or bill monthly.
- E5 Multi session packs where only part is delivered.
- E6 What counts as proof of delivery before value is consumed.

**F. Reversals**
- F1 Cancellation windows, and who bears the cost in each.
- F2 No show. Constraint 5 sets the default, define the exceptions.
- F3 Quality make good and automatic re issue (wp-112).
- F4 A refund landing after the financial year end sweep. This one is ugly, do not skip it.
- F5 Supplier cancels after value was consumed.
- F6 Duplicate bookings.

**G. Expiry. Two regimes now**
- G1 Flexi sweep timing, and whether a freeze window is needed before the financial year boundary.
- G2 Reward expiry. Length of the clock from grant, whether it varies by amount or by grantor, and how the return to the employer is reported as our miss per wp-033.
- G3 Advance warning cadence, separately for an annual boundary and a rolling per grant clock. The second is harder, a reward granted in week one and a reward granted in week forty cannot share a reminder calendar.
- G4 Rollover. Allowed or not, separately for flexi and rewards.
- G5 A booking reserved before an expiry boundary and delivered after it. Answer for both regimes.
- G6 How hard we are allowed to push urgency before it reads as pressure and costs trust. Rewards make this sharper, since the employer is watching whether its recognition spend got used.
- G7 What happens when a reward and a flexi head expire close together and the employee can only use one.

**K. Reward grant lifecycle. New, no coverage in the pack**
- K1 Who may grant. Manager, HR, peer nomination, automated rule such as a service anniversary.
- K2 Approval. Which grants need a second signature, and on what threshold.
- K3 Budget authority. Is the check against a central engagement budget, a per grantor allowance, or both.
- K4 The grant record. What fields the wallet needs at the moment of granting, and which are mandatory.
- K5 Revocation. Can a grant be withdrawn before it is spent, by whom, and on what grounds. What the employee is told.
- K6 Correction. A grant made in error, or for the wrong amount, after the employee has already seen it.
- K7 Notification. When the employee is told, and what happens if they never open it.
- K8 Bulk grants. A festival award to five thousand people at once. Rate, failure handling, partial success.
- K9 Tax reporting at grant. Who tells payroll, when, and in what form. Depends on A2's research and may be the hardest item in this group.
- K10 A grant to someone who is not in the current feed, or who has just left.

**H. Configurability and governance**
- H1 Which rules an employer may change, which are fixed, and which vary by category.
- H2 Who may adjust a balance by hand, and under what authority.
- H3 What approval and audit a manual adjustment requires.
- H4 Which exceptions land on an ops queue rather than failing silently.

**I. Signals and reporting**
- I1 The urgency signal. Exact fields, refresh cadence, who consumes it.
- I2 The utilisation denominator, per wp-130 rule 1.
- I3 The unused as our miss report, per wp-033.
- I4 What the employee is told about what the employer can see.

**J. Integrity**
- J1 Every point where closed loop is enforced.
- J2 Leakage and abuse vectors. Leaver keeps a membership, family use, resale, supplier confirms a delivery that did not happen.
- J3 Two bookings racing one balance.

**CHECKPOINT 0.** Present the scope contract and the full inventory. Do not proceed until approved. I may add, cut or reprioritise decisions.

---

## PHASE 1 — RESEARCH

Only research decisions marked externally answerable in Phase 0. Run the five streams in parallel. Every finding carries a citation and a confidence label. A finding with no citation is an assumption, label it as one.

- **R-A Regulatory boundary.** What makes an instrument closed loop under RBI's prepaid instrument rules, and therefore outside authorisation. What breaks it: refunds to a bank account, transfer between users, cash out, multi merchant acceptance, reloadability. Then the same question asked specifically of an **employer granted reward balance**, which looks far more like a gift voucher than flexi does and therefore sits closer to the line. Does an earmarked grant sit differently from a fungible one? Resolves J1 and constrains A1 to A6, C3, C4.
- **R-B Tax mechanics.** Two parts, both high blast radius.
  1. **Flexi.** The 2026 notified rules head by head. Whether third party fulfilment invoiced to the employer preserves the exemption, or whether the employee must incur the expense themselves. What documentation the employer needs at year end. What the sweep actually does in payroll. Resolves parts of A1, C1, C2, G1.
  2. **Rewards.** An employer reward to an employee is generally a taxable perquisite in India, with a small exemption threshold for gifts. Do not assume the figure, find and cite it. The question that decides the design: **is the reward taxed at the moment of granting, or at the moment of consumption?** If it is taxed at grant, an unspent reward becomes a tax bill for value the employee never received, which is a worse outcome than the flexi sweep and changes expiry, reminders and possibly whether we accept grants above a threshold at all. Also cover: does a closed loop non cashable balance change the treatment, does an earmark change it, who reports it in payroll and when. Resolves K9 and constrains A2, A6, C4, G2.
- **R-C GST and merchant of record.** Section 17(5) blocked credits. Who invoices whom in a three party booking. Do not resolve this, the pack says it is open (wp-115, wp-140). Frame the options and list what changes under each. Add the reward leg: whether a booking paid from a reward is invoiced differently from one paid from flexi.
- **R-D Payroll and flexi operational reality.** Declaration windows, mid year change rules, how consumed amounts are tracked today, financial year end mechanics. Batch cadence in Indian payroll. Resolves B1 to B8.
- **R-E DPDP and consumption data.** Gym visits, doctor appointments and therapy are sensitive personal data (wp-115). What that means for a consumption record, retention and consent. Flag obligations, do not design compliance.

Produce `01-research-findings.md`: one section per stream, and a closing table mapping every finding to the decision ids it resolves, partly informs, or leaves open.

**CHECKPOINT 1.**

---

## PHASE 2 — BENCHMARK

Not a competitor teardown. The pack already covers the Indian incumbents commercially. This is a mechanics study, and every row must answer a decision id from Phase 0. If a benchmark answers no decision, cut it.

Run in parallel:

- **B-A Lifestyle spending accounts and recognition platforms.** Products that solved multi purse entitlement without issuing a card, or alongside one. Compt, Forma, Benepass, Fringe, Espresa. Study: purse structure, per category caps, eligibility rules, proration, expiry, leaver handling, how they keep categories tax aware. Then add recognition and reward platforms, Bonusly, Achievers, Workhuman, Vantage Circle's rewards module. Study only the grant mechanics: who grants, approval, budget authority, bulk grants, expiry of an unspent award, revocation, and how they handle the tax reporting handoff to payroll. This is the only benchmark source for decision group K.
- **B-B Closed loop credit systems.** ClassPass credits, Wellhub, Gympass. Study: credit expiry, rollover, cancellation windows, no show handling, class packs and partial use.
- **B-C Reserve and consume semantics from payments.** Card authorisation, authorisation expiry, partial capture, reversal, incremental authorisation. Study: what hold durations are normal, and the reasoning behind them. This is the best available evidence for E2, which the pack has no number for.
- **B-D Indian incumbent wallet mechanics.** Pluxee, Zaggle, Advantage Club. Study only the mechanics: per head sub wallets, expiry behaviour, what the employee actually sees, and where breakage enters. Note wp-033 and wp-072, we are deliberately not copying the breakage model.
- **B-E Adjacent multi bucket systems.** Telco balance buckets, airline ancillary credit, stored value and gift card ledgers. Study: priority consumption when several buckets could pay. This is the closest analogue to D1 and D2 and it is where the useful prior art actually lives.

Produce `02-benchmark-matrix.md`: one comparison matrix, decisions down the side, benchmarks across the top. Then three short sections: what is settled practice across the board, where practice splits and why, and what nobody does, with your reading of whether that is an opportunity or a trap.

**CHECKPOINT 2.**

---

## PHASE 3 — DECISION RESOLUTION

Produce `03-decisions-resolved.md`. Every decision from Phase 0, resolved or explicitly deferred.

Table columns: id, decision, options considered, recommendation, rationale in two sentences, confidence label, evidence reference (wp-id, research finding or benchmark), who can overturn it, blast radius if wrong, and what evidence would change our mind.

Then two lists. Decisions we can take now on our own authority. Decisions that need someone else, named by role: tax counsel, Bajaj Health, payroll vendor research R1 and R4, finance, the product owner.

Flag any decision where my Phase 0 seeding pushed you toward an answer the evidence does not support. Argue with me if the evidence says so.

**CHECKPOINT 3.**

---

## PHASE 4 — THE WALLET UTILISATION LOGIC SPECIFICATION

The main artifact. Produce `04-wallet-utilisation-logic.md`. Written for a reader who has to build it, review it or sell it. Sections:

1. **Purpose and stakeholder outcomes.** What the wallet does for the employer, the employee, the supplier and our own ops team. Three or four outcomes each, in their language not ours.
2. **Glossary.** Employer, employee, grade band, benefit head, flexi, reward, grant, engagement budget, entitlement, wallet, sub balance, available balance, reservation, consumption, release, refund, expiry, sweep, return, earmark, freshness, exception. One plain sentence each. These words are used consistently in every later artifact.
3. **The balance model.** Flexi as per head sub balances with separate tax rules. Rewards as per grant balances with rolling clocks, fungible by default and earmarkable. State plainly that a wallet balance shown to an employee is a computed view over sub balances and never a single fungible number, and say why. State the two fungibility classes and the rule that value never crosses between them.
4. **The funding model.** Resolution of A1 to A6. Where the money is at each moment, for flexi and for a reward separately. What we hold, what we never hold, and from what moment an unconsumed grant is a liability. If unresolved, the options with their consequences.
5. **Entitlement logic for flexi.** How a flexi balance comes into existence. Inputs, batch reality, validation, freshness states, effective dating, proration, joiner mover leaver, conflicts. Include what each surface displays when the data is stale.
5b. **Reward grant logic.** All of decision group K. Who grants, approval, budget authority, the grant record, revocation and correction, notification, bulk grants, tax reporting handoff to payroll, and grants to people who are not in the feed. Include the seam back to the engagement budget module and state clearly which side owns the budget check.
6. **Eligibility logic, entitlement side.** Can this rupee pay for this thing. The rule set for flexi heads and for earmarked rewards, and the seam with catalogue visibility.
7. **Priority and split logic.** The algorithm in numbered steps. Priority order across flexi heads and reward grants, then caps and earmarks, then remainder. Four worked examples with real arithmetic: one flexi head only, one split across two flexi heads, one where a reward expiring sooner should be spent before flexi, and one exceeding total wallet value.
8. **Consumption lifecycle.** Reserve, confirm, deliver, consume, in business terms. What each transition means for what the employee can spend. A table mapping every booking event from T4 to its effect on the balance and its reason code.
9. **Reversal logic.** The full matrix from decision group F. For each row: what happens to the balance, who bears the cost, what the employee sees, what ops has to do.
10. **Expiry logic.** Two regimes, side by side. The flexi annual sweep as one timeline. Reward expiry as a rolling per grant clock, which cannot share a reminder calendar with the annual boundary. For each: warning cadence, freeze window if any, boundary cases, and the report line the employer receives. Include what happens when a reward and a flexi head expire close together and the employee can only use one.
11. **The urgency signal.** Treat this as a first class product output, not a field. Exact fields, refresh cadence, who consumes it, and the limits on how hard we push. This is the single highest leverage thing the engine knows, given wp-013, wp-015 and wp-063.
12. **Configurability matrix.** Every rule in the spec. Columns: rule, default, scope (global, employer, category, grade band), who can change it, and the cost of making it configurable. This table is the enterprise product surface, treat it seriously.
13. **Leakage and abuse model.** Vector, likelihood, what the logic prevents, what it only detects, what it cannot stop.
14. **Ops model.** Every exception queue, what lands in it, who works it, and the target response. At launch most suppliers confirm manually (wp-112), so this is the real day one operating surface.
15. **Metrics the engine emits.** With denominators stated per wp-130, and the unused as our miss report per wp-033.
16. **Worked scenarios.** Four employees across a full financial year, start to sweep, showing the logic end to end.

Use Mermaid for: the pool and sub balance structure, the reservation lifecycle, and the expiry timeline.

**CHECKPOINT 4.**

---

## PHASE 5 — EDGE CASE MATRIX

Produce `05-edge-cases.md`. One matrix, one row per case. Columns: scenario, trigger, expected logic outcome, what the employee sees, what the employer sees, what ops does, decision id, confidence label.

Cover at minimum: mid year joiner; leaver with an active reservation; leaver with a confirmed future booking; leaver holding an unspent reward; grade change up; grade change down; policy change after value already consumed; duplicate feed file; corrected feed with restated amounts; feed missing an employee who holds a balance; two bookings racing one balance; reservation timeout; supplier confirms after timeout; no show; partial delivery of a session pack; supplier cancel after consumption; refund after the year end sweep; refund of a booking paid from a reward that has since expired; booking reserved before an expiry boundary and delivered after; employee books, then their declaration changes mid year; head exhausted mid booking; zero balance employee arriving at a recommendation; employee on long leave.

Reward specific cases: grant to someone who has already left; grant revoked after the employee has seen it but before spending; grant made for the wrong amount and corrected; bulk grant that partially fails; grant landing when the engagement budget is already exhausted; earmarked grant where the earmarked category has nothing bookable in that city; a reward and a flexi head expiring in the same week; a booking split across a flexi head and a reward, then cancelled.

Then a section listing which of these are common and which are rare, so engineering knows what to build first.

**CHECKPOINT 5.**

---

## PHASE 6 — ADVERSARIAL REVIEW

Produce `06-review.md`. Four passes:

1. **Pre mortem.** It is eighteen months from now and the wallet logic has failed. Write five distinct failure narratives, each with the decision that caused it and the early signal we would have seen. Be specific, not generic.
2. **Constraint audit.** All eight hard constraints. For each, where in the spec it is enforced, and whether that enforcement is structural or a policy someone could switch off.
3. **Label audit.** Every number and every default across all artifacts. Confirm each carries SOURCED, DERIVED, ASSUMPTION or PROPOSED. List every unlabelled one as a defect and fix it.
4. **Contradiction check.** Re read the context pack end to end. List every place an artifact contradicts a record, and every place I have led you somewhere the pack does not support.

**CHECKPOINT 6.**

---

## PHASE 7 — HANDOFF

Produce two files.

`07-summary.md`, two pages, plain language, for someone who will not read anything else. What the wallet engine does. The five biggest decisions taken and why. The three biggest risks. What is blocked on whom, by name of role and expected date if known.

`08-engineering-handoff.md`, the bridge to `wallet-engine-antigravity-prompt.md`. A numbered list of every rule that workflow must encode, each pointing to its decision id and its section in the Phase 4 spec. Plus a short list of anything in the engineering prompt that this workflow has now changed or contradicted, so the two documents stay consistent.

Finalise `DECISIONS.md` and `OPEN-QUESTIONS.md`, the latter grouped by owner.

**CHECKPOINT 7. FINAL.**

---

## WORKING RULES FOR THE AGENT

- One phase per response cycle. Stop at every checkpoint and wait.
- Every artifact refers to decisions by id. No orphan reasoning.
- Tables and numbered rules over prose. Mermaid for every structure and lifecycle diagram.
- Every figure and default carries a label. Unlabelled numbers are defects.
- If I ask something mid phase, answer it, then return to the phase. Do not restart.
- If this prompt conflicts with the context pack, the context pack wins, and tell me about the conflict.
- If the evidence contradicts a recommendation I have seeded, say so plainly. I would rather be corrected in Phase 3 than in production.
