# Flexi — three contradictions, resolved

Three places where `workperks-api-reference 2.html` (Flexi section) and
`07-frontend-contract.md` disagree. The reference's flexi section is headed
**"To build"**; `01-hr-portal.md` says of the HR portal *"What exists today:
Nothing."* The frontend contract describes the **live** backend. So where they
disagree, the live contract wins — an unbuilt spec should bend to a running
system, not the other way round.

---

## 1. Error envelope — the live envelope wins

**The conflict.** The reference documents flexi with HTTP status codes and a
nested body:

```
409 stage_conflict · 422 validation_failed · 404 not_found · 400 validation_failed
{ "error": { "code": "validation_failed", "message": "…", "details": { "bands": ["BND-M1"] } } }
```

`07-frontend-contract.md` §3 says domain errors come back **inside a 200**, flat:

```
{ ok: false, error: "validation_failed", bands: ["BND-M1"] }
```

**Resolution.** Flexi adopts the flat 200 envelope. The HTTP codes in the
reference are **downgraded to documentation** — a hint about severity, not a
contract. Nothing branches on a status code.

**Why.** §3 records this as already fixed in the backend, and `public.error_catalogue`
already exists with 27 domain codes carrying title, message, `detail_keys` and
`retryable`. A second envelope would mean a second place error copy lives.

**What changes.**
- The codes survive intact — `stage_conflict`, `validation_failed`, `not_found`,
  `insufficient_balance` are already domain codes. Only the transport changes.
- ~~Flexi's codes must be **added to `error_catalogue`**, with their `detail_keys`:
  `validation_failed → {bands, row}`, `insufficient_balance → {ceiling, elected}`,
  `stage_conflict → {status}`.~~ **Superseded — read live 17 Sep 2026.** All four codes
  were already in the catalogue, and they are generic rather than Flexi-specific, so
  nothing needs adding. Their real `detail_keys` are not the ones assumed above:

  | code | assumed here | actually in `error_catalogue` | http |
  |---|---|---|---|
  | `validation_failed` | `{bands, row}` | `fields`, `missing` | 400 |
  | `insufficient_balance` | `{ceiling, elected}` | `required`, `available`, `shortfall`, `pocket` | 422 |
  | `stage_conflict` | `{status}` | `current_stage`, `submitted_at` | 409 |
  | `not_found` | — | (none) | 404 |

  A client written against the assumed names would read keys that do not exist and
  render blank details. Use the live keys, or call `api_contract()` rather than
  remembering either list. The `http` column stays documentation, per this decision —
  nothing branches on it.
- The adapter gets one `unwrap()` that accepts both shapes, so the client is
  correct whichever the backend ships first. **Implemented 17 Sep 2026** in
  `deploy/public/flexi-data.js`, above `get()` and `rpc()`, which are the only two
  callers. A nested `{error:{code, message, details}}` is flattened to
  `{ok:false, error:code, message, …details}` — details hoisted to the top level, so
  the live `detail_keys` above arrive where the UI already reads them. A transport
  fault becomes `error:'internal'` with `transport:true` and never borrows domain
  copy. A relation read that errors degrades to `[]` rather than handing an object
  to callers that expect a list. Only the served build has this adapter; the
  standalone has no `/db` seam to put it on (see "Two builds").
- Transport errors (PostgREST `{code,message,details,hint}`, network failure,
  HTML instead of JSON) stay a separate concern and are never shown as domain copy.

---

## 2. Money — integer paise internally, converted once at the adapter

**The conflict.** The reference is integer paise throughout (`amount: 1800000`,
`band_ceiling: 2400000`). `07-frontend-contract.md` §1 says the live database is
**numeric rupees** — `total_price: 250.00` is ₹250 — and that assuming paise makes
every figure wrong by 100×.

**Resolution.** This was already decided in §1 and simply hasn't been applied to
flexi: **convert at the adapter boundary, in one place.** Everything above that
line — payloads, prototype state, the allocation grid — is integer paise.
Everything below is numeric rupees.

**Why.** Two independent reasons converge.
1. §1's own reasoning: 891 synced Gyftr rows, six real orders and every seeded
   price are numeric rupees. Rewriting them to match a prototype is the larger,
   riskier change.
2. The allocation grid sums hundreds of cells. Float rupees drift; integer paise
   cannot. Paise-internally is right on its own merits.

**What changes.**
- `api_contract()` lists **22** money-bearing fields today. Flexi adds seven:
  `allocations[].amount`, `band_totals[].total`, `plan_total`, `band_ceiling`,
  `elections[].elected_amount`, and per-pocket `allocated` / `spent`.
  The build-time assertion count moves 22 → 29.
