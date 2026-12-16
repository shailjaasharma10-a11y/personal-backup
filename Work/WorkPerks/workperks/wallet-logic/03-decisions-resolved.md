# 03 — DECISIONS RESOLVED

WorkPerks Wallet Utilisation Logic. Phase 3 of 8.
All 84 decisions from `00-scope-and-decisions.md`, resolved, recommended or deferred.
Status: awaiting Checkpoint 3 approval.

---

# 1. HOW TO READ THIS

Every decision gets one of four verdicts.

| Verdict | Meaning |
|---|---|
| **RESOLVED** | Settled on evidence. I am not asking you to weigh anything |
| **RECOMMENDED** | My call, with a reason. Overturn it if you disagree, but it goes into the Phase 4 spec unless you do |
| **RECOMMENDED, SIGN-OFF NEEDED** | I have a recommendation, but someone named has to agree before it is real |
| **DEFERRED** | I cannot responsibly recommend. Named owner, and what unblocks it |

Confidence labels are unchanged: SOURCED with a reference, DERIVED, ASSUMPTION, PROPOSED.

**Basis** column codes: `wp-nnn` a pack record, `R-A` `R-B` `R-D` Phase 1 research, `B-A` `B-B` Phase 2 benchmarks, `D-nnn` an existing decision, `none` no evidence exists and I am choosing.

---

# 2. THE SHAPE OF THE ANSWER

| Verdict | Count |
|---|---|
| RESOLVED | 11 |
| RECOMMENDED | 49 |
| RECOMMENDED, SIGN-OFF NEEDED | 12 |
| DEFERRED | 12 |
| **Total** | **84** |

**Of the 49 recommended, 14 rest on no evidence at all.** They are listed separately at section 4 so you can see exactly where I am guessing. That is the honest number and it is higher than I would like, because this product has no precedent.

---

# 3. THE TWELVE I CANNOT TAKE

These are not judgement calls I am ducking. Each needs a fact I do not have.

| ID | Decision | Owner | What unblocks it |
|---|---|---|---|
| A6 | Is a granted but unconsumed reward a liability, and from when | Finance | A2, and Q-01 |
| F4 | A refund landing after the year end sweep | Tax counsel | Q-04. Two limbs, income tax and the GST credit note, which must go to the original recipient |
| K9 | **When** a reward is reported to payroll, and in which Form 123 row | Tax counsel | Q-01. The actor and the form are already resolved, only the moment and the row are open |
| I4 | What the employee is told about what the employer can see | Counsel, after L6 | L6 and L3 |
| L3 | Can HR or a manager see an individual's balance and consumption | Counsel | L6, plus the client contract template. SPDI rule 6(1) governs until 13 May 2027 |
| L4 | Retention and visibility period for consumption history | Counsel | DPDP s.8(7) purpose test. Floor is one year, ceiling is the purpose |
| L6 | Are we a Data Fiduciary or a Data Processor | Counsel | Nothing else. No rule allocates it |
| L7 | Erasure right against an immutable event log | Counsel plus Platform Architecture | Whether a financial record has a legal obligation basis for retention |
| M4 | Family bookings, the **medical** limb only | Tax counsel | Counsel question 19. Every other head is answered from the rule text |
| G2 | Reward expiry clock **length** | Product owner, after counsel | Q-01. If a reward is taxed at grant, a long clock is actively harmful. I give a build default below, but it is not a decision |
| G4 | Rollover for **rewards** | Tax counsel | Q-01. The flexi limb is already resolved |
| A5 | Engagement budget exhausted at the moment of granting | Product owner, with the engagement budget module | Nothing external. It is a design choice on the other side of Seam 5, and no platform anywhere documents an answer |

---

# 4. THE FOURTEEN I AM CHOOSING WITHOUT EVIDENCE

Read this section if you read nothing else. Every one of these is me picking a number or a rule with nothing behind it.

