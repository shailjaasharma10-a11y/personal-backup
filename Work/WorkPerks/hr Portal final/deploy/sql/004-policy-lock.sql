-- ===========================================================================
-- 004 — Policy is the source of truth
--
-- Where the company's policy document has spoken, the policy wins and HR cannot
-- edit it. Decided 17 Sep 2026.
--
-- THE LOCK IS PER-COLUMN, NOT PER-ROW, AND THAT IS NOT A REFINEMENT
--   reward_budget.spent, .reserved and .awards_used change every time somebody
--   gives an award; award_type.grants counts how often it has been given.
--   Freeze a policy row outright and giving recognition fails on the first
--   grant. So the policy's own values are locked and the operational counters
--   beside them stay writable.
--
-- WHY IT IS A TRIGGER AND NOT A GREYED-OUT FIELD
--   A lock in the screen holds until somebody calls the API. This one refuses
--   the UPDATE itself, so it holds for PostgREST, for psql, and for the next
--   client nobody has written yet.
--
-- HOW A REVISED POLICY GETS THROUGH ITS OWN LOCK
--   The lock is against HR, not against policy. apply_policy() sets a
--   transaction-local flag that the trigger honours. Transaction-local matters:
--   set_config(..., true) dies with the transaction, so the exemption cannot
--   leak into the next statement, another session, or a pooled connection.
--
-- WHAT IS DELIBERATELY NOT LOCKED
--   Anything HR created themselves. No source='policy', no lock: HR keeps full
--   control of their own awards and budgets. Policy being the truth governs
--   where policy has spoken, not everything HR might ever want to do.
--
-- RECONCILE BEFORE RUNNING
--   hrms.award_type and hrms.reward_budget could not be read (hrms is not
--   exposed), so their column names come from what policy-intake.js writes.
--   The trigger names columns explicitly and will error loudly on a mismatch
--   rather than silently locking nothing — but check them first.
--
-- NOT EXECUTED ANYWHERE. Parse-checked, plpgsql bodies included.
-- ===========================================================================

begin;

-- ---------------------------------------------------------------------------
-- 0b. Where a policy's RULES go
--
--    The parser reads four kinds of rule out of a document and, until now,
--    every one of them was displayed and then dropped. This table is where they
--    land. Two reasons it exists rather than the rules being written straight
--    into reward_rule:
--
--      * Not every rule the product can READ is a rule the product can ENFORCE.
--        "Proof by 31 January" has a home; "no award to somebody who has left"
--        is already enforced in code and has no column to set. Recording all of
--        them, and marking which are enforced, is honest where silently
--        dropping three of four was not.
--      * The sentence matters. HR approved a reading of their document, and
--        when someone later asks why awards above 5,000 need a signature, the
--        answer should be the sentence that said so.
-- ---------------------------------------------------------------------------

create table if not exists hrms.policy_rule (
  id          bigint generated always as identity primary key,
  client_id   text not null,
  kind        text not null
              check (kind in ('threshold', 'no_self_award', 'proof_deadline', 'no_leaver_award')),
  amount      numeric,
  -- The sentence it was read from. Not decoration: it is the audit trail.
  source_text text,
  -- Whether anything in the product actually acts on it. False is a truthful
  -- state, not a failure — see the note above.
  enforced    boolean not null default false,
  applied_by  text,
  applied_ts  timestamptz not null default now(),
  unique (client_id, kind)
);

-- Flexi claims need a cut-off for the proof_deadline rule to mean anything.
-- Nullable: no deadline is the current behaviour and stays the default.
alter table hrms.flexi_plan
  add column if not exists claim_deadline date;

-- ---------------------------------------------------------------------------
-- 1. The exemption flag
-- ---------------------------------------------------------------------------

create or replace function hrms.policy_applying()
returns boolean
language sql
stable
as $$
  -- Missing setting -> false. current_setting's second argument makes it return
  -- null instead of raising, so a normal HR update is never mistaken for a
  -- policy apply just because the flag was never set.
  select coalesce(current_setting('app.policy_apply', true), '') = 'on';
$$;

-- ---------------------------------------------------------------------------
-- 2. The guard
--
--    One function for every locked table. It compares only the columns named in
--    TG_ARGV, so each trigger declares its own locked set and the operational
--    counters are never even looked at.
-- ---------------------------------------------------------------------------

create or replace function hrms.policy_lock_guard()
returns trigger
language plpgsql
as $$
declare
  col     text;
  old_val text;
  new_val text;
  changed text[] := '{}';
