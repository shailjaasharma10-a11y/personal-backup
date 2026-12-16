-- ===========================================================================
-- 005 — The three rewards functions the portal calls and the database lacks
--
-- decide_reward, request_access and decide_access are in the portal's own data
-- layer and in NONE of the 47 application RPCs the live database exposes. So
-- approvals and access requests work against the bundled snapshot and would
-- fail the moment a real database answered. These are those three.
--
-- give_reward and give_reward_by_code ALREADY EXIST upstream and are not
-- rewritten here. They were only ever unreachable because the proxy refused
-- them; that is an allowlist change, not a migration.
--
-- SIGNATURES AND RETURN SHAPES ARE FIXED BY THE CLIENT
--   decide_reward(p_approval_id, p_outcome)      -> {ok} | {ok:false, error, ...}
--   request_access(p_role, p_reason)             -> {ok, request_id, status}
--   decide_access(p_request_id, p_outcome, p_role)
-- Each mirrors the local implementation argument for argument, including which
-- error code comes back for which refusal, so the screens need no change.
--
-- ONE CODE IS NOT IN THE CATALOGUE
--   The local layer returns `already_exists` for a duplicate access request,
--   and public.error_catalogue has no such row (27 codes, read 17 Sep 2026).
--   It is kept anyway, because the client branches on it and inventing a
--   different code here would break the screen to tidy the catalogue.
--   006-error-catalogue.sql adds the row. Run it, or every already_exists
--   refusal reaches the screen as a machine name with no sentence attached.
--
-- MONEY IS NUMERIC RUPEES. Budget arithmetic is rounded to 2 places at the
-- point of write, the way the local layer does it, so a reserved figure and a
-- spent figure cannot drift by fractions of a paisa.
--
-- RECONCILE BEFORE RUNNING
--   hrms.approval, hrms.reward_grant, hrms.access_request and
--   hrms.employee_access could not be read. Their columns here are exactly what
--   the portal's data layer reads and writes. Check them first.
--
-- NOT EXECUTED ANYWHERE. Parse-checked, plpgsql bodies included.
-- ===========================================================================

begin;

-- ---------------------------------------------------------------------------
-- 1. decide_reward — an approver says yes or no to a pending grant
--
--    The budget movement is the part worth reading twice. A pending grant holds
--    a RESERVATION. Deciding it releases that reservation either way; only an
--    approval turns it into spend. Releasing on both paths is what stops a
--    refused award quietly holding a manager's budget hostage for the quarter.
-- ---------------------------------------------------------------------------

create or replace function public.decide_reward(p_approval_id text, p_outcome text)
returns jsonb
language plpgsql
security definer
set search_path = hrms, public, pg_temp
as $$
declare
  ap      hrms.approval%rowtype;
  grant_r hrms.reward_grant%rowtype;
  me      text;
  approve boolean;
  amt     numeric;
begin
  me := public.current_employee_id();
  if me is null then return hrms.flexi_err('not_authenticated'); end if;

  if p_outcome not in ('approve', 'reject') then
    return hrms.flexi_err('validation_failed',
      jsonb_build_object('fields', jsonb_build_array('outcome'),
                         'missing', jsonb_build_array()));
  end if;

  select * into ap from hrms.approval where id = p_approval_id;
  if not found then return hrms.flexi_err('not_found'); end if;

  -- Decided once. The second click must not move the budget again.
  if coalesce(ap.status, 'pending') <> 'pending' then
    return hrms.flexi_err('stage_conflict',
      jsonb_build_object('current_stage', ap.status, 'submitted_at', null));
  end if;

  select * into grant_r from hrms.reward_grant where id = ap.subject_id;
  if not found then return hrms.flexi_err('not_found'); end if;

  if grant_r.status <> 'pending_approval' then
    return hrms.flexi_err('stage_conflict',
      jsonb_build_object('current_stage', grant_r.status, 'submitted_at', null));
  end if;

  -- Nobody approves the award they gave.
  if grant_r.granted_by = me then
    return hrms.flexi_err('cannot_self_award');
  end if;

  approve := (p_outcome = 'approve');
  amt     := coalesce(grant_r.amount, 0);

  if grant_r.budget_id is not null and amt > 0 then
    update hrms.reward_budget
       set reserved = round(greatest(0, coalesce(reserved, 0) - amt), 2),
           spent    = case when approve
                           then round(coalesce(spent, 0) + amt, 2)
                           else coalesce(spent, 0) end,
           awards_used = case when approve
                              then coalesce(awards_used, 0) + 1
                              else coalesce(awards_used, 0) end
     where id = grant_r.budget_id;
  end if;

  update hrms.reward_grant
     set status = case when approve then 'issued' else 'rejected' end
   where id = grant_r.id;

  update hrms.approval
     set status = case when approve then 'approved' else 'rejected' end,
         decided_by = me, decided_at = now()
   where id = ap.id;

  return jsonb_build_object('ok', true, 'grant_id', grant_r.id,
    'status', case when approve then 'issued' else 'rejected' end);
end;
$$;

-- ---------------------------------------------------------------------------
-- 2. request_access — somebody asks to be let in
--
--    Two refusals rather than one, and they are not the same thing: already
--    having access, and already having asked. Collapsing them would tell
--    somebody who is waiting that they already have what they are waiting for.
-- ---------------------------------------------------------------------------

