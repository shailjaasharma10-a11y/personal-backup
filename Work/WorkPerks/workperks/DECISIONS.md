# DECISIONS.md — running log

Every design decision made while producing the wallet engine artifacts, with its confidence label. Updated every phase.

## Phase 0

| # | Decision | Label | Basis |
|---|----------|-------|-------|
| D0.1 | Wallet engine's IN scope is entitlement, ledger, expiry, reversals, closed-loop enforcement, event log, and wallet-facing APIs only. | PROPOSED | Scoped from wp-111 workstream definition plus wp-004 principle 5 (modular platform). |
| D0.2 | Four boundary seams defined: catalogue (eligibility), booking (holds/reversals), settlement (merchant of record), intelligence (signals). Ownership assigned per seam. | PROPOSED | Derived from wp-112, wp-113, wp-115 workstream boundaries; not stated explicitly as seams in the pack, so this decomposition is this task's own structuring choice. |
| D0.3 | Settlement seam: wallet hands captured entries to settlement; settlement hands back GST/MoR metadata after the fact. Ledger does not block on the MoR answer. | PROPOSED | wp-115 states MoR is unresolved and GST must be metadata, not baked-in logic. This decision operationalizes that as a seam contract. |
| D0.4 | Intelligence seam is one-way: wallet exposes signals and the event log, intelligence never writes back. | PROPOSED | No record in the pack states this explicitly; inferred from wp-113 (intelligence consumes signals) and the closed-loop principle that only booking/payroll/ops events should mutate the ledger. |

## Phase 1

| # | Decision | Label | Basis |
|---|----------|-------|-------|
| D1.1 | BenefitHead is scoped per employer (employer_id on the entity), not a shared global list. | PROPOSED | Directly follows wp-010: "There is NO statutory list of flexi components: the employer builds the basket." |
| D1.2 | One LedgerAccount per employee per benefit head (Pool 1) or per category (Pool 2), never one account per employee per pool. | PROPOSED | Required by the Phase 1 brief's own instruction that a wallet balance is a computed view over sub-balances, "never a single fungible number, because fungibility across heads breaks the tax position." This is the structural choice that makes that true — merging heads into one account would make it false. |
| D1.3 | Wallet modeled as a computed view, not a persisted entity; it appears in the ER diagram as a query surface over LedgerAccount, not a table. | PROPOSED | Consequence of D1.2 plus wp-030 (no invoicing, balance simply depletes) — there is no separate wallet state to store beyond the sum of its ledger accounts. |
| D1.4 | Entitlement carries as_of_date and freshness_state as first-class fields on every row, not just a system-level flag. | PROPOSED | wp-085 / HARD CONSTRAINT 6: "every balance carries an as-of timestamp and a freshness state." Modeled at the entitlement level because that is where staleness originates (the payroll/HRMS feed), before it propagates to any computed wallet view. |

## Phase 2

| # | Decision | Label | Basis |
|---|----------|-------|-------|
| D2.1 | Five-account chart of accounts: EMPLOYEE_WALLET, EMPLOYER_FUNDING, SUPPLIER_PAYABLE, EXPIRY_CLEARING, REFUND_CLEARING. | PROPOSED | Directly enumerated by the Phase 2 brief's required account list; this document assigns scope (per-employee-per-head, per-employer-per-supplier, etc.) to each. |
| D2.2 | Hold is a memo record, not a debit/credit pair — it never touches settled ledger balance; "available" is computed as ledger balance minus active holds. | PROPOSED | Required to satisfy the brief's own stated rule: "a hold reduces available balance but not ledger balance." This is the specific mechanism chosen to make that true. |
| D2.3 | Expiry (sweep and return) acts on available balance, not raw ledger balance, so an open hold survives FY turnover untouched. | PROPOSED | Not stated in the pack; derived to avoid a contradiction — sweeping raw ledger balance would sweep value reserved for a pending booking, which the pack's own no-silent-capture principle (wp-111) argues against by extension. Directly resolves the "FY boundary booking" edge case named in the master workflow's Phase 7 list. |
| D2.4 | Refund posts to employee immediately via REFUND_CLEARING; the supplier-side funding leg differs depending on whether the settlement batch is still open (SUPPLIER_PAYABLE reversal) or already paid (flagged REFUND_RECOVERY_PENDING for ops). | PROPOSED | No record in the pack specifies this. Chosen so the employee-side promise ("wallet depletes, nothing to chase" — wp-030, wp-042) doesn't get held hostage by settlement-side timing, which is explicitly out of this module's scope (Phase 0 OUT list). |
| D2.5 | No hash-chain on ledger entries for v1; immutability enforced by append-only writes plus the audit event log, not cryptographic chaining. | PROPOSED | The brief left this optional ("if you choose a hash chain"). Declined because no stated threat model in the pack asks for tamper-evidence beyond immutability + audit trail; flagged to Platform Architecture given health-adjacent data is in scope (wp-115). |
| D2.6 | Hold TTL defaults by supplier confirmation channel: API 15 min, portal 4 hr, WhatsApp 24 hr, email 48 hr. | ASSUMPTION | No number exists in the pack (wp-112 names this as a gap explicitly). Proposed as configurable defaults per employer per category per channel, as instructed. |
| D2.7 | WALLET_INSUFFICIENT_AVAILABLE as the specific error code returned when a hold is rejected for insufficient balance under concurrent requests. | PROPOSED | Required by the brief ("Specify... the failure the employee-facing API returns"); not named in the pack, so this is this document's own naming. |

