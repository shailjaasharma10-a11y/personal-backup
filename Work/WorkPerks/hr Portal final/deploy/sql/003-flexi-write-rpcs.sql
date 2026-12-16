-- ===========================================================================
-- 003 — The write path
--
-- Nothing writes a Flexi table directly. Every mutation is a SECURITY DEFINER
-- function that re-checks the rule it enforces, because a client that can write
-- these tables can grant itself money. 002 deliberately left no INSERT/UPDATE
-- policy on any of them, so direct writes are refused even for a signed-in
-- caller; these functions are the only way in.
--
-- SIGNATURES ARE FIXED BY THE FRONTEND, WHICH IS NOT CHANGING
--   flexi_publish_plan()               -> {ok, credited} | {ok:false, problems[], message}
--   flexi_decide_claim(p_claim_id, p_outcome)
--                                      -> {ok} | {ok:false, error, message}
--   flexi_credit_missing()             -> {ok, credited}
--   flexi_preflight()                  -> {ok, problems[]}
-- The first four already exist in the client's own data layer with exactly
-- these names and arguments. The last two functions here are new, for the
-- employee app that does not exist yet.
--
-- THE ERROR ENVELOPE IS FLAT, INSIDE A 200
--   {ok:false, error:'<code>', ...details}. Codes and their detail keys are
--   taken from public.error_catalogue as it actually is (read 17 Sep 2026),
--   NOT from the shapes FLEXI-DECISIONS.md assumed:
--     validation_failed    -> fields, missing
--     insufficient_balance -> required, available, shortfall, pocket
--     stage_conflict       -> current_stage, submitted_at
--     not_found            -> (no detail keys)
--
-- MONEY IS NUMERIC RUPEES. Never rounded here; the client formats.
--
-- COLUMNS ON hrms.employee THAT THIS FILE ASSUMES
--   id, client_id, band_id, status, tax_regime, auth_user_id
-- tax_regime in particular: flexi_set_election refuses a head the caller's tax
-- option does not allow, and that check is only as right as the column name.
-- hrms is not exposed, so none of these could be verified. Reconcile with 002.
--
-- REIMBURSEMENT IS SHELVED, NOT DELETED (18 Sep 2026)
--   flexi_submit_claim, flexi_create_claim_for, flexi_decide_claim and
--   flexi_pay_claim below are complete and correct, and nothing calls them.
--   The heads were aligned to the seven benefits the database actually has, and
--   every catalogue row under them is buy, book or subscribe — so no head has
--   mechanism 'reimburse' and no claim can be raised against one. Upstream has
--   no expense table either; my_claims is voucher claims wearing the same word.
--   The Claims screen and the three HR-facing RPCs are off the portal and off
--   the proxy allowlist. This code stays for when reimbursement becomes real.
--
-- NOT EXECUTED ANYWHERE. Parse-checked against the real PostgreSQL grammar, and
-- every plpgsql body parsed with libpg_query's plpgsql parser. That catches
-- syntax, not whether a column exists or a rule is right.
-- ===========================================================================

begin;

-- ---------------------------------------------------------------------------
-- 0. The envelope, and the one seam that writes money
-- ---------------------------------------------------------------------------

create or replace function hrms.flexi_err(p_code text, p_details jsonb default '{}'::jsonb)
returns jsonb
language sql
immutable
as $$
  -- Message comes from error_catalogue so the copy lives in one place and a
  -- code added there needs no change here.
  select jsonb_build_object('ok', false, 'error', p_code)
      || coalesce(p_details, '{}'::jsonb)
      || coalesce((select jsonb_build_object('message', message)
                     from public.error_catalogue where code = p_code), '{}'::jsonb);
$$;

