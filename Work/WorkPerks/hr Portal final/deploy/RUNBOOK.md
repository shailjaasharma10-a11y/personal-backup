# Deploying the HR portal

Written 17 September 2026. Covers the six migrations in `deploy/sql/`, the Vercel
configuration, and what still will not work afterwards.

**None of this has been run.** Every migration is parse-checked against the real
PostgreSQL grammar, plpgsql bodies included — that catches syntax, not whether a
column exists or a rule is right. Read step 0 before anything else.

---

## Step 0 — Do not run this against the customer database first

There is one Supabase project, it holds real customer data, and there is no
staging. Take a branch or a restored copy and run steps 1–4 there. The whole
point of the reconcile in step 1 is that it will find mismatches, and finding
them on production is finding them the expensive way.

    # Supabase branching, or a restore into a scratch project
    supabase branches create flexi-migration

---

## Step 1 — Reconcile the assumptions (the risky part)

`hrms` is not exposed to PostgREST, so **ten tables could not be read** while
this was written. Their column names come from what the portal's own data layer
reads and writes. Every one needs checking before a migration runs.

    select table_name, column_name, data_type
      from information_schema.columns
     where table_schema = 'hrms'
       and table_name in ('employee','client','employee_access','role_permission',
                          'access_request','approval','reward_grant','reward_budget',
                          'award_type','reward_rule')
     order by table_name, ordinal_position;

What the migrations expect:

| Table | Columns used |
|---|---|
| `employee` | `id, name, email, client_id, band_id, status, tax_regime, auth_user_id*` |
| `client` | `id, name, city` |
| `employee_access` | `employee_id, role, status, permissions, granted_by, granted_at, requested_at` |
| `role_permission` | `role, permission` |
| `access_request` | `id, employee_id, employee_name, asked_for, reason, status, requested_at, decided_by, decided_at` |
| `approval` | `id, status, subject_id, decided_by, decided_at` |
| `reward_grant` | `id, status, amount, budget_id, granted_by` |
| `reward_budget` | `id, scope, scope_id, amount, spent, reserved, awards_used, period, period_key, source` |
| `award_type` | `id, code, label, value_kind, value_amount, active, source` |
| `reward_rule` | `award_type_id, requires_approval` |

\* `auth_user_id` is added by 002. Everything else must already be there.

**`employee_access` needs a unique constraint on `employee_id`** — 005 uses
`on conflict (employee_id)`. If it has none, add one first or that insert fails.

**`award_type` and `reward_budget` need a `source` column** for the policy lock
to have anything to test. If they do not have one:

    alter table hrms.award_type    add column if not exists source text not null default 'hr';
    alter table hrms.reward_budget add column if not exists source text not null default 'hr';

Two objects outside `hrms` are also required, and both were verified present on
17 Sep 2026: `public.error_catalogue` (27 rows) and `public.my_wallet_ledger`.

---

## Step 2 — Run the migrations, in order

The order is not cosmetic. Each file references things the previous ones define;
this was checked by extracting every object each file defines against every
object it references.

    psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f deploy/sql/001-flexi-schema.sql
    psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f deploy/sql/002-auth-and-rpcs.sql
    psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f deploy/sql/003-flexi-write-rpcs.sql
    psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f deploy/sql/004-policy-lock.sql
    psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f deploy/sql/005-rewards-rpcs.sql
    psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f deploy/sql/006-error-catalogue.sql

`ON_ERROR_STOP=1` matters: each file is one transaction, and without it psql
carries on after a failed statement and reports success at the end.

| File | What it does | Depends on |
|---|---|---|
| 001 | Flexi tables; maps `flexi_ledger` onto `my_wallet_ledger` | `my_wallet_ledger`, `current_employee_id` |
| 002 | `employee.auth_user_id`, real `me_context()`, RLS, `public` views | `hrms.employee`, `client`, `employee_access`, `role_permission` |
| 003 | Flexi write RPCs + `flexi_err()` | 001, 002, `error_catalogue` |
| 004 | Policy lock triggers, `policy_rule`, `apply_policy()` | 003, `award_type`, `reward_budget`, `reward_rule` |
| 005 | `decide_reward`, `request_access`, `decide_access`, `my_access_requests` | 003, `approval`, `reward_grant`, `access_request` |
| 006 | The `already_exists` catalogue row | `error_catalogue` |

**006 inserts a row into your live database.** It is the only one that writes
data rather than defining shape. It is idempotent (`on conflict do nothing`).

---

## Step 3 — Implement the ledger seam

`hrms.flexi_post_ledger` is a **stub that raises on purpose**. Until it is
replaced, publishing a plan and paying a claim both fail loudly.

It raises rather than no-ops deliberately: a silent stub would let publish report
*"credited 120 people"* having moved nothing.

Replace its body with an insert against your wallet ledger's base table — the one
`my_wallet_ledger` reads from — mapping:

| Parameter | Column |
|---|---|
| `p_type` | `direction` (`credit` / `debit`, per that column's real values) |
| `p_head_id` | `pocket_id`, resolved through `hrms.flexi_head.pocket_id` |
| `p_amount` | `amount` (numeric rupees) |
| `p_ref_type`, `p_ref_id` | same column names |
| — | `period_key` = the plan's `fy`; `taxable` per your rule |

**Also verify `direction`'s real values.** 001's ledger view maps
`credit`/`debit` and `in`/`out`, and anything else becomes null rather than
guessing a direction for money. Check with:

    select distinct direction from <wallet ledger base table>;

---

## Step 4 — Verify the database half

    -- identity resolves (still null until step 5)
    select public.current_employee_id();

    -- the Flexi relations answer through public
    select count(*) from public.flexi_plan;
    select count(*) from public.flexi_head;

    -- the policy lock is armed
    select tgname from pg_trigger where tgname like '%policy_lock%';   -- expect 8

    -- the error row landed
    select code, retryable from public.error_catalogue where code = 'already_exists';

To prove the lock actually bites, on a copy:

    update hrms.award_type set value_amount = 1 where source = 'policy';
    -- expected: ERROR  policy_locked: award_type is set by the company policy…

---

## Step 5 — Wire Supabase Auth

Nothing above produces a working portal on its own. `auth.users` is empty, so
`current_employee_id()` returns null for every caller and every `my_*` view
returns zero rows — for the service role too. That is not a bug in the views.

1. Enable the auth providers you want (email/password, or magic link).
2. Create users.
3. Link each to an employee:

       update hrms.employee
          set auth_user_id = (select id from auth.users where email = hrms.employee.email)
        where auth_user_id is null;

4. Confirm: `select count(*) from hrms.employee where auth_user_id is not null;`

Then `current_employee_id()` starts returning a value and the portal has a real
identity to work with.

---

## Step 6 — Configure the deployment

    cd deploy
    npx vercel env add SUPABASE_URL production      # https://<ref>.supabase.co
    npx vercel env add SUPABASE_KEY production      # the ANON key
    npx vercel --prod

**Use the anon key.** `service_role` bypasses Row Level Security, which makes
every policy in 002 decorative. If you must use it, turn on Vercel Deployment
Protection so the site is not public.

Then add the session config to `deploy/public/index.html`, inside `<head>`:

    <meta name="supabase-url"      content="https://<ref>.supabase.co">
    <meta name="supabase-anon-key" content="<anon key>">

`session.js` refuses a `service_role` key here and falls back to demo sign-in,
so a wrong key fails closed rather than handing the browser everything.

Verify:

    curl https://<your-site>/api/db/health
    # {"configured":true,"writes":true,"writeRpcs":[...11 names...]}

---

## Step 7 — Rotate the leaked key

`Recognition-Live.html` has a **`service_role` JWT in it**. It is not in
`deploy/`, so Vercel never serves it and no deployed file carries a JWT — but it
is full read *and write* on the live database, sitting in a file that could be
shared or committed.

Rotate it in the Supabase dashboard and re-point anything that needs it at the
anon key. Check `Recognition-Live-Screens.html`, `Recognition-Wiring-Map.html`
and the three `Recognition-Live.html.bak*` files for the same key.

---

## Rolling back

Each migration is one transaction, so a failure leaves nothing behind. To undo a
file that succeeded:

| File | Undo |
|---|---|
| 006 | `delete from public.error_catalogue where code = 'already_exists';` |
| 005 | `drop function public.decide_reward, public.request_access, public.decide_access, public.my_access_requests;` |
| 004 | drop the 8 `*_policy_lock*` triggers, then `drop table hrms.policy_rule;` |
| 003 | drop the `public.flexi_*` functions and `hrms.flexi_err`, `flexi_post_ledger`, `flexi_available`, `flexi_entitlement`, `flexi_plan_for_caller` |
| 002 | drop the `public.flexi_*` views and `has_permission`, `my_client_id`; **leave `current_employee_id`** — it existed before |
| 001 | `drop table hrms.flexi_claim, flexi_enrolment, flexi_allocation, flexi_head, flexi_plan cascade;` and `drop view public.flexi_ledger;` |

`employee.auth_user_id` is additive and safe to leave in place.

---

## What still will not work

Be clear about this before anyone demos it.

- **The employee half of Flexi does not exist.** No employee app, so elections
  and reimbursement claims have no origin. `flexi_set_election` and
  `flexi_submit_claim` are written and deliberately **not** on the proxy
  allowlist, because no client calls them. HR can raise a claim on somebody's
  behalf (`flexi_create_claim_for`); nobody else can raise one at all.
- **`allows_election` is false by default**, so the Allocations screen reads as
  a fixed split. That is honest: with no employee client there is no way to
  elect. Setting it true would show four states nobody can reach.
- **The policy parser does not read bands.** It extracts awards, budgets, heads
  and rules; the band grid is HR-entered and locked only once a policy has
  written to it.
- **The Ask assistant is still loaded** in `index.html` and is out of scope. Its
  proxy is not deployed, so it will fall back to its keyword router silently. If
  it should not ship, remove the `<script src="/ask.js">` line.
- **`storefront_order` has `client_id`, `employee_id`, `approval_request_id` and
  `funded_by`** and all are null across its six rows. The HR-funded purchase path
  is modelled and unused.