## Phase 3

| # | Decision | Label | Basis |
|---|----------|-------|-------|
| D3.1 | Two-tier schema validation: file-level (quarantine whole file) vs row-level (quarantine only bad rows, load the rest). | PROPOSED | Brief requires both "quarantine on failure" and "row-level error report"; this is the mechanism that satisfies both without discarding good rows over one bad one. |
| D3.2 | Payroll and HRMS file schemas (fields, one sample row each). | PROPOSED | No schema exists anywhere in the pack; invented per the brief's explicit instruction to "define the file schemas yourself as PROPOSED." |
| D3.3 | Freshness thresholds: Fresh ≤35 days, Stale 36–65 days, Expired Feed >65 days, assuming monthly payroll cadence. | ASSUMPTION | No cadence or threshold is sourced. Chosen around a monthly cycle since that's the most common Indian payroll cadence referenced implicitly throughout the pack (e.g. wp-085's "Indian payroll is frequently batch"), not stated as fact. |
| D3.4 | Employee experience is identical across all freshness states; only employer-facing language changes. | PROPOSED | Directly required by wp-042 (employee never chases) applied to a case the pack doesn't explicitly cover — a late employer feed shouldn't become the employee's problem. |
| D3.5 | Pool 1 entitlement takes payroll's declared_amount as final with no independent proration logic in the wallet engine. | PROPOSED | wp-080: "payroll... carries the declared flexi heads and the amount available against each; that is the entitlement." Read literally: payroll's number is the entitlement, not an input to a formula we run ourselves. |
| D3.6 | Pool 2 mid-year joiner: pro-rata by months remaining, rounded to nearest month. | ASSUMPTION | No rule sourced; this is the "propose a default per pool and label it" instruction from the master workflow's Proposed-not-settled section, applied to Pool 2 specifically since Pool 1 needed no such rule (see D3.5). |
| D3.7 | Mid-cycle grade change applies to remaining cycle months immediately, not next cycle. | ASSUMPTION | No rule sourced. Chosen for consistency with the policy-change rule (D3.9) which is explicit in the pack about applying to remaining balance only, immediately. |
| D3.8 | Leaver: new holds blocked immediately; active uncomfirmed holds released immediately; confirmed future bookings get a 30-day grace window before force-release; balance sweeps at the earlier of grace-window-close or next FY/cycle-end. | ASSUMPTION | No leaver-specific hold/booking rule is sourced. The 30-day figure and the "leaver triggers its own expiry, doesn't wait for FY-end" choice are both this document's own proposals. |
| D3.9 | Policy-change adjustment implemented as a single Load-shaped or reverse-Load-shaped entry, capped at current wallet balance on the way down. | PROPOSED | Operationalizes the pack's explicit rule (wp-111 area, master workflow Phase 3 spec) using the Load posting already defined in Phase 2 — no new account type needed. |
| D3.10 | Payroll/HRMS mismatch: Pool 1 loads on payroll presence regardless of HRMS; Pool 2 uses last-known grade band if HRMS is missing, else stays unloaded; every mismatch raises an ops exception. | PROPOSED | Directly implements wp-080's stated priority ("payroll wins for entitlement, HRMS wins for cohort") down to the row level; the "last-known grade band" fallback and permanent ops-queue routing are this document's own mechanism, not sourced. |