| ID | What I chose | Why there is no evidence | What would change my mind |
|---|---|---|---|
| **E2** | Reservation TTL: API 24h, portal 48h, WhatsApp or email 72h | Every documented authorisation window exists for a slow **amount**, not a slow **confirmation**. No precedent exists for our problem | Pilot data on how long manual suppliers actually take. This should be instrumented from day one |
| **G1** | Freeze new flexi reservations 14 days before the employer's final payroll run | No source gives a day count. R-D confirms freeze windows exist, not their length | The pilot employer's actual payroll calendar |
| **G2** | Build default of 90 days for a reward clock | No Indian platform discloses a default or a typical value | Counsel on Q-01, then a client conversation |
| **F1** | We absorb out of window cancellation cost up to a per employee annual cap, then it falls to the employee's balance | Comparators publish windows and fees, none publishes who absorbs it in a three party model | Supplier contract terms, once we have any |
| **B1** | On feed silence, hold last known good for two expected cycles, then stop new reservations | No source describes feed silence at all | Pilot experience |
| **B2** | Three freshness states, thresholds at one cycle and two cycles | No FBP platform publishes a freshness concept | Pilot experience |
| **B6** | Never claw back consumed value. Reduce available to the restated amount less consumed, floor zero, and queue it | No source describes a restated FBP file | Payroll vendor conversation |
| **A5** | Reject the grant at source, in the budget module | Complete silence across every platform studied | The engagement budget spec |
| **F6** | Detect and block duplicates on employee, SKU and slot | No comparator addresses duplicate bookings | Nothing. It is cheap and low risk either way |
| **D5** | Rupee granularity, residuals carried not swept | Only Delta addresses residuals, and only at voucher level | Nothing meaningful |
| **G6** | Urgency messaging capped at the G3 cadence, no ad hoc pushes | No Indian consumer protection rule found governing this | Employee research, or a complaint |
| **M1** | Reserved price is honoured. Supplier variance absorbed inside a tolerance, re-reserved above it | Payments answers this with incremental authorisation, which we do not have | Supplier contract terms |
| **M7** | Sandbox is a separate tenant, never flagged balances in the live one | Nobody documents this | Nothing. It is an engineering hygiene call |
| **K8** | Bulk grants report partial success, never all or nothing | Not documented by any platform including Empuls | Nothing |

---

# 5. RECOMMENDATIONS, GROUP BY GROUP

## A. Funding and instrument

| ID | Recommendation | Verdict | Label | Basis |
|---|---|---|---|---|
| A1 | **Flexi is an entitlement settled through payroll, not prefunded money.** The wallet records a right to book against a declared allowance. No employer cash moves before consumption | SIGN-OFF (finance) | PROPOSED | R-A, R-B |
| A2 | **Rewards are invoiced in arrears, on consumption.** Not prefunded at grant | SIGN-OFF (finance) | PROPOSED | R-A, D-014 |
| A3 | **We never hold employee money, at any moment.** Follows structurally from A1 | RESOLVED | SOURCED | wp-092, R-A |
| A4 | Flexi: "a right to book against your declared allowance, as at [date]". Reward: "a right to book, granted by [name], expiring [date]". **Neither is described as money, a balance you own, or a wallet you can spend** | RECOMMENDED | PROPOSED | A1, A3 |
| A5 | Reject the grant at source in the budget module. The wallet never sees an unfunded grant | DEFERRED to PO | ASSUMPTION | none |
| A6 | — | DEFERRED to finance | — | — |
| A7 | **Moot if A2 holds.** If finance chooses prefunding, no clock may exceed 365 days from receipt, and appropriation must be tracked per grant | SIGN-OFF (finance, counsel) | SOURCED | R-A, Companies (Acceptance of Deposits) Rules r.2(1)(c)(xii) |
| A8 | **WorkPerks contracts the supplier as principal.** Employer is invoiced. The employee is never the contracting party | SIGN-OFF (counsel, commercial) | PROPOSED | R-B s.17(1)(f), R-A E4 and E5 |

