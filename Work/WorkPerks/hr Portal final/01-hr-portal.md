# HR portal API

The employer-side configurator. An HR admin at a client company sets who may
spend what.

**Base:** `http://localhost:3005/api` · **Auth:** cookie session · **Status:** to be built

Every request is scoped to the caller's `client_id`. A user may never read or
write another client's rows — enforced server-side, not by a query param.

## What exists today

Nothing. No HR app, no tables. The storefront already branches on `funded_by`
but has no budgets to read.

---

## Context

Call this first. It drives what the shell renders.

```http
GET /api/me/context
```
```json
{
  "user": { "id": "...", "name": "Anita Rao", "email": "anita@acme.com" },
  "client": { "id": "CLI-ACME", "name": "Acme Corp" },
  "permissions": ["hr.config.read", "hr.config.write", "reward.approve"],
  "modules": { "flexi": true, "rewards": true, "voucherify": false }
}
```

**`modules` is the gate.** If `flexi` is false there is no flexi navigation, no
pocket editor, nothing — not a disabled state, absent.

---

## Client & org structure

```http
GET   /api/client                      -> the caller's client
PATCH /api/client                      { name, logo_url, ... }

GET   /api/client/modules              -> { flexi: true, rewards: true, voucherify: false }
PATCH /api/client/modules              { rewards: false }   # ops-only permission

GET   /api/departments                 -> tree, parent_id nullable
POST  /api/departments                 { name, code, parent_id? }
PATCH /api/departments/:id
DELETE /api/departments/:id            # 409 if employees still attached

GET   /api/bands                       -> ranked ladder, ascending
POST  /api/bands                       { code: "M3", label: "Manager III", rank: 30 }
PATCH /api/bands/:id
```

`band.rank` is an integer and load-bearing: "a manager may reward at or below
their own band" is a `rank` comparison. `employee.grade` keeps the raw HRMS
string; `band_id` is the resolved ladder position.

---

## Employees

Employees are **synced from an HRMS**, not authored here. `hrms_employee_id` is
the sync key and is unique per client.

```http
GET   /api/employees?q=&department_id=&band_id=&status=&limit=&cursor=
GET   /api/employees/:id
POST  /api/employees/import            # CSV or JSON array, upsert on hrms_employee_id
GET   /api/employees/import/:batch_id  -> { total, created, updated, errors[] }
PATCH /api/employees/:id               # local overrides only; HRMS wins on next sync
```

```json
{
  "id": "EMP-8821",
  "hrms_employee_id": "ACME-44192",
  "name": "Rahul Menon",
  "email": "rahul@acme.com",
  "grade": "M3",
  "band": { "id": "BND-M3", "code": "M3", "rank": 30 },
  "bu": "Technology",
  "team": "Platform",
  "department_id": "DEP-ENG",
  "manager_employee_id": "EMP-4410",
  "status": "active"
}
```

Import is **upsert, never delete**. A leaver is `status: "exited"`, so their
ledger history survives.

---

## Flexi  — requires `modules.flexi`

One purse per employee, carved into pockets bound to catalogue categories.

```http
GET   /api/flexi/plans
POST  /api/flexi/plans                 { name, period, effective_from, effective_to, carry_over }
PATCH /api/flexi/plans/:id
POST  /api/flexi/plans/:id/publish     # locks allocations, opens enrolment

GET   /api/flexi/plans/:id/pockets
POST  /api/flexi/plans/:id/pockets     { benefit_id: "SUB-GYM", label: "Gym & fitness", spend_rule: "strict" }
DELETE /api/flexi/pockets/:id

GET   /api/flexi/plans/:id/allocations           -> the band × pocket grid
PUT   /api/flexi/plans/:id/allocations           # bulk replace
```

`benefit_id` points at the live taxonomy. Seven categories are already tagged
`funded_by = 'flexi'`: `SUB-GYM`, `SUB-STU`, `SUB-BOO`, `SUB-MOB`, `SUB-COW`,
`SUB-CAF`, `SUB-PER`. A pocket bound to `SUB-GYM` spends only on catalogue rows
under that benefit — no second category list to maintain.

`spend_rule`: `strict` (only this category) or `preferred` (overflow to
unallocated once empty).

```json
// PUT allocations
{ "allocations": [
  { "band_id": "BND-M3", "pocket_id": "PKT-GYM", "amount": 1800000 },
  { "band_id": "BND-M3", "pocket_id": "PKT-BOO", "amount":  600000 }
]}
```