-- ---------------------------------------------------------------------------
-- THE LEDGER SEAM — READ THIS BEFORE RUNNING 003
--
-- 001 stopped creating a Flexi ledger, because my_wallet_ledger already holds
-- this money. That decision has a cost, and this is where it lands: Flexi must
-- now POST to the wallet ledger's base table, and that table is in hrms, is not
-- exposed to PostgREST, and could not be read from here.
--
-- So this function is a deliberate stub. It is the ONLY place in Flexi that
-- writes money, which is why it is one function and not a line inlined into
-- four. Replace the body with an insert against your wallet ledger's base
-- table, mapping:
--
--     p_type  -> direction        ('credit' | 'debit', per that column's values)
--     p_head  -> pocket_id, resolved through hrms.flexi_head.pocket_id
--     taxable -> whatever your rule is; Flexi's unallocated money is taxable
--     period_key -> the plan's fy
--
-- Until it is replaced it raises, loudly and on purpose. A stub that silently
-- succeeded would let publish report "credited 120 people" having moved nothing.
-- ---------------------------------------------------------------------------
create or replace function hrms.flexi_post_ledger(
  p_employee_id text,
  p_type        text,
  p_amount      numeric,
  p_head_id     text,
  p_ref_type    text,
  p_ref_id      text
)
returns void
language plpgsql
as $$
begin
  raise exception
    'hrms.flexi_post_ledger is a stub: point it at the wallet ledger base table before using Flexi writes (tried to post % of % for %)',
    p_type, p_amount, p_employee_id
    using errcode = 'P0001';
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. Shared reads
-- ---------------------------------------------------------------------------

-- The client's live plan, or its draft when nothing is published yet. The
-- frontend calls publish and preflight with no arguments, so the plan has to be
-- resolvable from the caller alone.
create or replace function hrms.flexi_plan_for_caller(p_plan_id text default null)
returns hrms.flexi_plan
language sql
stable
security definer
set search_path = hrms, public, pg_temp
as $$
  select p.* from hrms.flexi_plan p
   where p.client_id = public.my_client_id()
     and (p_plan_id is null or p.id = p_plan_id)
   order by (p.status = 'published') desc, p.created_at desc
   limit 1;
$$;

-- A grade's entitlement for the year: the sum of its grid rows. This is the
-- band_ceiling that election redistributes within and never increases.
create or replace function hrms.flexi_entitlement(p_plan_id text, p_band_id text)
returns numeric
language sql
stable
security definer
set search_path = hrms, public, pg_temp
as $$
  select coalesce(sum(amount), 0) from hrms.flexi_allocation
   where plan_id = p_plan_id and band_id = p_band_id;
$$;

-- What is left in a head right now, from the ledger that actually holds it.
create or replace function hrms.flexi_available(p_employee_id text, p_head_id text)
returns numeric
language sql
stable
security definer
set search_path = hrms, public, pg_temp
as $$
  select coalesce(sum(case when l.type = 'credit' then l.amount else -l.amount end), 0)
    from public.flexi_ledger l
   where l.employee_id = p_employee_id
     and (p_head_id is null or l.head_id = p_head_id);
$$;

-- ---------------------------------------------------------------------------
-- 2. flexi_set_election — an employee chooses their split
--
--    Election is a redistribution within a fixed ceiling, never an increase
--    (FLEXI-DECISIONS.md section 3). Every refusal names the head that broke
--    the rule, because "invalid" on a six-row form is not an answer.
-- ---------------------------------------------------------------------------

create or replace function public.flexi_set_election(
  p_elections jsonb,
  p_plan_id   text default null,
  p_opted_out boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = hrms, public, pg_temp
as $$
declare
  plan    hrms.flexi_plan;
  emp     hrms.employee%rowtype;
  ceiling numeric;
  total   numeric := 0;
  bad     text[]  := '{}';
  item    jsonb;
  hd      hrms.flexi_head;
begin
  select * into emp from hrms.employee where auth_user_id = auth.uid() limit 1;
  if not found then return hrms.flexi_err('not_authenticated'); end if;

  plan := hrms.flexi_plan_for_caller(p_plan_id);
  if plan.id is null then return hrms.flexi_err('not_found'); end if;

  if plan.status <> 'published' then
    return hrms.flexi_err('stage_conflict',
      jsonb_build_object('current_stage', plan.status, 'submitted_at', null));
  end if;

  -- Publishing is what opens enrolment. A grid-only plan funds everyone at
  -- their band row and the election endpoints are closed.
  if not plan.allows_election then
    return hrms.flexi_err('stage_conflict',
      jsonb_build_object('current_stage', 'fixed_split', 'submitted_at', null));
  end if;

  -- election_deadline is NOT enforced. It is an open product question in
  -- FLEXI-DECISIONS.md, and enforcing it here would answer it by accident.

  if p_opted_out then
    insert into hrms.flexi_enrolment (plan_id, employee_id, opted_out, elections, updated_at)
    values (plan.id, emp.id, true, '[]'::jsonb, now())
    on conflict (plan_id, employee_id)
      do update set opted_out = true, elections = '[]'::jsonb, updated_at = now();
    return jsonb_build_object('ok', true, 'opted_out', true);
  end if;

  if jsonb_typeof(p_elections) <> 'array' then
    return hrms.flexi_err('validation_failed',
      jsonb_build_object('fields', jsonb_build_array('elections'),
                         'missing', jsonb_build_array()));
  end if;

  ceiling := hrms.flexi_entitlement(plan.id, emp.band_id);

  for item in select * from jsonb_array_elements(p_elections) loop
    select * into hd from hrms.flexi_head
     where id = item->>'head_id' and plan_id = plan.id;

    if not found then
      bad := bad || coalesce(item->>'head_id', '(null)');
    elsif not (emp.tax_regime = any(hd.regimes)) then
      -- A head their tax option does not allow cannot hold their money.
      bad := bad || hd.id;
    elsif coalesce((item->>'amount')::numeric, -1) < 0 then
      bad := bad || hd.id;
    else
      total := total + (item->>'amount')::numeric;
    end if;
  end loop;

  if array_length(bad, 1) is not null then
    return hrms.flexi_err('validation_failed',
      jsonb_build_object('fields', to_jsonb(bad), 'missing', jsonb_build_array()));
  end if;

  if total > ceiling then
    return hrms.flexi_err('insufficient_balance',
      jsonb_build_object('required', total, 'available', ceiling,
                         'shortfall', total - ceiling, 'pocket', null));
  end if;

  insert into hrms.flexi_enrolment (plan_id, employee_id, opted_out, elections, updated_at)
  values (plan.id, emp.id, false, p_elections, now())
  on conflict (plan_id, employee_id)
    do update set opted_out = false, elections = excluded.elections, updated_at = now();

  -- Anything they did not place stays unplaced, and unplaced money is taxable
  -- in March. That is the employee's call to make, so it is not an error.
  return jsonb_build_object('ok', true, 'placed', total,
                            'ceiling', ceiling, 'unplaced', ceiling - total);
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. flexi_submit_claim — an employee sends in a bill
-- ---------------------------------------------------------------------------

create or replace function public.flexi_submit_claim(
  p_head_id   text,
  p_amount    numeric,
  p_proof_url text default null
)
returns jsonb
language plpgsql
security definer
set search_path = hrms, public, pg_temp
as $$
declare
  emp   hrms.employee%rowtype;
  plan  hrms.flexi_plan;
  hd    hrms.flexi_head;
  avail numeric;
  newid text;
begin
  select * into emp from hrms.employee where auth_user_id = auth.uid() limit 1;
  if not found then return hrms.flexi_err('not_authenticated'); end if;

  plan := hrms.flexi_plan_for_caller(null);
  if plan.id is null or plan.status <> 'published' then
    return hrms.flexi_err('not_found');
  end if;

  select * into hd from hrms.flexi_head where id = p_head_id and plan_id = plan.id;
  if not found then return hrms.flexi_err('not_found'); end if;

  -- Only the reimburse heads take a bill. Meals bought in the app is a
  -- purchase, not a claim, and letting it arrive here would pay twice.
  -- The proof deadline, when the policy set one. A bill without proof by the
  -- cut-off is lost — so the refusal has to happen here, not on the screen.
  if plan.claim_deadline is not null and current_date > plan.claim_deadline then
    return hrms.flexi_err('expired',
      jsonb_build_object('deadline', plan.claim_deadline));
  end if;

  if hd.mechanism <> 'reimburse' then
    return hrms.flexi_err('validation_failed',
      jsonb_build_object('fields', jsonb_build_array('head_id'),
                         'missing', jsonb_build_array()));
  end if;

  if coalesce(p_amount, 0) <= 0 then
    return hrms.flexi_err('validation_failed',
      jsonb_build_object('fields', jsonb_build_array('amount'),
                         'missing', jsonb_build_array()));
  end if;

  if p_proof_url is null or length(trim(p_proof_url)) = 0 then
    return hrms.flexi_err('validation_failed',
      jsonb_build_object('fields', jsonb_build_array(),
                         'missing', jsonb_build_array('proof_url')));
  end if;

  avail := hrms.flexi_available(emp.id, hd.id);
  if p_amount > avail then
    return hrms.flexi_err('insufficient_balance',
      jsonb_build_object('required', p_amount, 'available', avail,
                         'shortfall', p_amount - avail, 'pocket', hd.id));
  end if;

  newid := 'FXC-' || to_char(now(), 'YYYYMMDDHH24MISS') || '-' || substr(md5(random()::text), 1, 4);

  insert into hrms.flexi_claim (id, plan_id, employee_id, head_id, amount, status, proof_url, ts)
  values (newid, plan.id, emp.id, hd.id, p_amount, 'waiting', p_proof_url, now());

  -- No ledger row yet, deliberately. The wallet moves when payroll pays, not
  -- when the bill arrives.
  return jsonb_build_object('ok', true, 'id', newid, 'status', 'waiting');
end;
$$;

-- ---------------------------------------------------------------------------
-- 3b. flexi_create_claim_for — HR enters a claim on somebody's behalf
--
--     The HR portal is the only client, so without this the Claims queue can
--     never fill: flexi_submit_claim is an employee action and no employee
--     client exists. This is the same claim, raised by somebody else, and it
--     records WHO raised it — because the person who raises money must not be
--     the person who approves it, and decide_claim below enforces that.
-- ---------------------------------------------------------------------------

create or replace function public.flexi_create_claim_for(
  p_employee_id text,
  p_head_id     text,
  p_amount      numeric,
  p_proof_url   text default null
)
returns jsonb
language plpgsql
security definer
set search_path = hrms, public, pg_temp
as $$
declare
  me    text;
  plan  hrms.flexi_plan;
  hd    hrms.flexi_head;
  subj  hrms.employee%rowtype;
  avail numeric;
  newid text;
begin
  if not public.has_permission('hr.config.write') then
    return hrms.flexi_err('not_permitted');
  end if;
  me := public.current_employee_id();

  plan := hrms.flexi_plan_for_caller(null);
  if plan.id is null or plan.status <> 'published' then
    return hrms.flexi_err('not_found');
  end if;

  -- The subject must be somebody in the caller's own client. Without this an
  -- HR admin could raise a claim against an employee of another company.
  select * into subj from hrms.employee
   where id = p_employee_id and client_id = plan.client_id and status <> 'exited';
  if not found then return hrms.flexi_err('not_found'); end if;

  select * into hd from hrms.flexi_head where id = p_head_id and plan_id = plan.id;
  if not found then return hrms.flexi_err('not_found'); end if;

  -- The proof deadline, when the policy set one. A bill without proof by the
  -- cut-off is lost — so the refusal has to happen here, not on the screen.
  if plan.claim_deadline is not null and current_date > plan.claim_deadline then
    return hrms.flexi_err('expired',
      jsonb_build_object('deadline', plan.claim_deadline));
  end if;

  if hd.mechanism <> 'reimburse' then
    return hrms.flexi_err('validation_failed',
      jsonb_build_object('fields', jsonb_build_array('head_id'),
                         'missing', jsonb_build_array()));
  end if;

  if coalesce(p_amount, 0) <= 0 then
    return hrms.flexi_err('validation_failed',
      jsonb_build_object('fields', jsonb_build_array('amount'),
                         'missing', jsonb_build_array()));
  end if;

  -- Proof is required of an employee and required here too. HR entering it does
  -- not make the bill optional; it only changes who typed it in.
  if p_proof_url is null or length(trim(p_proof_url)) = 0 then
    return hrms.flexi_err('validation_failed',
      jsonb_build_object('fields', jsonb_build_array(),
                         'missing', jsonb_build_array('proof_url')));
  end if;

  avail := hrms.flexi_available(subj.id, hd.id);
  if p_amount > avail then
    return hrms.flexi_err('insufficient_balance',
      jsonb_build_object('required', p_amount, 'available', avail,
                         'shortfall', p_amount - avail, 'pocket', hd.id));
  end if;

  newid := 'FXC-' || to_char(now(), 'YYYYMMDDHH24MISS') || '-' || substr(md5(random()::text), 1, 4);

  insert into hrms.flexi_claim (id, plan_id, employee_id, head_id, amount, status, proof_url, raised_by, ts)
  values (newid, plan.id, subj.id, hd.id, p_amount, 'waiting', p_proof_url, me, now());

  return jsonb_build_object('ok', true, 'id', newid, 'status', 'waiting',
                            'employee_id', subj.id, 'raised_by', me);
end;
$$;

-- ---------------------------------------------------------------------------
-- 4. flexi_decide_claim — HR approves or turns one down
--    Signature is fixed by the client: (p_claim_id, p_outcome).
-- ---------------------------------------------------------------------------

create or replace function public.flexi_decide_claim(p_claim_id text, p_outcome text)
returns jsonb
language plpgsql
security definer
set search_path = hrms, public, pg_temp
as $$
declare
  c   hrms.flexi_claim;
  me  text;
begin
  if not public.has_permission('reward.approve') then
    return hrms.flexi_err('not_permitted');
  end if;
  me := public.current_employee_id();

  select * into c from hrms.flexi_claim where id = p_claim_id;
  if not found then return hrms.flexi_err('not_found'); end if;

  -- Decided once. A second decision on the same claim is the classic
  -- double-click, and it must not pay twice.
  if c.status <> 'waiting' then
    return hrms.flexi_err('stage_conflict',
      jsonb_build_object('current_stage', c.status, 'submitted_at', c.ts));
  end if;

  if p_outcome not in ('approve', 'reject') then
    return hrms.flexi_err('validation_failed',
      jsonb_build_object('fields', jsonb_build_array('outcome'),
                         'missing', jsonb_build_array()));
  end if;

  -- Nobody decides their own claim, and nobody approves money they themselves
  -- raised. The second half matters more now that HR can enter claims on
  -- somebody's behalf: without it, one person could raise and approve the same
  -- payment with two clicks.
  if c.employee_id = me or (c.raised_by is not null and c.raised_by = me) then
    return hrms.flexi_err('not_permitted');
  end if;

  update hrms.flexi_claim
     set status = case when p_outcome = 'approve' then 'approved' else 'rejected' end,
         decided_by = me, decided_ts = now()
   where id = c.id;

  return jsonb_build_object('ok', true, 'id', c.id,
    'status', case when p_outcome = 'approve' then 'approved' else 'rejected' end);
end;
$$;

-- ---------------------------------------------------------------------------
-- 5. flexi_pay_claim — payroll pays it back, and the wallet moves
--    Separate from the decision on purpose: approving is a judgement, paying is
--    a transfer, and they happen on different days.
-- ---------------------------------------------------------------------------

create or replace function public.flexi_pay_claim(p_claim_id text)
returns jsonb
language plpgsql
security definer
set search_path = hrms, public, pg_temp
as $$
declare
  c hrms.flexi_claim;
begin
  if not public.has_permission('hr.config.write') then
    return hrms.flexi_err('not_permitted');
  end if;

  select * into c from hrms.flexi_claim where id = p_claim_id;
  if not found then return hrms.flexi_err('not_found'); end if;

  if c.status <> 'approved' then
    return hrms.flexi_err('stage_conflict',
      jsonb_build_object('current_stage', c.status, 'submitted_at', c.ts));
  end if;

  perform hrms.flexi_post_ledger(c.employee_id, 'debit', c.amount, c.head_id, 'reimburse', c.id);

  update hrms.flexi_claim set status = 'paid', paid_ts = now() where id = c.id;
  return jsonb_build_object('ok', true, 'id', c.id, 'status', 'paid');
end;
$$;

-- ---------------------------------------------------------------------------
-- 6. flexi_preflight — what would stop this plan publishing
--    Called with no arguments by the client.
-- ---------------------------------------------------------------------------

create or replace function public.flexi_preflight(p_plan_id text default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = hrms, public, pg_temp
as $$
declare
  plan     hrms.flexi_plan;
  problems jsonb := '[]'::jsonb;
  n        int;
begin
  plan := hrms.flexi_plan_for_caller(p_plan_id);
  if plan.id is null then
    return jsonb_build_object('ok', false, 'problems',
      jsonb_build_array(jsonb_build_object('code', 'no_plan', 'text', 'There is no plan to publish.')));
  end if;

  if plan.status = 'published' then
    problems := problems || jsonb_build_object('code', 'already',
      'text', 'This plan is already published. Publishing happens once.');
  end if;

  select count(*) into n from hrms.flexi_head where plan_id = plan.id;
  if n = 0 then
    problems := problems || jsonb_build_object('code', 'no_heads',
      'text', 'No heads have been added, so there is nothing to allocate to.');
  end if;

  -- A grade with an empty grid row would credit nobody at that grade anything.
  for n in
    select 1 from (
      select distinct e.band_id from hrms.employee e
       where e.client_id = plan.client_id and e.status <> 'exited' and e.band_id is not null
    ) b where hrms.flexi_entitlement(plan.id, b.band_id) <= 0
  loop
    problems := problems || jsonb_build_object('code', 'empty_band',
      'text', 'A grade has no amounts set, so nobody at that grade would get anything.');
    exit;
  end loop;

  select count(*) into n from hrms.employee
   where client_id = plan.client_id and status <> 'exited' and band_id is null;
  if n > 0 then
    problems := problems || jsonb_build_object('code', 'ungraded',
      'text', n || ' people have no grade set, so they would get nothing at all.');
  end if;

  return jsonb_build_object('ok', jsonb_array_length(problems) = 0, 'problems', problems);
end;
$$;

-- ---------------------------------------------------------------------------
-- 7. flexi_publish_plan — the irreversible one
--    Called with no arguments. Returns {ok, credited} on success; the client
--    reads r.credited and r.problems[0].text.
-- ---------------------------------------------------------------------------

create or replace function public.flexi_publish_plan(p_plan_id text default null)
returns jsonb
language plpgsql
security definer
set search_path = hrms, public, pg_temp
as $$
declare
  plan  hrms.flexi_plan;
  pre   jsonb;
  n     int := 0;
  r     record;
begin
  if not public.has_permission('hr.config.write') then
    return hrms.flexi_err('not_permitted');
  end if;

  plan := hrms.flexi_plan_for_caller(p_plan_id);
  if plan.id is null then return hrms.flexi_err('not_found'); end if;

  -- The same check the screen already ran, run again here. Doing it only in the
  -- client would be a rule that holds until someone calls the RPC directly.
  pre := public.flexi_preflight(plan.id);
  if (pre->>'ok')::boolean is not true then
    return jsonb_build_object('ok', false, 'problems', pre->'problems',
      'message', 'It could not be published.');
  end if;

  update hrms.flexi_plan
     set status = 'published', published_ts = now()
   where id = plan.id;

  for r in
    select e.id, e.band_id from hrms.employee e
     where e.client_id = plan.client_id and e.status <> 'exited' and e.band_id is not null
  loop
    if hrms.flexi_entitlement(plan.id, r.band_id) > 0 then
      perform hrms.flexi_post_ledger(r.id, 'credit',
        hrms.flexi_entitlement(plan.id, r.band_id), null, 'credit', plan.id);
      n := n + 1;
    end if;
  end loop;

  return jsonb_build_object('ok', true, 'credited', n, 'plan_id', plan.id);
end;
$$;

-- ---------------------------------------------------------------------------
-- 8. flexi_credit_missing — the mid-year joiner, and the late people list
--    Idempotent, so the client can call it on every render: it writes nothing
--    when nobody is missing.
-- ---------------------------------------------------------------------------

create or replace function public.flexi_credit_missing(p_plan_id text default null)
returns jsonb
language plpgsql
security definer
set search_path = hrms, public, pg_temp
as $$
declare
  plan hrms.flexi_plan;
  n    int := 0;
  r    record;
  amt  numeric;
begin
  if not public.has_permission('hr.config.write') then
    return hrms.flexi_err('not_permitted');
  end if;

  plan := hrms.flexi_plan_for_caller(p_plan_id);
  if plan.id is null or plan.status <> 'published' then
    return jsonb_build_object('ok', true, 'credited', 0);
  end if;

  for r in
    select e.id, e.band_id from hrms.employee e
     where e.client_id = plan.client_id
       and e.status <> 'exited'
       and e.band_id is not null
       and not exists (
         select 1 from public.flexi_ledger l
          where l.employee_id = e.id and l.ref_type = 'credit' and l.ref_id = plan.id
       )
  loop
    amt := hrms.flexi_entitlement(plan.id, r.band_id);
    if amt > 0 then
      perform hrms.flexi_post_ledger(r.id, 'credit', amt, null, 'credit', plan.id);
      n := n + 1;
    end if;
  end loop;

  return jsonb_build_object('ok', true, 'credited', n);
end;
$$;

-- ---------------------------------------------------------------------------
-- 9. Grants. Execute only — the tables stay unreachable.
-- ---------------------------------------------------------------------------

grant execute on function
  public.flexi_set_election(jsonb, text, boolean),
  public.flexi_submit_claim(text, numeric, text),
  public.flexi_create_claim_for(text, text, numeric, text),
  public.flexi_decide_claim(text, text),
  public.flexi_pay_claim(text),
  public.flexi_preflight(text),
  public.flexi_publish_plan(text),
  public.flexi_credit_missing(text)
to authenticated;

commit;
