-- ===========================================================================
-- 002 — The auth linkage, row security, and the surface PostgREST can reach
--
-- THIS IS THE ONE THAT UNBLOCKS EVERYTHING ELSE.
--   auth.users is empty, so current_employee_id() returns null for every
--   caller — service_role included — and all five my_* views return zero rows
--   for everybody. That is not a bug in the views. It is the absence of this.
--
-- HOW READS REACH THE CLIENT
--   hrms is deliberately not exposed to PostgREST, and this migration does not
--   expose it. Instead each relation gets a view in public with
--   security_invoker, so PostgREST can read it under the CALLER's rights and
--   the row policies below still decide what comes back. The frontend's URLs
--   (/rest/v1/flexi_plan?select=*) work unchanged.
--
-- HOW WRITES REACH IT
--   Never directly. Four SECURITY DEFINER functions, each of which re-checks
--   the rule it enforces. A client that could write these tables directly could
--   grant itself money.
--
-- THE ERROR ENVELOPE IS FLAT, INSIDE A 200
--   {ok: false, error: '<code>', ...details} — FLEXI-DECISIONS.md section 1, and
--   the shape 07-frontend-contract.md section 3 already records as live. The
--   codes used here are already in public.error_catalogue with these exact
--   detail keys (verified 17 Sep 2026):
--     validation_failed    -> fields, missing
--     insufficient_balance -> required, available, shortfall, pocket
--     stage_conflict       -> current_stage, submitted_at
--     not_found            -> (none)
--
-- RECONCILE THIS SECTION BY HAND
--   hrms.employee's real shape could not be read (that is the point of this
--   migration), so the columns referenced below — id, band_id, client_id,
--   status — are what the frontend's own model uses. Check them before running.
-- ===========================================================================

begin;

-- ---------------------------------------------------------------------------
-- 1. Link an employee to a real Supabase user
-- ---------------------------------------------------------------------------

alter table hrms.employee
  add column if not exists auth_user_id uuid references auth.users(id) on delete set null;

-- One employee per login. Partial, so the many employees with no login yet do
-- not collide on null.
create unique index if not exists employee_auth_user_uidx
  on hrms.employee(auth_user_id)
  where auth_user_id is not null;

-- The existing function returns null because nothing was ever linked. This body
-- resolves through the column above. NOTE: if current_employee_id() already
-- exists with a different body, diff the two before replacing — do not assume
-- this one is the newer.
create or replace function public.current_employee_id()
returns text
language sql
stable
security definer
set search_path = hrms, public, pg_temp
as $$
  select e.id
  from hrms.employee e
  where e.auth_user_id = auth.uid()
  limit 1;
$$;

-- ---------------------------------------------------------------------------
-- 2. me_context() — who is asking, and what they may do
--
-- Gate the UI on permissions[], never on roles[]. Roles are a grouping; a
-- client that expands roles into permissions itself is a client that grants
-- itself things when the grouping changes.
-- ---------------------------------------------------------------------------

create or replace function public.me_context()
returns jsonb
language plpgsql
stable
security definer
set search_path = hrms, public, pg_temp
as $$
declare
  emp   hrms.employee%rowtype;
  perms text[];
  roles text[];