**Note on A8.** This is the decision two regulators care about most, and it pulls in opposite directions. Principal keeps the closed loop position safe and avoids s.17(1)(f). But the 2026 draft's marketplace definition captures a platform that facilitates transactions between buyers and sellers, and the more visibly we broker, the closer we get. **The mitigation is not in the wallet, it is in the contracts, invoices and interface language.** R-A enforcement point E11.

## B. Flexi entitlement

| ID | Recommendation | Verdict | Label | Basis |
|---|---|---|---|---|
| B1 | Payroll is sole source. On silence, hold last known good marked stale for two expected cycles, then stop new reservations and queue | RECOMMENDED | ASSUMPTION | none |
| B2 | Three states: **fresh**, **stale** (past cadence, still spendable, labelled on every surface), **expired-feed** (past two cycles, view only). The employer dashboard states the as-of date on every figure | RECOMMENDED | ASSUMPTION | wp-085, constraint 6 |
| B3 | **The wallet does not prorate.** It takes whatever payroll declares, whenever payroll declares it | RECOMMENDED | PROPOSED | R-D, B-A (Keka) |
| B4 | Follow payroll. Prospective only. Never retroactive | RECOMMENDED | PROPOSED | B-A (greytHR, Zoho lock mechanics) |
| B5 | **Freeze at last working day.** Active reservations released. Confirmed bookings honoured only where delivery falls on or before the last working day, otherwise cancelled and released. **Unspent rewards void** | RECOMMENDED | SOURCED | R-D (Allegis), B-A (Vantage Circle) |
| B6 | Never claw back consumed value. New available = max(0, restated amount minus consumed). Every instance to the exception queue | RECOMMENDED | ASSUMPTION | none, plus constraint 2 |
| B7 | Freeze, do not delete. Exception queue. Restore on reappearance within two cycles | RECOMMENDED | ASSUMPTION | R-D |
| B8 | Payroll wins entitlement. HRMS wins cohort. Every mismatch to the exception queue | RECOMMENDED | PROPOSED | wp-080. R-D could not corroborate it, so it stays untested |

## C. Balance structure

| ID | Recommendation | Verdict | Label | Basis |
|---|---|---|---|---|
| C1 | **Sub balances are keyed to the tax rule, not the employer's head name.** The employer's head names are a display mapping over them | RECOMMENDED | SOURCED | R-B, B-A |
| C2 | **Structural.** No operation exists that moves value between sub balances. Not blocked by validation, absent from the model | RESOLVED | SOURCED | R-B, constraint 7 |
| C3 | **One balance per grant.** Rolling expiry is only tractable per grant, and it makes the 365 day appropriation test tractable if prefunding is ever chosen | RESOLVED | SOURCED | R-A |
| C4 | Earmark scopes to a catalogue category. **Widenable by the employer, never narrowable.** Narrowing a visible grant is a trust event | RECOMMENDED | PROPOSED | B-A (Empuls), D-012 |
| C5 | **No.** One booking never draws on both a flexi head and a reward | RECOMMENDED | SOURCED | R-B, B-B |
| C6 | **Yes. Track the Sl. No. 4 aggregate per employee per tax year from day one, including household bookings.** Emit it whether or not counsel confirms the characterisation | RECOMMENDED | SOURCED | R-B |
| C7 | **Layered. Earmark recorded at issuance, SKU eligibility checked at booking.** Never at consumption | RECOMMENDED | DERIVED | B-A |

**Note on C1.** This is the biggest structural change Phase 1 produced. The pack's heads and the Rules' entries do not map one to one: learning and books both land in the Sl. No. 9 residuary, gadgets split across Sl. Nos. 7 and 8, gym sits alone at Sl. No. 6. Keying to the head name would put two different tax rules in one sub balance.

**Note on C5.** Three independent reasons: two perquisite entries with different valuation bases, possibly two GST recipients from one supplier confirmation, and the Rs 15,000 cliff calculation becoming dependent on how the split was made. Plus no precedent anywhere. This is as close to settled as an unlegislated question gets.