---

## Rewards — requires `modules.rewards`

```http
GET   /api/rewards/programmes
POST  /api/rewards/programmes          { name, period, effective_from, effective_to, points_rate? }

GET   /api/rewards/award-types
POST  /api/rewards/award-types
```
```json
{
  "code": "SPOT",
  "label": "Spot award",
  "value_kind": "money",         // money | points | symbolic
  "value_amount": 250000,        // paise, when money
  "points": null,                // when points
  "certificate_template_id": "TPL-SPOT",
  "requires_nomination": false
}
```

`value_kind` decides everything downstream: `money` debits a budget, `points`
credits a points balance, `symbolic` costs nothing (a "thank you" must not need
a budget).

### Budgets — three tiers, money and/or count

```http
GET  /api/rewards/budgets?scope=&period_key=
POST /api/rewards/budgets
```
```json
{
  "scope": "department",          // client | department | manager
  "scope_id": "DEP-ENG",
  "amount": 60000000,             // ₹6,00,000 — nullable
  "award_count": null,            // or 12 awards/quarter — nullable
  "period": "quarterly",
  "owner_employee_id": "EMP-4410"
}
```

Either cap may be null; at least one must be set. A manager budget is often
"12 spot awards a quarter", not a rupee figure.

### Rules and grants

```http
GET  /api/rewards/rules
POST /api/rewards/rules
```
```json
{
  "grantor_role": "manager",
  "grantor_min_band_id": "BND-M2",
  "award_type_id": "AWD-SPOT",
  "recipient_scope": "direct_reports",   // direct_reports | department | client
  "recipient_max_band_id": "BND-M3",
  "max_per_period": 4,
  "requires_approval": true,
  "approver_role": "hr_admin"
}
```

```http
POST /api/rewards/grants               # Idempotency-Key required
```
```json
{ "award_type_id": "AWD-SPOT", "recipient_employee_id": "EMP-8821",
  "citation": "Shipped the migration a week early.", "budget_id": "BDG-ENG-Q3" }
```

`201` when issued outright; `202` with `{ approval_request_id }` when the rule
requires sign-off. `422 budget_exhausted` when the pot cannot cover it.

### Employee of the month — nominated, then judged

```http
POST /api/rewards/nominations          { award_type_id, nominee_employee_id, justification }
GET  /api/rewards/nominations?award_type_id=&period_key=&outcome=
POST /api/rewards/nominations/:id/decide  { outcome: "won"|"shortlisted"|"rejected", note? }
```

Deciding `won` issues the grant, which issues the certificate. One call.

---

## Approvals

Generic engine. Serves reward grants, high-value orders and policy purchases.

```http
GET  /api/approvals/inbox              -> awaiting THIS user
GET  /api/approvals/:id
POST /api/approvals/:id/approve        { note? }
POST /api/approvals/:id/reject         { reason }
```
```json
{
  "id": "APR-771",
  "subject_type": "reward_grant",
  "subject_id": "GRT-1180",
  "requested_by": "EMP-4410",
  "current_step": 1,
  "steps": [
    { "step": 1, "approver_role": "hr_admin", "status": "pending" }
  ],
  "summary": "Spot award ₹2,500 to Rahul Menon"
}
```

Approver resolution walks `manager_employee_id`, so the chain comes from the org
structure, not a hardcoded list.

---

## Certificates

```http
GET   /api/certificates/templates      # client's own + global library
POST  /api/certificates/templates      { name, body_html, orientation, page_size }
POST  /api/certificates/templates/:id/assets   # multipart: logo, signature, seal
GET   /api/certificates/:id            -> issued certificate + file URL
POST  /api/certificates/:id/revoke     { reason }
```

A template with `client_id: null` is global — that is how a stock library and
custom designs share one table.

**Issued certificates are frozen.** Each stores `template_version` and
`rendered_values` alongside the file, so a rebrand cannot retroactively alter a
certificate already given. `serial` makes public verification possible later.

Merge tokens: `{{recipient_name}} {{award_label}} {{citation}} {{grantor_name}}
{{issued_on}} {{client_logo}} {{serial}}`

---

## Reporting

```http
GET /api/reports/wallet-summary?period_key=   -> allocated, spent, lapsed by band/department
GET /api/reports/reward-summary?period_key=   -> grants by type, budget utilisation
GET /api/reports/exports                       { kind, period_key } -> async, poll for URL
```
