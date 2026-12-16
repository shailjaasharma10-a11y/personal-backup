# Edge cases and scenarios

Mapped against the live database on 31 August 2026. Every code below is real — read from
`public.error_catalogue` — and every "what the screen does" is what the wired prototype
actually does today, not what it should eventually do.

---

## 1. The 25 domain error codes

Domain failures arrive **inside HTTP 200** as `{ok:false, error:'<code>', ...details}`.
The status column is what the REST service will use when it exists; it is **never** what the
client branches on.

| Code | HTTP | Title | Detail keys | Retry? |
|---|---|---|---|---|
| `approval_required` | 202 | Sent for approval | approval_request_id | no |
| `award_type_not_found` | 404 | Unknown award | code | no |
| `budget_exhausted` | 422 | Budget exhausted | budget_id,remaining,required,awards_remaining | no |
| `cannot_self_award` | 422 | Cannot self-award | — | no |
| `department_not_empty` | 409 | Department in use | employee_count,child_count | no |
| `expired` | 410 | Expired | end_date | no |
| `insufficient_balance` | 422 | Not enough balance | required,available,shortfall,pocket | no |
| `internal` | 500 | Something went wrong | ref | yes |
| `module_disabled` | 403 | Not available | module | no |
| `no_budget` | 422 | No budget available | budget_source | no |
| `no_employment` | 422 | Not linked to an employer | — | no |
| `not_authenticated` | 401 | Signed out | — | no |
| `not_cancellable` | 409 | Cannot cancel | status | no |
| `not_found` | 404 | Not found | — | no |
| `not_permitted` | 403 | Not allowed | — | no |
| `not_revealable` | 409 | Not available | status | no |
| `not_your_department` | 422 | Outside your department | — | no |
| `not_your_report` | 422 | Not your report | — | no |
| `permission_denied` | 403 | Not allowed | permission | no |
| `rate_limited` | 429 | Too many attempts | retry_after | yes |
| `recipient_band_too_senior` | 422 | Band not eligible | — | no |
| `recipient_not_found` | 404 | Employee not found | — | no |
| `slot_taken` | 409 | Slot taken | — | yes |
| `stage_conflict` | 409 | Already changed | current_stage,submitted_at | yes |
| `validation_failed` | 400 | Check the form | fields,missing | no |

Two more the catalogue does not carry:

| Code | HTTP | Source | Note |
|---|---|---|---|
| `already_exists` | 409 | prototype copy, verbatim | Name or code collision. |
| `compliance_open` | 422 | written here, agreed 31 Aug | `details.issues[]`. Should move into `error_catalogue`. |

And one that is **client-origin and never sent by any server**:

| `not_implemented` | — | this adapter | A route the UI knows about that no transport serves. Reads "not built yet", offers no retry. |

---

## 2. Money — the highest-consequence edge case

The database stores numeric **rupees**; this frontend's formatter is `fmt = p => '₹'+(p/100)`,
so it renders **paise**. The adapter multiplies by 100 at the boundary and nowhere else.

| Input from DB | Stored as | Adapter emits | Screen shows |
|---|---|---|---|
| `250.00` | rupees | `25000` | ₹250.00 |
| `2500` | rupees | `250000` | ₹2,500.00 |
| `"47500.00"` (PostgREST numeric-as-string) | rupees | `4750000` | ₹47,500.00 |
| `null` | **uncapped** | `null` | — (never "₹0.00") |
| `0` | zero | `0` | ₹0.00 |

**The failure this prevents:** unconverted, ₹2,500 renders as ₹25.00. Both are plausible
amounts, so nothing looks wrong. Eight tests cover this conversion; `award_count`,
`budget_id` and every other non-money field are left untouched by name.

**Still open:** `award_count` and `awards_remaining` are counts, not money. A budget capped
only by count has `amount: null`, and any screen showing "₹0 left" for one is wrong.

---

## 3. Award kind × funding

`value_kind` is `money | points | symbolic`, and a check constraint enforces coherence.

| Kind | Touches a budget? | Screen must show | Failure if confused |
|---|---|---|---|
| `money` | yes | rupee figure, budget remaining | — |
| `points` | no (points balance) | points, never rupees | Points formatted as money reads as a 100× error |
| `symbolic` | **never** | no figure at all | A thank-you appearing to cost money, or blocked by `budget_exhausted` |