**Note on C6.** Cheap now, impossible to retrofit. If counsel later says Sl. No. 4 does not apply, we have carried a number nobody needed. If they say it does and we did not track it, we cannot warn anyone before the cliff.

## D. Priority and split

| ID | Recommendation | Verdict | Label | Basis |
|---|---|---|---|---|
| D1 | **Soonest expiry first. Then most restricted first. Then flexi before reward on a tie.** Employer configurable, this as default | RECOMMENDED | SOURCED | B-B (AWS three step) |
| D2 | Split allowed **within** a class: across flexi heads, across reward grants. Never across classes | RECOMMENDED | DERIVED | C5, B-B |
| D3 | The employee funded remainder is a **separate marketplace transaction outside the wallet**. The wallet records only its own portion | RECOMMENDED | SOURCED | R-A, wp-090 |
| D4 | **Block** the booking for pool value where the wallet cannot cover it. The marketplace leg is a distinct action the employee initiates | RECOMMENDED | SOURCED | constraint 3, R-A |
| D5 | Rupee granularity. Residuals carried, never swept, never rounded away | RECOMMENDED | ASSUMPTION | B-B (Delta) |
| D6 | **No override. Full disclosure before booking.** Show which balance pays, in what order, and what expires when | RECOMMENDED | SOURCED | B-B (AWS zero override), R-B (the cliff) |

**Note on D1.** The pack proposed flexi first because it is the employee's money and it expires. That reasoning was incomplete once rewards gained rolling clocks. AWS's published rule is the only real prior art anywhere, and its second step, most restricted first, maps onto our earmarked versus fungible problem for a reason that transfers: spend the value with the fewest remaining places to go, because it is likeliest to expire unused.

**Note on D6.** This is the Phase 2 opportunity made concrete. No multi bucket system anywhere discloses the spending order before the transaction. Given that crossing the Rs 15,000 cliff taxes the whole aggregate rather than the excess, an uninformed override could cost an employee Rs 15,000 of taxable value in one booking. So: no override, but tell them what is about to happen.

## E. Consumption lifecycle

| ID | Recommendation | Verdict | Label | Basis |
|---|---|---|---|---|
| E1 | Value becomes unavailable **at reservation**, when the booking request is accepted. Not at request, not at supplier confirmation | RECOMMENDED | DERIVED | B-B |
| E2 | TTL by channel: **API 24h, portal 48h, WhatsApp or email 72h.** Configurable per supplier. Auto release with a reason code | RECOMMENDED | ASSUMPTION | none. Magnitude anchored on B-B, rationale is ours |
| E3 | On late confirmation: **re-reserve if available. If not, ops exception plus make-good. Never negative** | RESOLVED | SOURCED | B-B, D-017 |
| E4 | Recurring memberships reserve **month by month**, not the full term | RECOMMENDED | PROPOSED | B-B (Wellhub runs both) |
| E5 | Multi session packs **consume per session** | RECOMMENDED | SOURCED | B-B (ClassPass, Mindbody) |
| E6 | Supplier confirmation suffices on API and portal channels. **Manual channels require an employee check-in code** | RECOMMENDED | SOURCED | B-B (Practo, cult.fit) |

**Note on E2.** These numbers are the weakest thing in this document and I want that on the record. Every published authorisation window exists because the merchant does not know the amount. Our problem is that we know the amount and not the answer. **Instrument actual supplier response times from the first day of the pilot**, because that is the only thing that will replace a guess with a number.

**Note on E4.** Both models are live and published. Monthly wins on one argument: a full year reserved against a flexi head that sweeps at year end, or against a reward that expires, creates a trap the employee did not sign up for. Fitness is the largest head in the plan, so this is not a minor call.

## F. Reversals

