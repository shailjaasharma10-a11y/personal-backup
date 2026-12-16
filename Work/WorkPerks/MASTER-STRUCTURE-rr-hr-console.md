# Master structure prompt — WorkPerks Rewards & Recognition, HR portal

The single structural source of truth. Every route, object, permission, endpoint, state and gap in one place.

Attach with: the Carbon design system repo · `workperks-api-reference.html` · `rr-hr-content.json`.

**Precedence when sources disagree:** Carbon repo wins on anything visual → API reference wins on anything contractual (field names, enums, error codes, endpoints) → this document wins on anything structural (routes, hierarchy, states, what belongs where) → `rr-hr-content.json` wins on settings content.

---

## 1. What is being built

An HR-facing console for one client company's people team. It sits beside two surfaces you are **not** building: the platform console (vendors, voucher codes, stock, reconciliation, margin) and the employee app (where employees receive and spend, and **where managers give**).

The single most misread fact: **managers never open this product.** HR sets the rules managers operate under and sees the results. Every rule screen must state its effect on managers at the point of changing it.

Only 31 of the API's 157 calls exist. The entire HR portal is specification. Build against a mock adapter that speaks the real contract; swap to live with one flag.

---

## 2. Object graph

Use the API's names. These are not negotiable.

```
Client ─ modules { flexi · rewards · voucherify }        per-client commercial toggles
   │
   ├─ Department  DEP-   parent_id · code · employee_count      editable, tree
   ├─ Band        BND-   code · label · rank (ASCENDING)        editable, no delete
   └─ Employee    EMP-   hrms_employee_id · grade (RAW) · band|null
                         department_id · manager_employee_id
                         status: active | on_leave | exited      HRMS-owned, HR may override

Programme    PRG-   period · effective_from/to · points_rate
   └─ AwardType  AWD-   code · label · value_kind · value_amount? · points?
                        certificate_template_id? · requires_nomination · icon
RewardBudget BDG-   scope: client|department|manager · scope_id?
                    amount? AND/OR award_count?   (never both null)
                    period_key · owner_employee_id · spent · awards_used
Rule         RUL-   grantor_role · grantor_min_band_id? · award_type_id
                    recipient_scope: direct_reports|department|client
                    recipient_max_band_id? · max_per_period?
                    requires_approval · approver_role?
Grant        GRT-   status: issued | pending_approval | rejected
ApprovalRequest APR- subject_type · subject_id · current_step · steps[] · summary
Nomination   NOM-   outcome: open | shortlisted | won | rejected
Certificate  CRT-   template_version PINNED · rendered_values FROZEN · serial · revoked_at?
Template     TPL-   body_html + merge tokens · version · client_id null = stock library
ImportBatch  IMB-   status · total · created · updated · errors[]
Export       EXP-   kind · period_key · status
```

### Three value kinds, not two

`value_kind` is `money | points | symbolic`. Nothing in the codebase may assume "has money or doesn't".

| Kind | Debits | Certificate | Refusable |
|---|---|---|---|
| `money` | a budget, in paise | if template set | yes — budget, rule, band ceiling |
| `points` | a points balance at the programme's `points_rate` | if template set | yes — count caps |
| `symbolic` | nothing | if template set | **never** — a thank-you must not need a budget |

`symbolic` ships first. It works before any money infrastructure exists.

### Two load-bearing details

- **`band.rank`** is an integer. "May reward at or below their own level" is a rank comparison, so re-ranking the ladder silently re-scopes every rule. Leave gaps of ten. No delete — a retired band keeps its row.
- **`band: null`** happens whenever an HRMS grade string matches no band code. Those employees fall outside every band-scoped rule. This is a real failure state, not an edge case, and must be surfaced at go-live.

---

## 3. Contract rules — global, no exceptions

| Rule | Detail |
|---|---|
| Integer paise | All money. `450000` = ₹4,500.00. Format only at the render boundary. |
| Envelope | Success `{ data, next_cursor?, has_more? }` · failure `{ error: { code, message, details } }`. One wrapper unpacks it; no component calls `fetch`. |
| Cursor pagination | `?limit=50&cursor=…`, max 200. Offsets do not exist anywhere in the codebase. |
| Idempotency-Key | Required on every POST that moves money or issues something. One UUID per user *intent*, held across retries. `Idempotency-Replayed: true` shows the original result, not a second success. |
| 202 is success | `POST /rewards/grants` returns **201 issued** or **202 pending_approval**. 202 is parked, not failed. |
| 404 never 403 cross-tenant | Copy must never imply a row exists. |
| Permissions not roles | `can('hr.config.write')`. Never gate on a role name. |
| Modules gate features | A module that is off is **absent from navigation**. `module_disabled` hides; `permission_denied` means the button should not have been rendered. |
| `period_key` | `2026-Q3` · `2026-08` · `FY2026`. Never derived from a date in the UI. |

