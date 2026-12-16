-- ===========================================================================
-- 001 — Flexi, built on what the database already has
--
-- REWORKED 17 Sep 2026, after reading the live schema rather than assuming it.
-- The first draft created all six Flexi relations as new tables. Two of them
-- should not exist, because the money they describe is already modelled:
--
--   flexi_ledger  -> my_wallet_ledger. Near 1:1 — `direction` is credit/debit,
--                    `pocket_id`/`benefit_id` is the head, and `ref_type`/
--                    `ref_id` are the same column names. It also carries
--                    `taxable` and `period_key`, which Flexi needs and the
--                    fixtures never had.
--   balances      -> my_wallet(). Returns {as_of, by_kind, currency, by_pocket};
--                    by_pocket IS the per-head balance the Wallets screen draws.
--
-- A second ledger would be a second source of truth for the same rupees. So
-- this migration creates only what genuinely does not exist, and maps the rest.
--
--   CREATED   flexi_plan, flexi_head, flexi_allocation, flexi_enrolment,
--             flexi_claim
--   MAPPED    flexi_ledger -> view over my_wallet_ledger
--             balances     -> my_wallet()
--
-- ON flexi_claim, AND WHY IT IS NOT my_claims
--   my_claims looks like the match and is not: its columns are offer_id,
--   offer_title, redeemed_at, expires_at — voucher/offer claims. A Flexi claim
--   is an expense reimbursement: proof, an approval, a payroll cut-off. Pointing
--   the Claims screen at my_claims would render a screen that is wrong, which is
--   worse than one that is empty.
--
-- RUNS BEFORE 002, BUT DEPENDS ON TWO THINGS THAT ALREADY EXIST
--   public.my_wallet_ledger      the view section 6 maps
--   public.current_employee_id() the function that view calls
-- Both are live today (current_employee_id returns null only because nothing is
-- linked yet — 002 fixes the body, not the existence). On a fresh branch with
-- neither, run 002 first or section 6 will fail to create.
--
-- NOT EXECUTED ANYWHERE. Parse-checked against the real PostgreSQL grammar,
-- which catches syntax and not semantics. Run it against a branch or a copy.
-- Money is numeric RUPEES throughout, matching my_wallet_ledger.amount and
-- api_contract().money.
-- ===========================================================================

begin;

create schema if not exists hrms;

-- ---------------------------------------------------------------------------
-- 1. The plan — genuinely new. Nothing in the database models a plan, a
--    financial year, or publishing one.
-- ---------------------------------------------------------------------------