**A symbolic award must never be refused for funding.** If `budget_exhausted` ever comes back
for one, that is a backend bug, not a UI state.

---

## 4. Budget caps

`reward_budget` is capped by `amount` **and/or** `award_count`, either nullable, at least one set.

| `amount` | `award_count` | Means | Screen |
|---|---|---|---|
| set | null | rupee cap only | "₹47,500 left" |
| null | set | count cap only — e.g. "12 spot awards a quarter" | "9 awards left" |
| set | set | both apply; **whichever runs out first** | show both |
| null | null | invalid — constraint forbids it | if seen, treat as data error |

`budget_remaining` / `awards_remaining` of `null` means **uncapped**, not unknown and not zero.

---

## 5. Giving an award — every branch

| Scenario | Server returns | Screen |
|---|---|---|
| Issued outright | `{ok:true, status:'issued', grant_id, amount, ledger_id}` | "Given" + certificate ready |
| Rule needs sign-off | `{ok:true, status:'pending_approval', approval_request_id}` | "Sent for sign-off" — button said so **before** the click |
| Caller has no employment row | `no_employment` | *(what the live DB returns today for every caller)* |
| Awarding yourself | `cannot_self_award` | refused |
| Recipient outranks the rule | `recipient_band_too_senior` | refused |
| Recipient not a direct report | `not_your_report` | refused |
| Recipient outside your department | `not_your_department` | refused |
| Unknown award code | `award_type_not_found` + `{code}` | refused |
| Recipient does not exist | `recipient_not_found` | refused |
| No budget resolves | `no_budget` + `{budget_source}` | refused |
| Budget cannot cover it | `budget_exhausted` + `{remaining, required}` | "Short by ₹X — ₹Y left, ₹Z needed" + offer a symbolic award instead |
| Recognition not in the plan | `module_disabled` + `{module}` | feature absent entirely |
| Missing citation | `validation_failed` + `{fields, missing}` | field-level |

**Idempotency.** Every money-moving POST carries `Idempotency-Key`. A replay returns the
original result. The prototype sends the key and ignores the replay signal, so a retried
grant looks like a fresh one — the React build surfaces it; **the wired prototype does not
yet**, because PostgREST has no `Idempotency-Replayed` header and `give_reward` does not
report a replay in its body. *Gap for the backend.*

---

## 6. Approvals

| Scenario | Result |
|---|---|
| Someone else decided it first | `stage_conflict` + `{current_stage, submitted_at}` — "Already handled" |
| Budget ran dry while it waited | `budget_exhausted` — stays in the queue, nothing saved |
| Two approvers open the same one | first wins; second gets `stage_conflict` |
| Nobody in the reporting line can sign | chain walks `manager_employee_id` server-side and finds nobody — **it sits forever**; the screen must say so |
| Reporting line loops | same symptom, different cause; needs a server-side cycle guard |
| Approver has left the company | budget owner `status: 'exited'` — nobody gets the alert |

The inbox is `GET /api/approvals/inbox` — **only what awaits this user**. Listing all
approvals shows admins other people's queues and inflates the badge.

---

## 7. Modules

`flexi`, `rewards`, `voucherify` (plus `approvals`, `hrms_sync`, `certificates`, `gyftr`) are
per-client toggles and **any mix is valid**. Read before rendering navigation.

- A disabled module removes its feature **entirely** — absent, not greyed out, not disabled.
- This is why `module_disabled` (403) is a distinct code from `permission_denied` (403):
  same status, completely different meaning and different remedy.
- **Today every module reads `false`** for every caller, so the wired page shows a console
  with no features — which is correct, not broken.

---

## 8. Permissions

Gate on `permissions[]`, expanded **server-side**. Never on a role name.

| Scenario | Correct behaviour |
|---|---|
| Read-only user | write affordances absent, reads still work |
| Permission removed mid-session | next call returns `permission_denied` + `{permission}` |
| Role carries a permission the client doesn't know | still works — client never expands roles |

---

## 9. Session and auth

| Scenario | Behaviour |
|---|---|
| Session expires mid-edit | first call returns `not_authenticated` → sign-in, **draft preserved, returns to the record** |
| Never signed in | indistinguishable from expired **before the first call** — an HttpOnly cookie is unreadable to JS, so the 401 is the only signal |
| OTP expired | `expired` + `{end_date}` |
| Too many OTP requests | `rate_limited` + `{retry_after}` |