## Phase 4

| # | Decision | Label | Basis |
|---|----------|-------|-------|
| D4.1 | Pool 1 pays before Pool 2 in a multi-pool split, implemented as a configurable per-employer, per-category rule with this default. | PROPOSED | Directly named in the master workflow's own Proposed-not-settled section, sourced to wp-111: "Pool 1 pays first (it is the employee's own money and it expires)." First formally logged here since Phase 4 is where the split algorithm is actually specified. |
| D4.2 | Employee-funded remainder never touches the wallet ledger — no LedgerAccount, Hold, or entry for that leg. | PROPOSED | Required to keep constraint 3 (no payment screen for pool value) coherent with a real split-payment flow: the wallet-covered part stays screen-free, the employee-funded part is a normal purchase of the employee's own money, not pool value. Not stated explicitly in the pack but is the only reading consistent with wp-042 and wp-090 together. |
| D4.3 | Cancel-outside-policy and no-show both default to full release with zero invented cancellation fee; a partial-capture mechanism exists but activates only when a real supplier contract specifies a fee. | PROPOSED | HARD CONSTRAINT 5 mandates release as the default on ambiguity, and wp-150 forbids inventing a number. Rather than propose a placeholder fee percentage, this defers the number entirely to future supplier contracts while still designing the mechanism the brief asked for. |
| D4.4 | Partial delivery (multi-session packs) captures proportionally per unit delivered, not in one lump sum at first attendance. | PROPOSED | Not specified in the pack. Chosen to satisfy the "no float" principle (wp-033) at the unit level — capturing the full pack value on first use would create float against the four undelivered sessions. |
| D4.5 | Quality make-good nets to zero wallet impact via a Refund + fresh Capture pair under one correlation_id, so utilisation still counts the session as delivered. | PROPOSED | wp-112 names "automatic re-issue" but not the ledger mechanics. This design was chosen so the north-star utilisation metric (wp-130) isn't distorted by a make-good, while the employee is never charged twice. |
| D4.6 | T-60 / T-30 / T-7 advance-warning cadence for both Pool 1 sweep and Pool 2 return; no freeze window before either cutoff. | ASSUMPTION | Cadence directly proposed by the master workflow's own Phase 4 brief. The no-freeze-window decision is this document's own, justified by the available-balance expiry invariant already established in Phase 2 (D2.3). |
| D4.7 | Cancellation policy window (24 hours pre-slot) and pack validity (90 days from first delivery) proposed as configurable defaults. | ASSUMPTION | No numbers sourced anywhere in the pack; both are needed for the reversal matrix to be concrete rather than abstract, and both are explicitly flagged as unvalidated placeholders. |

## Phase 5

| # | Decision | Label | Basis |
|---|----------|-------|-------|
| D5.1 | SettlementBatch states: Open, Cut, Approved, Paid, with a Disputed branch from Cut or Approved. | PROPOSED | Batch data model and states are explicitly requested by the brief; not sourced from the pack, this document's own design. Cadence and payment terms deliberately left to T9 per the Phase 0 scope contract's OUT list. |
| D5.2 | Employer reconciliation report joins the wallet engine's own Load totals against an externally-tracked "funding received" figure the wallet engine does not itself maintain. | PROPOSED | The wallet engine has no visibility into incoming employer bank transfers; this decision makes that boundary explicit rather than implying the module tracks something it can't see. |
| D5.3 | GST/MoR fields modeled as per-entry metadata (gst_rate, gst_treatment, merchant_of_record, input_credit_eligible), all TBD, with five specific downstream behaviours enumerated as changing once the answer lands. | PROPOSED | Operationalizes wp-115's instruction to "model GST as metadata on settlement entries, not as logic baked into the posting rules" and wp-140's instruction to "flag every place the answer changes behaviour" — the five-item list is this document's own enumeration. |
| D5.4 | Reconciliation breaks are typed into three categories (feed vs ledger, ledger vs settlement, settlement vs bank), each blocking only its own batch or employee record. | PROPOSED | Directly requested by the brief; the specific three-way split and the "blocks only the affected unit" rule are this document's own structuring of it. |
| D5.5 | DPDP retention, consent, deletion and residency are explicitly not designed in this document; flagged to Platform Architecture with the specific inheritance rule that clinical/mental-health/fitness bookings' audit events carry the same sensitivity class as the booking. | PROPOSED | Directly follows the master workflow's own instruction: "flag this to Platform Architecture rather than designing DPDP compliance yourself." |