create table if not exists hrms.flexi_plan (
  id              text primary key,
  client_id       text not null,
  fy              text not null,
  name            text not null,
  -- draft -> published -> closed. 'closed' was missing: without it a plan whose
  -- year has ended is indistinguishable from one still funding spending, and
  -- "only drafts are editable" has no state to contrast against at the far end.
  status          text not null default 'draft'
                  check (status in ('draft', 'published', 'closed')),
  -- Governs how allocations refresh and when unspent balance lapses.
  period          text not null default 'annual'
                  check (period in ('annual', 'monthly')),
  -- The window the plan actually funds. fy alone cannot express a monthly plan,
  -- and cannot say which day spending starts.
  effective_from  date,
  effective_to    date,
  -- When true, unspent pocket balance rolls into the next period instead of
  -- lapsing. It is the difference between "use it or lose it" and not, which is
  -- the single most consequential sentence in a benefits policy.
  carry_over      boolean not null default false,
  constraint flexi_plan_dates check (effective_to is null or effective_from is null
                                     or effective_to > effective_from),
  -- FLEXI-DECISIONS.md section 3. Default false: the band grid alone is a
  -- complete plan, so election is the opt-in complication. Frozen at publish by
  -- the trigger below — publish is irreversible, and flipping this afterwards
  -- would retroactively change what publish already did.
  allows_election boolean not null default false,
  -- Nullable, and nothing here acts on it. The deadline is recorded in
  -- FLEXI-DECISIONS.md as an open product question with two candidate answers;
  -- choosing one in a migration would decide it by accident. Null means open,
  -- which is exactly today's behaviour.
  election_deadline date,
  published_ts    timestamptz,
  created_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 2. The heads — new, but deliberately aligned to what already exists.
--
--    A head is a wallet POCKET with Flexi's own rules attached. The pocket
--    itself already exists (my_wallet_ledger.pocket_id / pocket_label) and the
--    benefit taxonomy already knows which categories are Flexi-funded —
--    taxonomy.funded_by is an enum whose values are
--    flexi | member | policy | budget | ins.
--
--    So this table does not re-describe the benefit. It carries only what
--    taxonomy has no column for: how the money leaves, and which tax regime
--    the head is available under.
-- ---------------------------------------------------------------------------

create table if not exists hrms.flexi_head (
  id          text primary key,
  plan_id     text not null references hrms.flexi_plan(id) on delete cascade,
  -- Joins to taxonomy.id / catalogue.benefit_id / my_wallet_ledger.benefit_id.
  -- No FK: taxonomy lives in public and this is the seam between the two, so a
  -- hard constraint here would couple the Flexi plan to catalogue lifecycle.
  benefit_id  text not null,
  -- The wallet pocket this head credits. Null until the pocket exists; the
  -- ledger view below falls back to benefit_id when it is not set.
  pocket_id   uuid,
  label       text not null,
  -- purchase  -> place_storefront_order() + my_orders where funded_by='flexi'
  -- voucher   -> reserve_gyftr_voucher() / reveal_gyftr_voucher()
  -- reimburse -> flexi_claim below. NOTHING in the database backs this one
  --              today; it is the only mechanism with no existing home.
  mechanism   text not null check (mechanism in ('purchase', 'voucher', 'reimburse')),
  -- strict    spends only on catalogue rows under this benefit
  -- preferred overflows to the unallocated balance once the pocket is empty
  -- This is the spend CONTROL, distinct from mechanism (how money leaves).
  -- A strict gym pocket cannot buy books; a preferred one can once it is spent.
  spend_rule  text not null default 'strict'
              check (spend_rule in ('strict', 'preferred')),
  -- Where this head came from. 'policy' means the company's own document decided
  -- it and HR may not edit it — enforced by the trigger in 004, not by the
  -- screen, because a lock that lives in the UI holds only until someone calls
  -- the API directly.
  source      text not null default 'hr' check (source in ('hr', 'policy')),
  -- A head available only under the old regime must not count toward a
  -- new-regime employee's ceiling.
  regimes     text[] not null default array['old']::text[]
);

create index if not exists flexi_head_plan_idx    on hrms.flexi_head(plan_id);
create index if not exists flexi_head_benefit_idx on hrms.flexi_head(benefit_id);

-- ---------------------------------------------------------------------------
-- 3. The band grid — new. No band table is exposed and no grid relation exists.
--    A grade's entitlement is the sum of its rows, and that sum is the
--    band_ceiling that election redistributes within, never increases.
-- ---------------------------------------------------------------------------

create table if not exists hrms.flexi_allocation (
  plan_id  text    not null references hrms.flexi_plan(id) on delete cascade,
  band_id  text    not null,
  head_id  text    not null references hrms.flexi_head(id) on delete cascade,
  amount   numeric not null default 0 check (amount >= 0),
  -- The grid was the one thing policy intake wrote with NO provenance: it
  -- PATCHes amounts and stamps nothing, unlike award_type and reward_budget
  -- which both set source. Without this column there is nothing to lock on.
  source   text    not null default 'hr' check (source in ('hr', 'policy')),
  primary key (plan_id, band_id, head_id)
);

-- ---------------------------------------------------------------------------
-- 4. Elections — new. Nothing models an employee's chosen split.
--    No row means "not chosen yet", which is funded at the band default in
--    full. Absence is meaningful, so rows are not pre-created.
-- ---------------------------------------------------------------------------

create table if not exists hrms.flexi_enrolment (
  -- A surrogate id, because the API addresses an enrolment as a thing
  -- (ENR-5512) rather than as a pair of foreign keys.
  id          text unique,
  plan_id     text not null references hrms.flexi_plan(id) on delete cascade,
  employee_id text not null,
  opted_out   boolean not null default false,
  -- The ceiling AS IT WAS when the election was made. Recomputing it later from
  -- the grid would silently rewrite history the first time HR edits a band row.
  band_ceiling numeric,
  -- Set when the election is finalised and no longer editable. Null = still
  -- open. This is what the API's ?locked= filter reads.
  locked_at   timestamptz,
  -- [{head_id, amount}] in rupees. Validated by the election RPC rather than by
  -- a constraint, so a refusal can say which head broke which rule.
  elections   jsonb not null default '[]'::jsonb,
  updated_at  timestamptz not null default now(),
  primary key (plan_id, employee_id)
);

-- ---------------------------------------------------------------------------
-- 5. Reimbursement claims — new, and NOT my_claims. See the header.
-- ---------------------------------------------------------------------------

create table if not exists hrms.flexi_claim (
  id          text primary key,
  plan_id     text not null references hrms.flexi_plan(id) on delete cascade,
  employee_id text not null,
  head_id     text not null references hrms.flexi_head(id),
  amount      numeric not null check (amount > 0),
  status      text not null default 'waiting'
              check (status in ('waiting', 'approved', 'rejected', 'paid')),
  proof_url   text,
  -- Who raised it. Null when the employee raised their own; set when HR entered
  -- it on somebody's behalf. It exists so decide_claim can refuse to let the
  -- same person raise and approve the same money — see 003.
  raised_by   text,
  decided_by  text,
  decided_ts  timestamptz,
  -- Set when payroll pays it back. The wallet moves when payroll pays, not when
  -- the bill arrives — so this, not the approval, is what writes the ledger.
  paid_ts     timestamptz,
  ts          timestamptz not null default now()
);

create index if not exists flexi_claim_emp_idx    on hrms.flexi_claim(employee_id);
create index if not exists flexi_claim_status_idx on hrms.flexi_claim(status);

-- ---------------------------------------------------------------------------
-- 6. The ledger — MAPPED, not created.
--
--    The frontend reads /rest/v1/flexi_ledger and expects
--    {id, employee_id, type, amount, head_id, ref_type, ref_id, ts}.
--    This view supplies exactly that from the wallet ledger that already holds
--    the money, so no second ledger exists and no reconciliation is needed.
--
--    TWO THINGS TO VERIFY BEFORE TRUSTING THIS VIEW — both unverifiable from
--    here, because my_wallet_ledger returns zero rows for every caller while
--    auth.users is empty:
--
--      a) `direction` is a plain text column, so its actual values could not be
--         sampled. The CASE below accepts credit/debit and in/out and maps
--         anything else to null rather than guessing a direction for money.
--      b) my_wallet_ledger is caller-scoped (a my_* view), so this view is too.
--         The HR screens need everyone in the client, which needs a SECURITY
--         DEFINER function over the BASE wallet-ledger table — whose name is in
--         hrms and could not be read. Section 7 marks that gap rather than
--         inventing a table name.
-- ---------------------------------------------------------------------------