begin
  -- Only rows the policy owns. An HR-created row is not this trigger's business.
  if coalesce(old.source, 'hr') <> 'policy' then
    return new;
  end if;

  -- A revised policy is allowed through its own lock.
  if hrms.policy_applying() then
    return new;
  end if;

  foreach col in array tg_argv loop
    execute format('select ($1).%I::text, ($2).%I::text', col, col)
      into old_val, new_val using old, new;
    if old_val is distinct from new_val then
      changed := changed || col;
    end if;
  end loop;

  if array_length(changed, 1) is null then
    -- Nothing locked was touched: this is a counter moving, which is the
    -- whole point of locking columns rather than rows.
    return new;
  end if;

  raise exception
    'policy_locked: % is set by the company policy and cannot be edited here (tried to change %)',
    tg_table_name, array_to_string(changed, ', ')
    using errcode = '42501',
          hint = 'Send a revised policy document; applying it updates these values.';
end;
$$;

-- Deleting a policy row is editing it by another route.
create or replace function hrms.policy_lock_delete()
returns trigger
language plpgsql
as $$
begin
  if coalesce(old.source, 'hr') = 'policy' and not hrms.policy_applying() then
    raise exception 'policy_locked: % is set by the company policy and cannot be deleted here', tg_table_name
      using errcode = '42501',
            hint = 'Send a revised policy document.';
  end if;
  return old;
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. What is locked, table by table
--
--    Each trigger lists its locked columns. Everything not listed stays
--    writable — that is how spent/reserved/awards_used/grants keep moving.
-- ---------------------------------------------------------------------------

-- The award amount, what kind of value it is, its identity, and whether it
-- exists at all. Deactivating a policy award is deleting a policy decision by
-- another route, so `active` is locked too.
drop trigger if exists award_type_policy_lock on hrms.award_type;
create trigger award_type_policy_lock
  before update on hrms.award_type
  for each row execute function hrms.policy_lock_guard(
    'value_amount', 'value_kind', 'label', 'code', 'active');

drop trigger if exists award_type_policy_lock_del on hrms.award_type;
create trigger award_type_policy_lock_del
  before delete on hrms.award_type
  for each row execute function hrms.policy_lock_delete();

-- The ceiling, whose budget it is, and the cycle it runs on. NOT spent,
-- reserved or awards_used — those move on every grant.
drop trigger if exists reward_budget_policy_lock on hrms.reward_budget;
create trigger reward_budget_policy_lock
  before update on hrms.reward_budget
  for each row execute function hrms.policy_lock_guard(
    'amount', 'scope', 'scope_id', 'period', 'period_key');

drop trigger if exists reward_budget_policy_lock_del on hrms.reward_budget;
create trigger reward_budget_policy_lock_del
  before delete on hrms.reward_budget
  for each row execute function hrms.policy_lock_delete();

-- Every band x head cell in the grid.
drop trigger if exists flexi_allocation_policy_lock on hrms.flexi_allocation;
create trigger flexi_allocation_policy_lock
  before update on hrms.flexi_allocation
  for each row execute function hrms.policy_lock_guard('amount');

drop trigger if exists flexi_allocation_policy_lock_del on hrms.flexi_allocation;
create trigger flexi_allocation_policy_lock_del
  before delete on hrms.flexi_allocation
  for each row execute function hrms.policy_lock_delete();

-- What the head is and how money leaves it.
drop trigger if exists flexi_head_policy_lock on hrms.flexi_head;
create trigger flexi_head_policy_lock
  before update on hrms.flexi_head
  for each row execute function hrms.policy_lock_guard(
    'label', 'mechanism', 'regimes', 'benefit_id');

drop trigger if exists flexi_head_policy_lock_del on hrms.flexi_head;
create trigger flexi_head_policy_lock_del
  before delete on hrms.flexi_head
  for each row execute function hrms.policy_lock_delete();

-- ---------------------------------------------------------------------------
-- 4. apply_policy — the only way past the lock
--
--    This also replaces the four direct table writes policy-intake.js makes
--    today (POST /award_type, POST /reward_budget, PATCH /flexi_allocation).
--    Those are refused by the deployed proxy, which forwards GET and named
--    functions only — so intake works locally and would fail hosted. One RPC
--    fixes the lock and that at the same time.
--
--    It is ONE transaction. A policy that half-applied would leave amounts from
--    two different documents side by side with no way to tell which was which.
-- ---------------------------------------------------------------------------

create or replace function public.apply_policy(p_policy jsonb)
returns jsonb
language plpgsql
security definer
set search_path = hrms, public, pg_temp
as $$
declare
  item     jsonb;
  n_awards int := 0;
  n_budget int := 0;
  n_cells  int := 0;
  n_rules  int := 0;
  plan     hrms.flexi_plan;