## Phase 6

| # | Decision | Label | Basis |
|---|----------|-------|-------|
| D6.1 | Amounts are transmitted as decimal strings (`Money` schema), never floats. | PROPOSED | Standard practice for financial APIs to avoid floating-point rounding drift; not stated in the pack, this document's own choice. |
| D6.2 | Two auth schemes: BearerAuth (JWT with tenant + role claims) for Employee/Employer Platform, ServiceAuth (API key/mTLS-style) for internal service-to-service consumers (Marketplace, Intelligence, Commercial Ops, T4 booking events). | PROPOSED | wp-110 specifies SSO via SAML/OIDC for client-facing auth; this document extends that into a concrete two-scheme split since the brief asks for "auth context (which role, which tenant)" per endpoint and internal consumers have no end-user session to carry a role claim. |
| D6.3 | A tenant mismatch always returns FORBIDDEN_TENANT, never a silently filtered result set. | PROPOSED | Operationalizes the multi-tenancy hard-isolation principle from Phase 1 at the API layer specifically — isolation must be visible as a rejection, not an invisible filter that could later be forgotten in one code path. |
| D6.4 | POST /v1/wallet/holds returns a hold_group_id plus one allocation per contributing head, rather than one hold_id per booking. | PROPOSED | Required by the Phase 4 multi-pool split design (one Hold per contributing LedgerAccount); the API needs a single reference T4 can track back to its booking_ref while still exposing the per-head detail underneath. |
| D6.5 | Four endpoints explicitly forbidden and documented as such: transfer, cash-out, employee top-up, balance-edit. | PROPOSED | Directly requested by the brief: "Explicitly list the endpoints that must NOT exist... so no future sprint adds them casually." Each is tied back to a specific hard constraint or invariant already established (closed-loop, no stored-value instrument, funding sources, immutability). |
| D6.6 | The Intelligence event stream is documented as an async contract inline in 06-api-contracts.md, not modeled in the OpenAPI YAML. | PROPOSED | OpenAPI is REST-oriented; a Kafka-style append-only stream doesn't fit that shape without forcing an artificial REST wrapper onto it. |

## Phase 7

| # | Decision | Label | Basis |
|---|----------|-------|-------|
| D7.1 | Corrected payroll feed files (restated amounts under a new file_id) are treated as a fresh declaration posting a capped delta, not as a duplicate and not as a raw second Load. | PROPOSED | Not addressed anywhere in the pack; this document's own resolution, reusing the policy-change posting mechanics from Phase 3 (D3.9) rather than inventing a new posting shape. |
| D7.2 | A feed that omits a previously-balanced employee leaves their balance and as_of_date untouched rather than zeroing or freezing anything. | PROPOSED | Extends the Phase 3 freshness model to a trigger the pack doesn't name explicitly; chosen to avoid punishing an employee for an employer feed's gap, consistent with wp-042. |
| D7.3 | Refund-after-FY-sweep posts into the new fiscal year's wallet account and raises a REFUND_AFTER_SWEEP flag for a human payroll/tax decision, rather than auto-correcting the prior year's sweep report. | PROPOSED | This is the case the master workflow itself names as unresolved ("the ugly one, propose a rule and label it"). Explicitly flagged in the matrix and again here as needing real stakeholder sign-off, not just an engineering default. |
| D7.4 | Employer funding shortfall vs config never triggers an automatic wallet-side clawback; it only raises a reconciliation exception. | PROPOSED | Not addressed in the pack. Chosen because clawing back a loaded balance the employee may have already captured against would violate invariant 4 (captured value traces to a delivered booking) and the "employee never chases" principle. |
| D7.5 | Simulation scale: 500 employees, 3 employers, 1 simulated fiscal year, seeded. | ASSUMPTION | No scale is specified anywhere; chosen as large enough to exercise multi-tenancy and the full yearly cycle (including FY-end sweep) without being an unreasonably slow test run. |