---

## 4. Permissions

| Permission | Grants |
|---|---|
| `hr.config.read` | Overview, Programmes, Award types, Budgets, Granting rules, People, Reports, Modules |
| `hr.config.write` | Organisation, Certificates & branding, Connections, and all create/edit |
| `reward.grant` | Give an award |
| `reward.nominate` | Raise a nomination |
| `reward.approve` | Approvals inbox, judge nominations |
| `client.modules.write` | **No HR admin holds this.** Never render a control that would produce 403. |

There is no `finance` role and no name-hiding in the API. If a name-free view is wanted, build it as a labelled cosmetic filter — never present it as a security boundary.

---

## 5. Route manifest

Three nav groups. Three levels maximum; a fourth becomes a panel or modal.

### Group: WORK — changes on its own, you clear it

| Route | Perm | Endpoints | Carbon | Status |
|---|---|---|---|---|
| `/overview` | `hr.config.read` | `/reports/reward-summary`, `/approvals/inbox`, `/employees/import/:id`, `/integrations/hrms/runs`, `/rewards/budgets` | Tile grid · structured list · inline notification · data table | mixed |
| `/approvals` | `reward.approve` | `/approvals/inbox`, `/approvals/:id`, `POST :id/approve`, `POST :id/reject` | Progress indicator · tile · data table · modal | **[api]** |
| `/give` | `reward.grant` | `POST /rewards/grants`, `/rewards/rules`, `/rewards/budgets` | Select · text area · tile · meter · inline notification | **[api]** |
| `/give/bulk` | `reward.grant` | — | File uploader · data table · progress | **[gap]** |
| `/give/scheduled` | `reward.grant` | — | Data table | **[gap]** |
| `/nominations` | `reward.approve` | `/rewards/nominations`, `POST :id/decide` | Structured list · tag · button set | **[api]** |
| `/wall` | `hr.config.read` | — | Tile feed · overflow menu | **[gap]** |
| `/corrections` | `hr.config.write` | `POST /certificates/:id/revoke` only | Tile grid · modal · data table | **[gap]** |

### Group: PROGRAMME — the client owns it

| Route | Perm | Endpoints | Carbon | Status |
|---|---|---|---|---|
| `/programmes` | `hr.config.read` | `/rewards/programmes` | Structured list · modal form | **[api]** |
| `/award-types` | `hr.config.read` | `/rewards/award-types`, `PATCH :id` | Master-detail list · tag · inline notification | **[api]** |
| `/budgets` | `hr.config.read` | `/rewards/budgets` | Data table · meter · tile | **[api]** |
| `/rules` | `hr.config.read` | `/rewards/rules`, `/employees/:id` | Data table · progress indicator (chain preview) | **[api]** |
| `/people` | `hr.config.read` | `/employees`, `/employees/:id`, `POST /employees/import`, `GET /import/:batch_id`, `PATCH /employees/:id` | Search · filter · master-detail · modal · data table | **[api]** |
| `/reports` | `hr.config.read` | `/reports/reward-summary`, `POST /reports/exports`, `GET /exports/:id` | Tabs · data table · meter | mixed |

Reports tabs: `by-type` **[api]** · `budget` **[api]** · `coverage` **[gap]** · `gaps` **[gap]** · `tax` **[gap]** · `exports` **[api]**

### Group: SETUP — set once at go-live

| Route | Perm | Endpoints | Carbon | Status |
|---|---|---|---|---|
| `/organisation/departments` | `hr.config.write` | `/departments` CRUD | Tree · inline notification | **[api]** |
| `/organisation/bands` | `hr.config.write` | `/bands` create + patch | Data table · form · inline notification | **[api]** |
| `/certificates` | `hr.config.write` | `/certificates/templates`, `POST :id/assets`, `/certificates/:id`, `POST :id/revoke`, `PATCH /client` | Master-detail · code snippet · tag · modal | **[api]** |
| `/connections` | `hr.config.write` | `/integrations/hrms`, `/integrations/hrms/runs/:id` | Structured list · data table · tag | **[api]** |
| `/modules` | `hr.config.read` | `/client/modules` | Structured list · toggle (read-only) | **[api]** |
| `/changes` | `hr.config.read` | — (`/api/audit` is ops-scoped) | Data table | **[gap]** |