- One `toPaise()` / `fromPaise()` at the seam, one `money()` formatter for display.
- **Never do arithmetic on a displayed value.** The grid totals from the paise
  integers, then formats once.
- `award_count` and `max_per_period` are counts, not money — left untouched.

---

## 3. `allows_election` — the field the spec branches on but never declares

**The conflict.** `POST /api/flexi/plans/:id/publish` says enrolment opens
*"if the plan allows election"*, and `POST /api/flexi/enrolments` returns
`409 stage_conflict` when *"the plan does not allow election"*. But the
`FlexiPlan` object table declares only `id, name, period, effective_from,
effective_to, carry_over, status`. The flag two endpoints branch on does not
exist in the schema.

**Resolution.** Add it.

```
allows_election  boolean  Default false. When false, publishing funds each
                          employee at exactly their band's grid row and the
                          enrolment endpoints are closed. Draft-only, like
                          every other plan field — frozen at publish.
```

**Why these three properties.**
- **Default `false`** — the grid alone is a complete, shippable plan. Election is
  the opt-in complication, so the simpler plan should be the one you get by
  omission.
- **Draft-only** — publish is the act that opens enrolment. Flipping the flag
  afterwards would retroactively change what publish already did, and publish is
  documented as irreversible.
- **Boolean, not an enum** — there is no third state in either endpoint's logic.

**Knock-on.** `band_ceiling` is not a new number: the reference's own example
makes it the band's grid row total (M3 = 1,800,000 + 600,000 = 2,400,000 =
`band_ceiling`). So election is a **redistribution within a fixed ceiling**, never
an increase. The UI should say so plainly.

---

## Still open — not resolved here

**There is no election deadline.** `allows_election` opens enrolment at publish,
but nothing closes it. Without a date, "who hasn't elected yet" has no urgency
and the chase list has no meaning — and it's unclear what an employee is funded
at if they never elect (their grid row, presumably, but that isn't stated).

Two candidate fixes, both additions to the spec rather than resolutions of an
existing contradiction, so neither is taken here:
- `election_deadline date` on FlexiPlan, after which unelected employees fall
  back to their grid row; or
- election stays open for the whole plan period and re-splits the remaining
  balance each time.

This needs a product answer, not an engineering one.

---

## Two builds — not a fork, two implementations

Recorded 17 September 2026, after a check found the two builds share **no code at
all**. This is not drift between copies that can be re-synced; they are two
independent implementations of the same five screens against this same spec.

| | `Recognition-Flexi.html` | `deploy/public/` |
|---|---|---|
| Flexi model | inline `const POCK`, `fxState` | `window.FLEXIPAY` (`flexi-data.js`) |
| data | the page's own inline `DB` | `/db/rest/v1`, answered by `flexi-store-standalone.js` |
| Ask | `MODEL_SEAM`, `ASK` / `ASKLLM`, 9 tools | `refusalFor`, `window.askSubmit` |
| shape of a screen | `PAGES.flexiplan = function` | `pagePAGES.flexiplan = function` |
| `allows_election` | yes | yes, as of this entry |

Not one distinctive copy string from the standalone's rendered screens appears in
`flexi.js`. The prose, the empty states and the tone are separately written.

**`rebundle.mjs` does not describe reality.** It re-injects the five
`deploy/public` modules into `Recognition-Flexi.html`, which implies the HTML is
generated from them. That file has never been built that way — it carries none of
the five. Running the script would not have duplicated code, it would have
inserted a second, conflicting Flexi implementation into the same document. The
script now refuses unless `--init` is passed.

**Why both are kept.** Unifying means rewriting one against the other's data
model, on a demo that currently runs, with no test suite between them. That was
considered on 17 Sep 2026 and declined in favour of closing the specific gaps.

**So: a change to Flexi behaviour has to be made twice, by hand.** That is the
standing cost of this decision, and the reason the publish-refusal fix had to be
applied three times before all copies agreed.

What is kept deliberately in step:

- **The five screen keys** — `flexiplan`, `flexienrol`, `flexiusage`,
  `flexiclaims`, `flexiwallets`. These diverged once (`flexiallocations` /
  `flexibalances` in the served build) and a deep link written against one build
  died silently in the other. Aligned 17 Sep 2026.
- **The refusal set** — approve, publish, close, tax, change. Both builds must
  refuse the same sentences; they are the thing that stops the assistant moving
  money.
- **Every decision in this document.**

What is deliberately NOT in step, and does not need to be:

- Visible titles. The served build says **Balances** where the standalone says
  **Wallets**. Both are defensible; neither is a bug.
- Ask's internal architecture. Two different routers reaching the same refusals
  is fine, as long as the refusals match.