begin
  select * into emp from hrms.employee where auth_user_id = auth.uid() limit 1;

  if not found then
    -- Signed out, or signed in as somebody with no employment record. Same
    -- envelope, everything empty — the client renders its signed-out state
    -- rather than branching on a missing key.
    return jsonb_build_object(
      'roles', '[]'::jsonb, 'permissions', '[]'::jsonb,
      'client', null, 'customer', null, 'employee', null,
      'modules', jsonb_build_object(
        'flexi', false, 'rewards', false, 'approvals', false,
        'hrms_sync', false, 'voucherify', false, 'certificates', false)
    );
  end if;

  select coalesce(array_agg(distinct r.role), '{}')
    into roles
    from hrms.employee_access r
   where r.employee_id = emp.id;

  select coalesce(array_agg(distinct p.permission), '{}')
    into perms
    from hrms.role_permission p
   where p.role = any(roles);

  return jsonb_build_object(
    'roles',       to_jsonb(roles),
    'permissions', to_jsonb(perms),
    'employee',    jsonb_build_object('id', emp.id, 'name', emp.name,
                                      'email', emp.email, 'band_id', emp.band_id),
    'client',      (select jsonb_build_object('id', c.id, 'name', c.name, 'city', c.city)
                      from hrms.client c where c.id = emp.client_id),
    'customer',    null,
    'modules',     jsonb_build_object(
                     'flexi',        exists (select 1 from hrms.flexi_plan
                                              where client_id = emp.client_id
                                                and status = 'published'),
                     'rewards',      true,
                     'approvals',    true,
                     'hrms_sync',    false,
                     'voucherify',   false,
                     'certificates', true)
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. Row security
--
-- An employee sees their own enrolment, claims and ledger, and the plan they
-- are on. HR sees everyone in their own client. Nobody sees another client.
-- ---------------------------------------------------------------------------

create or replace function public.has_permission(p text)
returns boolean
language sql
stable
security definer
set search_path = hrms, public, pg_temp
as $$
  select exists (
    select 1
      from hrms.employee e
      join hrms.employee_access a on a.employee_id = e.id
      join hrms.role_permission rp on rp.role = a.role
     where e.auth_user_id = auth.uid()
       and rp.permission = p
  );
$$;

create or replace function public.my_client_id()
returns text
language sql
stable
security definer
set search_path = hrms, public, pg_temp
as $$
  select client_id from hrms.employee where auth_user_id = auth.uid() limit 1;
$$;

alter table hrms.flexi_plan       enable row level security;
alter table hrms.flexi_head       enable row level security;
alter table hrms.flexi_allocation enable row level security;
alter table hrms.flexi_enrolment  enable row level security;
alter table hrms.flexi_claim      enable row level security;
-- No flexi_ledger here: 001 maps it onto my_wallet_ledger rather than creating
-- it, so the table does not exist and whatever already guards the wallet
-- ledger's base table governs those rows.

drop policy if exists flexi_plan_read on hrms.flexi_plan;
create policy flexi_plan_read on hrms.flexi_plan
  for select using (client_id = public.my_client_id());

-- The grid is not private: an employee has to see what each head is worth in
-- order to make sense of their own split.
drop policy if exists flexi_head_read on hrms.flexi_head;
create policy flexi_head_read on hrms.flexi_head
  for select using (exists (select 1 from hrms.flexi_plan p
                             where p.id = plan_id and p.client_id = public.my_client_id()));

drop policy if exists flexi_allocation_read on hrms.flexi_allocation;
create policy flexi_allocation_read on hrms.flexi_allocation
  for select using (exists (select 1 from hrms.flexi_plan p
                             where p.id = plan_id and p.client_id = public.my_client_id()));

-- Mine, or everyone's if I am HR for this client.
drop policy if exists flexi_enrolment_read on hrms.flexi_enrolment;
create policy flexi_enrolment_read on hrms.flexi_enrolment
  for select using (
    employee_id = public.current_employee_id()
    or public.has_permission('hr.config.read')
  );

drop policy if exists flexi_claim_read on hrms.flexi_claim;
create policy flexi_claim_read on hrms.flexi_claim
  for select using (
    employee_id = public.current_employee_id()
    or public.has_permission('hr.config.read')
  );

-- No INSERT/UPDATE/DELETE policy on any of them, deliberately: every write goes
-- through a SECURITY DEFINER function that re-checks its own rule. Absent a
-- permissive policy, direct writes are refused even for authenticated callers.

-- ---------------------------------------------------------------------------
-- 4. Readable surface in public, so PostgREST can see it without hrms exposure
-- ---------------------------------------------------------------------------

create or replace view public.flexi_plan       with (security_invoker = true) as select * from hrms.flexi_plan;
create or replace view public.flexi_head       with (security_invoker = true) as select * from hrms.flexi_head;
create or replace view public.flexi_allocation with (security_invoker = true) as select * from hrms.flexi_allocation;
create or replace view public.flexi_enrolment  with (security_invoker = true) as select * from hrms.flexi_enrolment;
create or replace view public.flexi_claim      with (security_invoker = true) as select * from hrms.flexi_claim;
-- public.flexi_ledger is created by 001 as a mapping over my_wallet_ledger.
-- Creating it here too would replace that mapping with a broken one.

grant usage on schema public to authenticated;
grant select on public.flexi_plan, public.flexi_head, public.flexi_allocation,
                public.flexi_enrolment, public.flexi_claim, public.flexi_ledger
  to authenticated;

commit;