### Module-gated

`/flexi/*` — only when `modules.flexi`. Real endpoints exist (plans, pockets, enrolments, wallet-summary). Out of scope for this build; **reserve the nav slot with a placeholder** rather than pretending it isn't there.

### Outside the shell — no login, no account

| Route | Purpose | Constraints | Status |
|---|---|---|---|
| `/verify/:serial` | Certificate verification | Returns valid / revoked / not found. No employee data beyond name, award label, date, issuing company. | **[gap]** |
| `/screen/:pairingCode` | Reception screen | Paired by a typed code. Large type, safe margins, rotates recent recognition. **Never shows amounts.** Holds the last set when the network drops. Needs a stated legal basis before shipping. | **[gap]** |
| Certificate PDF | The kept artefact | A4 + Letter, serial-numbered, version-pinned, light regardless of console theme. | **[api]** |

---

## 6. Settings content placement

All 277 fields from `rr-hr-content.json` must render, each with its owner tag, each reachable from exactly one route. Render as a filterable card grid, never a four-column table — with an ownership summary bar above ("21 settings · 12 yours · 6 fixed · 3 read only").

| Owner tag | Label on screen | Count |
|---|---|---|
| `hr` | client sets | 146 |
| `lock` | fixed | 67 |
| `view` | read only | 43 |
| `us` | we set | 21 |

`fixedRules` (37) and `edgeCases` (67) render as two collapsed accordions at the foot of the route they belong to: **"What nobody can change"** and **"When it goes wrong — N cases this screen has to handle."** Each edge case is a state you owe, not a line of text.

Source-module → route mapping, for placing content:

| Every Part module | Route(s) | Backed |
|---|---|---|
| 01 Programme configuration | `/programmes` `/award-types` `/budgets` `/rules` | 32 full · 21 partial |
| 02 Dashboard | `/overview` | 8 full · 6 partial · 10 gap |
| 03 Rewards & approvals | `/approvals` `/rules` `/changes` | 18 partial · 12 gap |
| 04 Wallet | `/people` (per person) | 4 partial · **17 gap** |
| 05 Catalogue configuration | `/connections` — read-only, platform-owned | **15 gap** |
| 06 Recognition wall | `/wall` | **26 gap** |
| 07 Certificates & templates | `/certificates` | 11 full · 7 partial · 7 gap |
| 08 Payroll & integrations | `/connections` | 7 full · 3 partial · 16 gap |
| 09 Reports | `/reports` | 4 full · 25 gap |
| 10 HR day-to-day | `/approvals` `/give` `/nominations` `/corrections` | 13 full · 15 gap |

---

## 7. Refusals — the server is the authority

Two layers, and do not collapse them.

**Pre-flight (client, advisory).** From `/rewards/rules` and `/rewards/budgets`, shape the form: show only award types this grantor has a rule for, only recipients inside `recipient_scope`, and the resolved budget's headroom. Purpose is to *avoid* refusals, not predict them. Never block on pre-flight alone.

**Server (authoritative).** Every refusal a user sees renders from the actual error payload.

| code | HTTP | UI behaviour |
|---|---|---|
| `validation_failed` | 400 | `details.fields` → inline on the field. Never a toast. |
| `not_authenticated` | 401 | Sign-in, destination preserved. |
| `permission_denied` | 403 | The control should not have been rendered. Log as a UI bug in dev. |
| `module_disabled` | 403 | **Hide the feature entirely.** Never disable-and-explain. |
| `not_found` | 404 | Also means cross-tenant. Copy must not imply existence. |
| `already_exists` | 409 | Inline; `details.conflict` names the field. |
| `stage_conflict` | 409 | Show the current state, not a failure. `details.current_stage`. |
| `department_not_empty` | 409 | Show `employee_count` / `child_count`. No cascade, no force. |
| `insufficient_balance` | 422 | `required` · `available` · `pocket`. Show the shortfall. |
| `budget_exhausted` | 422 | Name the pot, show the gap in figures, offer the remedy. |
| `approval_required` | 422 | Not an error. Link `details.approval_request_id`. |
| `rate_limited` | 429 | Countdown from `Retry-After`, not a spinner. |
| `internal` | 500 | `details.ref`, copyable. That id is what a bug report needs. |