create or replace view public.flexi_ledger
with (security_invoker = true)
as
  select
    w.id::text                         as id,
    public.current_employee_id()       as employee_id,
    /* The API reference gives four ledger types, not two: credit, debit, LAPSE
       and REVERSAL. An earlier version of this view mapped only credit/debit and
       sent everything else to null — which would have silently dropped every
       lapse and every reversal from the portal's view of the money, and lapse is
       exactly what the carry_over flag above decides the fate of.

       lapse and reversal are passed through under their own names rather than
       folded into debit/credit: they are not spending and not funding, and a
       statement that calls a lapse a debit is telling the employee they spent
       money they simply lost. The direction column is plain text and could not
       be sampled (the view returns no rows while auth.users is empty), so
       in/out are accepted as synonyms and anything unrecognised stays null
       rather than being guessed at. */
    case lower(w.direction)
      when 'credit'   then 'credit'
      when 'debit'    then 'debit'
      when 'lapse'    then 'lapse'
      when 'reversal' then 'reversal'
      when 'in'       then 'credit'
      when 'out'      then 'debit'
      else null
    end                                as type,
    w.amount                           as amount,
    h.id                               as head_id,
    w.ref_type                         as ref_type,
    w.ref_id                           as ref_id,
    w.created_at                       as ts,
    -- Carried through because Flexi needs them and the fixtures never had them:
    -- what becomes taxable in March, and which FY bucket a row belongs to.
    w.taxable                          as taxable,
    /* NOT SELECTED, and worth knowing why: the API reference gives LedgerEntry
       an expires_at (when a credit lapses if unspent) and a balance_after.
       my_wallet_ledger has NEITHER — its real columns are
         id, kind, direction, entry_type, amount, pocket_id, pocket_label,
         benefit_id, period_key, ref_type, ref_id, taxable, note, created_at
       So the lapse date the carry_over flag decides the fate of is not
       currently recorded anywhere, and a statement cannot show a running
       balance without summing client-side. Both are gaps in the wallet ledger,
       not in this view, and adding a column here would only hide them.

       Three classification columns exist where the spec has one: kind,
       direction and entry_type. Only direction is mapped below, because the
       view returns no rows while auth.users is empty and the other two could
       not be sampled. Check all three against real rows before trusting the
       type column. */
    w.period_key                       as period_key,
    w.pocket_id                        as pocket_id,
    w.pocket_label                     as pocket_label
  from public.my_wallet_ledger w
  left join hrms.flexi_head h
    on (h.pocket_id is not null and h.pocket_id = w.pocket_id)
    or (h.pocket_id is null and h.benefit_id = w.benefit_id);

-- ---------------------------------------------------------------------------
-- 7. Deliberately absent, so the gap stays visible
--
--    flexi_ledger_all  — the HR-wide ledger. Needs the base wallet-ledger table
--                        in hrms, which is not exposed and could not be read.
--                        Write it as a SECURITY DEFINER function returning that
--                        table filtered to the caller's client_id, once the
--                        table name is known.
--
--    Balances are NOT defined here at all. my_wallet() already returns
--    {as_of, by_kind, currency, by_pocket} and by_pocket is the per-head
--    balance the Wallets screen draws. Re-deriving it from the ledger view
--    would be a second answer to a question the database already answers.
-- ---------------------------------------------------------------------------

-- ---------------------------------------------------------------------------
-- 8. Triggers
--
--    No append-only trigger on the ledger any more: it is not ours. Whatever
--    guards my_wallet_ledger's base table already governs it, which is the
--    point of mapping rather than duplicating.
-- ---------------------------------------------------------------------------

create or replace function hrms.flexi_plan_freeze()
returns trigger
language plpgsql
as $$
begin
  if old.status = 'published' and new.allows_election is distinct from old.allows_election then
    raise exception 'allows_election is frozen once a plan is published'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists flexi_plan_freeze_election on hrms.flexi_plan;
create trigger flexi_plan_freeze_election
  before update on hrms.flexi_plan
  for each row execute function hrms.flexi_plan_freeze();

commit;
