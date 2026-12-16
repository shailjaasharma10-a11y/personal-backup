# Frontend integration contract

Answers the HR portal team's wiring review
(`recognition-wiring-map.html`, 26 Aug 2026). All four mismatches it found were
**verified against the live database** and are now resolved — three in the
backend, one documented as a hard contract.

Fetch the machine-readable version and assert against it at build time:

```sql
select public.api_contract();
```

---

## 1. Money — the 100× error ⚠️ **contract, not a code change**

**The review is right.** A live order row reads `total_price: 250.00` — that is
**₹250 in rupees**, not 250 paise. The prototype assumes integer paise
everywhere and divides by 100 to display, so wired naively every figure on
every screen is wrong by two orders of magnitude.

**Why the backend was not converted to paise:** numeric rupees is what the
0001–0018 tables already use (`variant.price`, `mrp`, `vendor_cost`) and what
891 synced Gyftr rows, six real orders and every seeded price hold today.
Rewriting all of that to match a prototype is the larger and riskier change.

**Convert at the adapter boundary, in one place.** `api_contract()` lists all
**22 money-bearing fields** so the conversion can be asserted rather than
remembered.

## 2. Identifiers ✅ **fixed**

`give_reward()` takes `p_award_type_id uuid`, which gave the client no way to
turn `'SPOT'` into an id without a lookup table it maintains by hand.

**Added `give_reward_by_code(p_award_code, ...)`** — same behaviour, addressed
by the readable code, resolved within the caller's own client.

On employees the review's instinct is correct and worth stating: the join key
for an HRMS sync is **`hrms_employee_id`** (`'ACME-44192'`), not the internal
`id` (`'EMP-8821'`). `give_reward` takes the internal `EMP-` id.

## 3. Error envelope ✅ **fixed**

Domain errors come back **inside a 200 payload** as `{ok:false, error:<code>,
...details}` — never as a PostgREST SQLSTATE. PostgREST's `{code,message,
details,hint}` is a *transport* error and is a separate concern for the adapter.

**Added `public.error_catalogue`** — 25 domain codes with title, message,
`detail_keys` and `retryable`, readable by `anon` and `authenticated`. Error
copy lives in one place instead of being duplicated in the browser:

```
insufficient_balance  "You are short by {shortfall}."   {required, available, shortfall, pocket}
budget_exhausted      "This budget has {remaining} left…" {budget_id, remaining, required}
```

## 4. Permissions vs roles ✅ **fixed**

`me_context()` returned `roles: []`; `can(p)` tests permission strings.

**`me_context()` now returns both.** `permissions` is the flat list the client
gates on, expanded **server-side** — putting that expansion in the browser
would let client and server disagree about what a role carries. `roles` is kept
for anything needing the coarser grouping.

Modules were already compatible: the client reads `{flexi, rewards,
voucherify}` and the backend returns those plus `approvals`, `hrms_sync`,
`certificates` and `gyftr`.

---

## Two corrections the review makes to itself — both right

**Tax is not absent.** `hrms.wallet_ledger` carries `taxable` alongside
`period_key`, `benefit_id`, `direction` and `entry_type`. A per-person,
per-period taxable-value counter is derivable today.

**A wallet layer exists that the prototype doesn't model.** Pockets, ledger,
claims, affordability and cancellation are all live. `order_journey` already
includes `hr`, `funded_by` includes `budget` and `policy`, and
`storefront_order` has `client_id`, `employee_id` and `approval_request_id`.

## What the review couldn't verify, and why it's correct

> *"Only `public` and `graphql_public` are exposed to PostgREST … the five
> `my_*` views filter on `current_employee_id()`, which is null for the service
> role, so all five return zero rows."*

**Both observations are accurate and neither is a bug.** The reward tables live
in `hrms`, which is deliberately not exposed — the storefront reaches them only
through `SECURITY DEFINER` RPCs in `public`. And the `my_*` views returning zero
rows is the **mocked-auth** problem: `auth.users` is empty, so
`current_employee_id()` is null for every caller.

**Until real Supabase auth is wired, those views return nothing for anyone.**
That is the single biggest blocker to end-to-end testing, and it is not
something the frontend can work around.

---

## The six shapes the review could not reach

They were blocked by PostgREST (`hrms` unexposed, `GET /rpc` refuses VOLATILE
functions) and by mocked auth. Read from the database directly and recorded here
so nobody has to guess:

### `give_reward(uuid, text, text, text) -> jsonb`

```json
{ "ok": true,  "grant_id": "…", "status": "issued",
  "amount": 2500.00, "points": null, "ledger_id": "…" }

{ "ok": true,  "grant_id": "…", "status": "pending_approval" }

{ "ok": false, "error": "budget_exhausted",
  "budget_id": "…", "remaining": 1200.00, "required": 2500.00 }
```

`amount` is **rupees**. Errors: `no_employment`, `module_disabled`,
`recipient_not_found`, `cannot_self_award`, `award_type_not_found`,
`not_permitted`, `recipient_band_too_senior`, `not_your_report`,
`not_your_department`, `no_budget`, `budget_exhausted`.

### `my_grantable() -> jsonb`

Array of what the caller may give *right now* — the intersection of their roles,
the active rules, and remaining budget, so the UI never offers a refusable award:

```json
[{ "rule_id": "…", "award_type_id": "…", "award_code": "SPOT",
   "award_label": "Spot award", "value_kind": "money", "value_amount": 2500.00,
   "points": null, "icon": null, "recipient_scope": "direct_reports",
   "recipient_max_band_id": "BND-M3", "requires_nomination": false,
   "requires_approval": true, "budget_source": "department_budget",
   "budget_id": "…", "max_per_period": 4,
   "budget_remaining": 47500.00, "awards_remaining": 9 }]
```

`budget_remaining` / `awards_remaining` are `null` when that cap is not set —
meaning **uncapped**, not unknown.

### Table shapes

| Table | Columns |
|---|---|
| `hrms.award_type` | `id, programme_id, client_id, code, label, description, value_kind, value_amount, points, icon, certificate_template_id, requires_nomination, max_per_grantor_per_period, active, created_at, updated_at` |
| `hrms.reward_budget` | `id, programme_id, client_id, scope, scope_id, amount, award_count, period, period_key, owner_employee_id, active, created_at, updated_at` |

`value_kind` is `money` \| `points` \| `symbolic`, and a check constraint enforces
coherence: money implies `value_amount`, points implies `points`, symbolic
implies neither. **A symbolic award never touches a budget or a wallet** — a
thank-you must not need funding.

`reward_budget.scope` is `client` \| `department` \| `manager`, capped by `amount`
**and/or** `award_count`, either nullable, at least one set. A manager budget is
often "12 spot awards a quarter", not a rupee figure.

## Their drift caveat — verified exactly right

They flagged that `SCHEMA 2.md` (14 Aug) had gone stale. Every figure checks out
against the live database today:

| | Their reading | Live now |
|---|---|---|
| Bank verified | 21 | **21** ✅ |
| PAN verified | 21 | **21** ✅ |
| GSTIN active | 20 | **20** ✅ |
| Stage `Live` | 77 | **77** ✅ |
| Recognition listings | 4 | **4** ✅ |

**Read the database, not the document** — their advice, and it held.

## Their method was sound

Every call a `GET`; functions via `GET /rpc/…`, which PostgREST refuses on
VOLATILE functions, so no mutating function could have run. Counts from
`Prefer: count=exact` headers. Nothing was written, altered or refreshed —
confirmed against our own audit trail.