| ID | Recommendation | Verdict | Label | Basis |
|---|---|---|---|---|
| F1 | Mirror the supplier's published window. Free cancel inside it. Outside it, **we absorb up to a per employee annual cap**, then the employee's balance bears it | RECOMMENDED | ASSUMPTION | B-B, wp-075 |
| F2 | **Release by default**, plus a three strike rule: three no shows in a rolling month suspends booking for that day and two more, escalating on repeat | RECOMMENDED | SOURCED | constraint 5, B-B (cult.fit) |
| F3 | Automatic re-issue inside a make-good window. Ops discretion beyond it | RECOMMENDED | PROPOSED | wp-112, B-B |
| F4 | — | DEFERRED to counsel | — | — |
| F5 | **Full release plus make-good.** Supplier fault is unconditional, fee free and windowless | RESOLVED | SOURCED | B-B (Practo, Thyrocare), D-019 |
| F6 | Detect and block on employee, SKU and slot | RECOMMENDED | ASSUMPTION | none |

**Interim rule for F4 until counsel answers.** A refund arriving after the sweep goes to a **clearing balance**, not to the employee and not silently to the employer. It sits there, visible and reported, until the position is known. That is not a solution, it is a way of not making it worse.

## G. Expiry

| ID | Recommendation | Verdict | Label | Basis |
|---|---|---|---|---|
| G1 | Sweep date is **per employer configuration**, defaulting to their final payroll run. Freeze new reservations 14 days before | RECOMMENDED | SOURCED for the mechanism, ASSUMPTION for the 14 | R-B, R-D, D-011 |
| G2 | Build default 90 days, configurable. **This is a placeholder, not a decision** | DEFERRED to PO | ASSUMPTION | none |
| G3 | Rewards: 30, 7 and 1 days before expiry. Flexi annual boundary: T-60, T-30, T-7. **Grants shorter than 60 days use percentage of clock, not fixed offsets** | RECOMMENDED | SOURCED for the reward cadence | B-A (Empuls) |
| G4 | Flexi: **never**, and the reason is structural, not discretionary. Rewards: deferred | RESOLVED (flexi) / DEFERRED (reward) | SOURCED | R-B, D-010 |
| G5 | Honour a reservation across the boundary only where delivery falls inside a grace window. Otherwise block the reservation at the point of booking, with an explanation | RECOMMENDED | PROPOSED | none |
| G6 | Capped at the G3 cadence. No ad hoc urgency pushes | RECOMMENDED | ASSUMPTION | none |
| G7 | **Falls out of D1 automatically.** Soonest expiry pays first, and D6 discloses it | RESOLVED | DERIVED | D1, D6 |

**A fourth option worth considering for G2, from Phase 2.** Pluxee moves unspent meal card value into a **less restricted** internal balance at year end rather than forfeiting it or returning it. That cannot work for flexi, where the tax position is fixed when the salary fell due. It could work for rewards, and it would soften the expiry problem considerably if Q-01 lands badly. Worth putting to counsel as a variant.

## H. Configurability and governance

| ID | Recommendation | Verdict | Label | Basis |
|---|---|---|---|---|
| H1 | Three tiers. **Tax determined rules are fixed** and cannot be configured by anyone. **Safety rules are fixed**: no negative balance, no cross class movement, no cash route. **Commercial rules are employer configurable**: sweep date, reward clock, cancellation absorption cap, priority order, warning cadence. Full matrix in Phase 4 section 12 | RECOMMENDED | PROPOSED | R-B, R-A |
| H2 | Ops may adjust within a per adjustment cap. Above it, two person approval. **No adjustment may create value without referencing a funding source, and none may move value between employees** | RECOMMENDED | SOURCED | R-A E10 |
| H3 | Every adjustment carries actor, reason code, approver where applicable, and an immutable log entry | RECOMMENDED | SOURCED | R-A, wp-113 |
| H4 | Nine queues, enumerated in Phase 4 section 14: feed mismatch, restated file, missing employee, late supplier confirmation, no show dispute, make-good, refund after boundary, grant to unknown employee, reconciliation break | RECOMMENDED | DERIVED | wp-112 |

## I. Signals and reporting