create or replace function public.request_access(p_role text default 'manager',
                                                 p_reason text default null)
returns jsonb
language plpgsql
security definer
set search_path = hrms, public, pg_temp
as $$
declare
  me     hrms.employee%rowtype;
  newid  text;
  now_ts timestamptz := now();
begin
  select * into me from hrms.employee where auth_user_id = auth.uid() limit 1;
  if not found then return hrms.flexi_err('no_employment'); end if;

  if exists (select 1 from hrms.employee_access
              where employee_id = me.id and status = 'active') then
    return hrms.flexi_err('already_exists', jsonb_build_object('conflict', 'access'));
  end if;

  if exists (select 1 from hrms.access_request
              where employee_id = me.id and status = 'pending') then
    return hrms.flexi_err('already_exists', jsonb_build_object('conflict', 'request'));
  end if;

  newid := 'ACR-' || to_char(now_ts, 'YYYYMMDDHH24MISS') || '-' || substr(md5(random()::text), 1, 4);

  insert into hrms.access_request
    (id, employee_id, employee_name, asked_for, reason, status, requested_at)
  values (newid, me.id, me.name, coalesce(p_role, 'manager'), p_reason, 'pending', now_ts);

  -- A visible "requested" state, so the person sees they are waiting rather
  -- than seeing nothing and asking again.
  insert into hrms.employee_access
    (employee_id, role, status, permissions, requested_at)
  values (me.id, null, 'requested', '{}', now_ts)
  on conflict (employee_id) do update
    set status = 'requested', requested_at = now_ts;

  return jsonb_build_object('ok', true, 'request_id', newid, 'status', 'pending');
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. decide_access — somebody with the power to let people in, does
--
--    Handing out the ability to move money is never self-serve, so this checks
--    a specific permission rather than a role: access.grant.
-- ---------------------------------------------------------------------------

create or replace function public.decide_access(p_request_id text,
                                                p_outcome    text,
                                                p_role       text default null)
returns jsonb
language plpgsql
security definer
set search_path = hrms, public, pg_temp
as $$
declare
  req   hrms.access_request%rowtype;
  me    text;
  allow boolean;
  role_ text;
  perms text[];
begin
  me := public.current_employee_id();
  if me is null then return hrms.flexi_err('not_authenticated'); end if;

  if not public.has_permission('access.grant') then
    return hrms.flexi_err('permission_denied',
      jsonb_build_object('permission', 'access.grant'));
  end if;

  if p_outcome not in ('allow', 'refuse') then
    return hrms.flexi_err('validation_failed',
      jsonb_build_object('fields', jsonb_build_array('outcome'),
                         'missing', jsonb_build_array()));
  end if;

  select * into req from hrms.access_request where id = p_request_id;
  if not found then return hrms.flexi_err('not_found'); end if;

  if req.status <> 'pending' then
    return hrms.flexi_err('stage_conflict',
      jsonb_build_object('current_stage', req.status, 'submitted_at', req.requested_at));
  end if;

  -- Nobody grants themselves access.
  if req.employee_id = me then
    return hrms.flexi_err('not_permitted');
  end if;

  allow := (p_outcome = 'allow');
  role_ := coalesce(p_role, req.asked_for, 'manager');

  update hrms.access_request
     set status = case when allow then 'allowed' else 'refused' end,
         decided_by = me, decided_at = now()
   where id = req.id;

  -- Permissions come from the role table, never from the caller. A client that
  -- could name its own permission list could grant itself anything.
  select coalesce(array_agg(permission), '{}') into perms
    from hrms.role_permission where role = role_;

  insert into hrms.employee_access
    (employee_id, role, status, permissions, granted_by, granted_at, requested_at)
  values (req.employee_id,
          case when allow then role_ else null end,
          case when allow then 'active' else 'refused' end,
          case when allow then perms else '{}'::text[] end,
          case when allow then me else null end,
          case when allow then now() else null end,
          req.requested_at)
  on conflict (employee_id) do update
    set role        = excluded.role,
        status      = excluded.status,
        permissions = excluded.permissions,
        granted_by  = excluded.granted_by,
        granted_at  = excluded.granted_at;

  return jsonb_build_object('ok', true, 'request_id', req.id,
    'status', case when allow then 'allowed' else 'refused' end,
    'role',   case when allow then role_ else null end);
end;
$$;

-- ---------------------------------------------------------------------------
-- 4. my_access_requests — the queue decide_access acts on
--
--    The portal calls this alongside the three above; without it the access
--    screen has nothing to list and decide_access has nothing to be called on.
--    Scoped to the caller's own client, and to people who can actually grant —
--    a pending request names an employee and what they asked for, which is not
--    everybody's business.
-- ---------------------------------------------------------------------------

create or replace function public.my_access_requests()
returns setof hrms.access_request
language sql
stable
security definer
set search_path = hrms, public, pg_temp
as $$
  select r.*
    from hrms.access_request r
    join hrms.employee e on e.id = r.employee_id
   where r.status = 'pending'
     and e.client_id = public.my_client_id()
     and public.has_permission('access.grant');
$$;

grant execute on function
  public.my_access_requests(),
  public.decide_reward(text, text),
  public.request_access(text, text),
  public.decide_access(text, text, text)
to authenticated;

commit;