**The blocker:** `auth.users` is empty, so `current_employee_id()` is null for **every**
caller including service_role, and all five `my_*` views return zero rows. Nothing in the
frontend can work around this.

---

## 10. People and the HRMS

| Scenario | Behaviour |
|---|---|
| Local edit vs nightly sync | `PATCH` writes **local overrides only — HRMS wins on the next sync**. The screen must say so or people lose work silently. |
| Two ids | `hrms_employee_id` (`ACME-44192`) is the sync join key; `id` (`EMP-8821`) is internal and is what `give_reward` takes. **They must never share a field.** |
| Someone leaves | `status: 'exited'`, never deleted — ledger history survives |
| Import is upsert | keyed on `hrms_employee_id`; never deletes |
| Person has no band | awards with a level limit skip them entirely — needs a visible warning |
| Sync stopped overnight | list is stale but not wrong; say when it last ran |

---

## 11. Departments

A **tree** with nullable `parent_id` — not a flat list.

| Scenario | Behaviour |
|---|---|
| Delete with people still in it | `department_not_empty` + `{employee_count, child_count}` |
| Delete with child teams | same code, `child_count` populated |
| Three levels deep | must render; a two-level renderer silently drops the third |
| Move a team | takes its budget with it |

---

## 12. Certificates

| Scenario | Behaviour |
|---|---|
| Rebrand after issuing | **issued certificates are frozen** — `template_version` + `rendered_values` + `serial` travel with the file |
| Unknown merge token | prints **exactly as written**; must be flagged before use |
| Editing a template | no update route exists — `POST` creates; **there is no documented PUT** |
| Global library template | `client_id: null` — shared, uneditable |
| Revoking | certificate invalid, **no money moves** |

Backend merge tokens: `{{recipient_name}} {{award_label}} {{citation}} {{grantor_name}}
{{issued_on}} {{client_logo}} {{serial}}`. The prototype's `name/award/reason/given_by/
date/logo/number` are **not** these.

---

## 13. Lists and pagination

All lists are `?limit=&cursor=`, default 50, **max 200**. Offsets are unsupported — they
drift when rows are inserted mid-scroll, which for an HRMS syncing nightly is routine.

| Scenario | Behaviour |
|---|---|
| More than 200 requested | clamped to 200 |
| Rows inserted mid-scroll | cursor is stable; an offset would duplicate or skip |
| No prototype screen pages | every list silently truncates at the server cap |

---

## 14. Transport vs domain — never collapsed

| Layer | Shape | Treatment |
|---|---|---|
| Transport | non-2xx PostgREST `{code, message, details, hint}` — SQLSTATE or `PGRST*` | diagnostic; **never shown as domain copy** |
| Domain | HTTP 200 `{ok:false, error:'<code>', ...}` | the code the UI branches on |
| Network | fetch throws | "We could not reach the server" |
| Non-JSON | HTML error page from a proxy | transport, not domain |

**Not ported from the prototype:** its status→code fallback mapped 409 to `conflict` (not one
of its own codes, so it rendered the generic message), 422 to `validation_failed` (swallowing
`budget_exhausted` and its shortfall), and let 400/401 fall to `internal` — so an expired
session never reached sign-in.

---

## 15. The seven demo scenarios

Kept from the prototype, because they are how failure states get demoed without breaking a
real environment.

| Toggle | Forces |
|---|---|
| Recognition isn't in the plan | `modules.rewards = false` |
| People list has stopped updating | sync failure on the people list |
| Budgets have run dry | `budget_exhausted` with a real shortfall |
| A colleague got there first | `stage_conflict` |
| Something breaks at our end | `internal` + `{ref}` |
| Too many changes at once | `rate_limited` + `{retry_after}` |
| Signed in with read-only access | permissions filtered to reads |

---

## 16. What cannot be exercised at all today

Everything employee-scoped, because `auth.users` is empty:
Home · Give recognition · Approvals · Nominations · Issued certificates · Reports · My requests

Everything needing the HR portal service, because `hrms` is not exposed to PostgREST and no
function covers it: People · Teams · Levels · Budgets (admin view) · Award types · Templates
· Module toggles · Exports · HRMS integration

Both are reported honestly on screen rather than filled with sample data.