| ID | Recommendation | Verdict | Label | Basis |
|---|---|---|---|---|
| I1 | Per employee, per sub balance and per grant: unused amount, days to expiry, expiry date, freshness state, whether it is at risk of the Sl. No. 4 cliff. Refreshed on every ledger movement and daily on the clock | RECOMMENDED | DERIVED | wp-113, R-B |
| I2 | Everyone eligible. Always. In every metric this engine emits | RESOLVED | SOURCED | wp-130 rule 1 |
| I3 | Per employer, **split flexi and reward**, reported as our miss, never hidden | RECOMMENDED | SOURCED | wp-033, constraint 2 |
| I4 | — | DEFERRED to counsel | — | — |

## J. Integrity

| ID | Recommendation | Verdict | Label | Basis |
|---|---|---|---|---|
| J1 | R-A's enumeration stands: 13 enforcement points. **E14 is removed from this list**, it is a tax control not a closed loop one. Six are enforceable in the wallet, three are commercial structure the wallet can only record | RESOLVED | SOURCED | R-A section 5 |
| J2 | Prevent: cross class movement, cash routes, value creation without funding, transfer between employees. Detect: leaver retaining a membership, family use beyond policy, supplier confirming an undelivered service. Accept: an employee gifting their session informally | RECOMMENDED | DERIVED | R-A, B-B |
| J3 | Serialise per sub balance. Second concurrent reservation fails with insufficient available balance, not a lock timeout | RECOMMENDED | PROPOSED | B-B |

## K. Reward grant lifecycle

| ID | Recommendation | Verdict | Label | Basis |
|---|---|---|---|---|
| K1 | Manager, HR or admin, and automated rule. **Peer nomination is non monetary only** | RECOMMENDED | SOURCED | B-A (Empuls, Vantage Circle) |
| K2 | Threshold based, employer configurable. No approval below the threshold, single approver above it | RECOMMENDED | SOURCED | B-A |
| K3 | Hybrid: central budget plus per grantor allowance. Both checked on the budget module side | RECOMMENDED | SOURCED | B-A, D-004 |
| K4 | The eleven field Seam 5 table. A grant missing any mandatory field is **rejected, not queued** | RESOLVED | PROPOSED | Seam 5 |
| K5 | **Blocked once any part of the grant has been redeemed.** Before that, named grounds only, single named authority, dual notification | RECOMMENDED | SOURCED | B-A (Empuls, the only sourced policy anywhere) |
| K6 | **Never reduce a grant the employee has already seen.** Cancel and reissue, with notification of both events | RECOMMENDED | PROPOSED | K5, trust |
| K7 | At grant, then the G3 cadence | RECOMMENDED | SOURCED | B-A |
| K8 | Partial success with a per row report. Never all or nothing | RECOMMENDED | ASSUMPTION | none |
| K9 | Actor and form **resolved**: the employer, on Form No. 123, row 10 or row 15. Timing and row deferred | RESOLVED (actor) / DEFERRED (timing) | SOURCED | R-B s.392(1), Rule 204(2) |
| K10 | Reject, and queue. Do not hold a grant against an employee we cannot resolve | RECOMMENDED | PROPOSED | none |

## L. Employee trust and transparency

| ID | Recommendation | Verdict | Label | Basis |
|---|---|---|---|---|
| L1 | **Build it.** A plain language history of every balance change, in the employee's own view | RECOMMENDED | SOURCED as a gap | B-A |
| L2 | **Release pending resolution.** The default on ambiguity is release, and a dispute is ambiguity | RECOMMENDED | SOURCED | constraint 5 |
| L3 to L7 | — | DEFERRED to counsel | — | — |

**Note on L1.** No FBP platform and no recognition platform publishes this. The reason is that FBP was built as an annual declaration form and never depleted per transaction. A flexi balance that moves on every booking is a different object, and this is one of two places in the whole benchmark where doing the obvious thing is differentiating.

## M. Boundary and operational realities

