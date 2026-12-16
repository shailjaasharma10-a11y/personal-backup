# The clone

A local, writable stand-in for the WorkPerks Supabase. Reads were copied from the real
database once; every write since lands in `clone/data/*.json` and stays there.

The point: the customer's database must never be written to, but a portal you cannot add
anything to is not much of a portal.

## Run it

```
node clone/server.mjs                 # http://localhost:5175/rest/v1/
```

Then point the portal at it:

```
set -a && . hr-console/.env.local && set +a
CLONE_URL=http://localhost:5175 node wired/serve.mjs    # http://localhost:5174/
```

Without `CLONE_URL` the portal talks to the real database instead, read-only, with every
write refused at the proxy.

## What was cloned

`clone/scripts/snapshot.mjs` — **7,942 rows across 49 relations**, every request a GET.
`clone/data/_manifest.json` records the row count, the true source count, and whether the
copy was truncated.

**The `hrms` tables could not be cloned.** PostgREST does not expose that schema — the
storefront reaches it only through `SECURITY DEFINER` functions. So `clone/scripts/
extract-hrms.mjs` seeds them instead: employees, departments, bands, award types, budgets,
rules, grants, approvals, nominations, certificates and templates.

**Money is converted once, on the way in.** The prototype holds paise; the real backend holds
numeric rupees. The clone follows the **backend**, so anything built against it stays correct
when pointed at the real database. Spot award: `250000` paise → `2500.00` rupees.

## Adding users

```
curl -X POST http://localhost:5175/rest/v1/employee \
  -H 'Content-Type: application/json' \
  -d '{"id":"EMP-9101","hrms_employee_id":"ACME-77777","name":"Aisha Khan",
       "email":"aisha@acme.com","band_id":"BND-M2","department_id":"DEP-ENG",
       "manager_employee_id":"EMP-4410","status":"active"}'
```

It persists to `clone/data/hrms.employee.json` and survives a restart.

**Two ids, and they never share a field.** `id` (`EMP-9101`) is internal and is what
`give_reward` takes. `hrms_employee_id` (`ACME-77777`) is the HR system's key and the join
key for a sync.

## Constraints it enforces

Because a clone that accepts anything teaches you nothing:

| Rule | Response |
|---|---|
| Duplicate primary key | `409` SQLSTATE `23505` |
| Duplicate `hrms_employee_id` | `409` `23505` — it is unique per client |
| Unfiltered `PATCH` / `DELETE` | `400` `PGRST103` — as PostgREST does. An unfiltered DELETE emptied the employee table once during testing; this is why the guard exists |
| Awarding yourself | `cannot_self_award` |
| Empty citation | `validation_failed` with `missing: ['citation']` |
| Budget cannot cover it | `budget_exhausted` with `remaining` and `required` |
| Replayed `Idempotency-Key` | the **original** grant, `replayed: true` — never a second one |
| Symbolic award | issued with **no budget touched** — a thank-you must not need funding |
| Points award | no rupee budget attached |
| Writing to a `my_*` view | `405` — they are views |

## Functions

`me_context` · `my_grantable` · `current_employee_id` · `api_contract` · `give_reward` ·
`give_reward_by_code`

`give_reward` does the real work: resolves the budget **server-side**
(manager → department → client), debits it, raises an approval when the rule needs one, and
issues a frozen certificate carrying its own `template_version`, `rendered_values` and
`serial`.

## Who you are signed in as

The real database cannot answer this — `auth.users` is empty, so `current_employee_id()` is
null for everybody. The clone can, which is why the employee-scoped journeys actually work
here.

```
curl http://localhost:5175/rest/v1/auth/as                       # who, and who else there is
curl -X POST http://localhost:5175/rest/v1/auth/as \
  -H 'Content-Type: application/json' -d '{"employee_id":"EMP-8821"}'
```

Switch to someone with no reports and watch `my_grantable()` shrink.

## Re-cloning

```
set -a && . hr-console/.env.local && set +a
node clone/scripts/snapshot.mjs      # re-copy from the real database (GET only)
node clone/scripts/extract-hrms.mjs  # re-seed the hrms tables — DISCARDS local changes
```
