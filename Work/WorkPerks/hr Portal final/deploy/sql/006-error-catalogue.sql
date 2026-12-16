-- ===========================================================================
-- 006 — The one error code the portal returns and the catalogue does not have
--
-- public.error_catalogue holds 27 domain codes (read 17 Sep 2026). The portal's
-- data layer returns a 28th — `already_exists`, for somebody who asks for
-- access they already hold or have already asked for — and it has no row.
--
-- That matters more than a missing row usually would, because the catalogue is
-- where error COPY lives. hrms.flexi_err() builds every refusal by looking the
-- message up here, so a code with no row comes back to the screen carrying a
-- machine name and no sentence. The user sees "already_exists".
--
-- Why not rename the code instead: the client branches on it, and 005 keeps it
-- for that reason. Changing the code to fit the catalogue would break a screen
-- in order to tidy a table.
--
-- 409, matching slot_taken and stage_conflict — the request was understood and
-- refused because of the state of something, not because it was malformed.
--
-- retryable is FALSE, and that is the considered half. slot_taken is retryable
-- because someone else took the slot and the next one may be free. This is not:
-- the caller already has the thing they are asking for, so the same call will
-- refuse the same way for ever. Marking it retryable would invite a client to
-- sit in a loop that cannot succeed.
--
-- detail_keys is ['conflict'], which is how the two cases are told apart:
--   conflict = 'access'   they already have access
--   conflict = 'request'  they have already asked, and it is pending
--
-- IDEMPOTENT. Safe to run more than once, and it will not overwrite the row if
-- somebody has already added one with better copy.
--
-- NOT EXECUTED ANYWHERE. This writes to the live database when you run it —
-- it is the only migration in this set that inserts a row rather than defining
-- a shape, so run it deliberately.
-- ===========================================================================

begin;

insert into public.error_catalogue
  (code, http_status, title, message, detail_keys, retryable)
values
  ('already_exists', 409, 'Already there',
   'You already have that, or have already asked for it.',
   array['conflict'], false)
on conflict (code) do nothing;

commit;