| ID | Recommendation | Verdict | Label | Basis |
|---|---|---|---|---|
| M1 | The reserved price is honoured to the employee. Supplier variance inside a tolerance is absorbed. Above the tolerance, re-reserve before delivery or refuse | RECOMMENDED | ASSUMPTION | B-B |
| M2 | **Convert to rupees at reservation and store rupees.** Unit denominated packs are a catalogue SKU concern, not a wallet currency concern | RESOLVED | SOURCED | B-A, B-B, D-018 |
| M3 | Show the balance and explain that nothing is bookable nearby. Emit a supply gap signal to the catalogue. **Never hide value the employee holds** | RECOMMENDED | PROPOSED | D-005, wp-021 |
| M4 | Every head except medical answered from the rule text. **Household value is always attributed to the employee** and consumes their own thresholds | RECOMMENDED (medical limb DEFERRED) | SOURCED | R-B Rule 15(1), 15(8)(f) |
| M5 | Treat as leaver plus joiner. Flexi cannot transfer, it is a different employer and a different payroll | RECOMMENDED | DERIVED | B5, A1 |
| M6 | Fresh start. No restoration of swept or expired value | RECOMMENDED | PROPOSED | G4 |
| M7 | Separate tenant. Never flagged balances inside a live one | RECOMMENDED | ASSUMPTION | none |
| M8 | **Available balance never goes negative.** No path, no ops override, no exception | RESOLVED | SOURCED | B-B, D-017 |

---

# 6. THE FIVE THINGS THAT WOULD CHANGE THE MOST

If any of these lands differently, several recommendations above fall.

| If this changes | These fall |
|---|---|
| **Q-01 lands on "taxed at grant"** | G2, G3, G4 reward limb, K5, K6, K8, and possibly D-002 itself. A long reward clock becomes harmful rather than generous, and the Pluxee style downgrade to a less restricted balance becomes the interesting option |
| **Finance chooses prefunding over entitlement** | A1, A2, A3, A6, A7 all move. The RBI question reopens, the 365 day deposit clock starts, and A3's "we never hold employee money" becomes false |
| **Counsel says an elective gym head can reach nil value** | Nothing in the wallet changes, but the commercial model in `commercial-flag.md` recovers substantially |
| **Counsel says a catalogue booking is within Sl. No. 4** | C6 goes from prudent to essential, D1 and D6 gain real teeth, and the whole product gains a tax story |
| **A8 lands on agent rather than principal** | The closed loop position weakens materially, s.17(1)(f) exposure appears, and R-A enforcement points E4 and E5 stop being satisfiable |

---

# 7. WHERE I DISAGREED WITH THE BRIEF

Three places, per the working rule that I should argue when the evidence says so.

**The pack proposed flexi pays first.** I have not adopted it as a rule. Once rewards carry rolling clocks, soonest expiry first is better for the employee and it is the only ordering with published prior art. Flexi first survives only as a tiebreak.

**The brief assumed earmarking was a neutral product option.** Both research streams say otherwise, and in opposite ways. It is regulatorily neutral and tax adverse. D-002 survives, but earmarking should be sold as a control with a cost, not a free feature.

**The brief treated the employee funded remainder as a design choice.** It is closer to a constraint. An employee paying alongside wallet value is the single change most likely to introduce the PSS Act payer element and the "money is loaded" element at once. It has to sit structurally outside the wallet, not as a second tender inside one transaction.

---

# 8. RECOMMENDATION FOR CHECKPOINT 3

Approve, overturn, or flag. Three specific things I would like a view on before Phase 4, because they are mine rather than the evidence's.

1. **E2's TTL numbers.** They are a guess dressed as a spec. If you would rather ship with one TTL and instrument it, say so, and I will simplify.
2. **F1's absorption cap.** I have said we absorb out of window cancellation cost up to a per employee annual cap. That is a real cost line with no number behind it and it belongs to commercial, not to me.
3. **D6, no override with full disclosure.** It is the right answer on the tax facts, but it is paternalistic and it will be questioned. I would rather defend it now than in Phase 6.

Phase 4 is the specification itself, sixteen sections, and it is the long one.