**Every blocking refusal that can be answered with a symbolic award offers one as a working button inside the refusal.** Being told no with nothing to do next is how recognition dies in month one.

---

## 8. Three structural conflicts — resolve visibly, mark in code

**C1 — Award value is a single fixed integer.** `AwardType.value_amount`. No min, no max, no giver-chooses, no per-band override. There is no slider. Show the fixed value with the resolved budget's headroom beside it so the consequence is visible before submitting. Mark `// CONFLICT C1`; request `value_min` / `value_max` / `value_mode` in `GAPS.md`.

**C2 — Three value kinds.** Rebuild every two-track piece of UI as three lanes. A points award type with no active programme carrying `points_rate` must fail at creation and say why.

**C3 — Approvers come from the org chart.** A step resolves by walking `manager_employee_id` upward from the requester until it finds someone matching the role or band threshold. **There is no configurable chain, so build no chain builder.** Build "Where an approval will land" instead: a read-only preview on `/rules` and on the person panel that walks `manager_chain` and flags a step that resolves to nobody. The only configurable surface is `requires_approval` + `approver_role` on a Rule.

---

## 9. Gap register — build behind the mock, emit `GAPS.md`

For each: implement in `mockAdapter` under `mock/gaps/`, give it a plausible endpoint and envelope, mark the surface `not wired` in dev builds only, and list it with the object it needs and what breaks without it.

| Gap | Proposed endpoint | Why it matters |
|---|---|---|
| Coverage | `GET /reports/coverage` | Distinct recipients ÷ **frozen monthly headcount snapshot**. Neither exists. The only number that cannot be rebuilt later. |
| Recognition gaps | `GET /reports/recognition-gaps` | Never-recognised, manager scorecard. |
| Recognition wall | `GET/POST /rewards/wall-posts`, `:id/hide` | No post, reaction, comment, visibility or private-award object anywhere. |
| Reception screen | `POST /screens/pair`, `GET /screens/:code/feed` | Unauthenticated surface. |
| Reverse a grant | `POST /rewards/grants/:id/reverse` | `certificates/:id/revoke` exists and explicitly does **not** claw back money. |
| Write off, freeze, extend expiry | — | All depend on a reward balance existing. See D4. |
| Bulk grant | `POST /rewards/grants/bulk` | Mirror `employees/import` exactly: 202, batch id, per-row errors. |
| Scheduled sends | `GET/POST /rewards/schedules` | Anniversaries, festivals per location, blackout dates, lead time. Highest-volume path in year one. |
| Tax counter + perquisite export | `GET /reports/tax-exposure`, export kind `payroll_perquisite` | **Nothing tax-related exists in the API at all.** |
| Send back for detail | `POST /approvals/:id/send-back` | Approvals do approve and reject only. |
| HR-scoped audit | `GET /hr/audit` | `/api/audit` is keyed on `ops_user_id` — ops-side only. |
| Catalogue spend rules | — | Platform-owned. Render **read-only, source named**, never as an HR setting. |

---

## 10. Open decisions — switches, not assumptions

| # | Question | Implement as | Default |
|---|---|---|---|
| D1 | Does the ₹15,000 tax layer exist in this product? | Feature flag over the whole tax layer | **off** |
| D2 | Do automatic milestone awards count toward coverage? | Toggle on the coverage report, recalculating both ways | off, labelled |
| D3 | Is the name-free view a permission or cosmetic? | Cosmetic filter, labelled as such | cosmetic |
| D4 | Does an award create an employee balance, or only debit a budget? | Build to the API; register the balance as a gap | budget only |

**D4 is the escalation.** Every strategy document says an award funds a spendable rupee balance with a twelve-month expiry, oldest lot first, lapsing back to the employer. The rewards API has no such object — `wallet-summary` is Flexi-only. Either rewards grants must credit something, or what is being built differs from what has been described. Take this to whoever owns the API before the build reaches `/people`.

---

## 11. Vocabulary

Internal names stay in code. On screen:

| Never | Write |
|---|---|
| grant | award |
| citation | why · the note |
| pot | budget |
| grantor · recipient · band rank | who gives · who receives · level |
| wallet · ledger · credit lot | balance · money record · each award's own expiry |
| perquisite | taxable value |
| tenant | client, or the company's name |
| any error code | a plain sentence — except `details.ref` on a 500 |