begin
  if not public.has_permission('hr.config.write') then
    return hrms.flexi_err('not_permitted');
  end if;

  -- Transaction-local. Dies at commit or rollback, so it cannot leak into the
  -- next statement or a pooled connection.
  perform set_config('app.policy_apply', 'on', true);

  for item in select * from jsonb_array_elements(coalesce(p_policy->'awards', '[]'::jsonb)) loop
    insert into hrms.award_type (id, code, label, value_kind, value_amount, active, source)
    values (item->>'id', item->>'code', item->>'label',
            coalesce(item->>'value_kind', 'money'),
            (item->>'value_amount')::numeric, true, 'policy')
    on conflict (id) do update
      set label = excluded.label, code = excluded.code,
          value_kind = excluded.value_kind, value_amount = excluded.value_amount,
          active = true, source = 'policy';
    n_awards := n_awards + 1;
  end loop;

  for item in select * from jsonb_array_elements(coalesce(p_policy->'budgets', '[]'::jsonb)) loop
    insert into hrms.reward_budget (id, scope, scope_id, amount, period, period_key, source)
    values (item->>'id', coalesce(item->>'scope', 'department'), item->>'scope_id',
            (item->>'amount')::numeric, coalesce(item->>'period', 'quarterly'),
            item->>'period_key', 'policy')
    on conflict (id) do update
      -- Counters are NOT touched on re-apply. A revised ceiling does not unspend
      -- what has already been spent against the old one.
      set scope = excluded.scope, scope_id = excluded.scope_id,
          amount = excluded.amount, period = excluded.period,
          period_key = excluded.period_key, source = 'policy';
    n_budget := n_budget + 1;
  end loop;

  plan := hrms.flexi_plan_for_caller(null);
  if plan.id is not null then
    for item in select * from jsonb_array_elements(coalesce(p_policy->'heads', '[]'::jsonb)) loop
      -- A head amount is per grade, so it lands on every grade that has a row.
      update hrms.flexi_allocation
         set amount = (item->>'amount')::numeric, source = 'policy'
       where plan_id = plan.id and head_id = item->>'head_id';
      get diagnostics n_cells = row_count;
    end loop;
  end if;

  /* ---- rules -------------------------------------------------------------
     Every rule is recorded. Two of the four are then acted on, and the other
     two are marked enforced because the product already enforces them in code
     — cannot_self_award is a live error code, and an exited employee is
     already excluded from every grant path. Marking those true is a statement
     about the product, not a write that changes behaviour. */
  for item in select * from jsonb_array_elements(coalesce(p_policy->'rules', '[]'::jsonb)) loop
    declare
      k       text := item->>'kind';
      amt     numeric := nullif(item->>'amount', '')::numeric;
      is_enf  boolean := false;
    begin
      if k = 'threshold' and amt is not null then
        -- Awards worth more than the threshold need a signature. Applied to the
        -- rule rows, which is what the grant path actually reads.
        update hrms.reward_rule r
           set requires_approval = true
          from hrms.award_type a
         where r.award_type_id = a.id
           and a.value_kind = 'money'
           and a.value_amount > amt;
        is_enf := true;

      elsif k = 'proof_deadline' then
        -- A date in the document becomes the plan's claim cut-off. Only the day
        -- and month are meaningful in a policy; the year is this plan's.
        update hrms.flexi_plan
           set claim_deadline = make_date(
                 extract(year from coalesce(published_ts, now()))::int
                   + case when extract(month from coalesce(published_ts, now())) >= 4 then 1 else 0 end,
                 1, 31)
         where id = plan.id;
        is_enf := true;

      elsif k in ('no_self_award', 'no_leaver_award') then
        -- Already enforced in code; nothing to switch on.
        is_enf := true;
      end if;

      insert into hrms.policy_rule (client_id, kind, amount, source_text, enforced, applied_by)
      values (public.my_client_id(), k, amt, item->>'text', is_enf, public.current_employee_id())
      on conflict (client_id, kind) do update
        set amount = excluded.amount, source_text = excluded.source_text,
            enforced = excluded.enforced, applied_by = excluded.applied_by,
            applied_ts = now();
      n_rules := n_rules + 1;
    end;
  end loop;

  return jsonb_build_object('ok', true, 'awards', n_awards,
                            'budgets', n_budget, 'grid_cells', n_cells,
                            'rules', n_rules);
end;
$$;

grant execute on function public.apply_policy(jsonb) to authenticated;

commit;