A verb keeps its name through the flow: *Approve* produces *Approved*. Errors say what happened and what to do; they do not apologise and are never vague. An empty screen is an invitation to act.

---

## 12. Acceptance scenarios

Every one reachable in under four clicks from seed, with a dev scenario switcher to force the failing paths.

**Happy** — symbolic award to someone never recognised · money award below threshold (201, pot named in the result) · money award needing sign-off (202, appears in the inbox) · approve it (chain completes, `subject_result` carries grant + certificate) · reject with a reason · nominate → shortlist → decide won (one call issues both) · create programme → points award type → grant it · count-capped manager pot draining · import 200 with 3 bad rows · create a template, upload a logo, watch the version bump.

**Refusals** — grant with the pot empty (422, shortfall in figures, symbolic offered) · nomination-only type granted directly (400) · recipient outside `recipient_scope` (403, explained as the rule) · recipient with `band: null` against a band-ceiling rule (403) · approve after someone already did (409) · final approval when the pot emptied while pending (422, **step stays pending**) · decide won with no funding (422, **decision not recorded**) · rename `code` after grants exist (409) · money type with no `value_amount` (400) · delete a department with 38 people (409 with the count) · duplicate band rank (409 with `details.conflict`) · unknown merge token (400 with `details.tokens`) · double submit with one idempotency key (one award) · session expiry (401) · rate limit (429) · server error (500 with a copyable ref).

**Structural** — `modules.rewards` off (section absent, not greyed) · read-only user (no give, no setup) · day one with nothing configured · 12 people with `band: null` · a manager-chain cycle (walk truncates, does not loop) · a sync run failing (banner outranks every number) · a budget owner who has left · a six-person department (count shown, percentage suppressed) · an approval whose role resolves to nobody (stuck, surfaced at the top) · a revoked certificate (verification says revoked, PDF intact, no money moved).

---

## 13. Build order

1. Contract layer — envelope, error typing, cursor helper, idempotency, `me/context` boot, permission and module gates. Tests on §7.
2. `mockAdapter` — every object, enum, error code, latency, scenario switcher. Treat as production code; it is the prototype's backend.
3. Shell — nav built from context, module absence, permission gating, five shared states (loading · empty · error · refused · partial).
4. `/approvals` — twenty minutes a day. If it does not hold, nothing else matters.
5. `/give` — 201 and 202 paths, pre-flight, refusal blocks with the symbolic remedy.
6. `/award-types` · `/programmes` · `/rules` + chain preview.
7. `/budgets` — three scopes, both cap kinds.
8. `/people` — roster, panel, import with per-row errors.
9. `/organisation` — departments tree, bands ladder.
10. `/reports` + exports.
11. `/certificates`.
12. `/connections` · `/modules` · `/changes`.
13. Gap routes — wall, corrections, coverage, scheduled, tax.
14. Unauthenticated surfaces — verify, reception screen.
15. `GAPS.md`, complete, with a proposed endpoint per gap.

---

## 14. Done means

- [ ] No component calls `fetch`; mock → live is one env flag.
- [ ] All money is integer paise; formatting happens only at render.
- [ ] Every list is cursor-paged; no offset control exists in the codebase.
- [ ] Every money-moving POST holds one idempotency key across retries; a replay shows the original result.
- [ ] All 17 routes render, each with loading, empty, error, refused and partial states.
- [ ] Every error code in §7 has a distinct, tested treatment. `module_disabled` hides; `permission_denied` does not.
- [ ] Every blocking refusal that can be answered with a symbolic award offers one as a button.
- [ ] All 277 fields render with their owner tag, each reachable from exactly one route; all 37 fixed rules and 67 edge cases sit on the route they belong to.
- [ ] Three value kinds handled everywhere; nothing assumes money-or-nothing.
- [ ] No approval chain builder exists; the chain preview walks `manager_chain` and flags an unresolvable step.
- [ ] All acceptance scenarios in §12 run, failing ones reachable from the scenario switcher.
- [ ] `GAPS.md` emitted, complete, with a proposed endpoint per gap; dev builds mark those surfaces.
- [ ] Keyboard: the approval inbox is clearable without a mouse. Focus visible. Reduced motion respected.
- [ ] No banned vocabulary anywhere, including toasts and error strings.
