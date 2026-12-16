# HR journeys, states and the write constraint

What an HR person can do in the portal at `http://localhost:5174/`, every state each journey
can be in, and where each screen's data comes from.

Verified by `wired/journey-check.mjs` — 22 checks, all passing, driving the real page in a
real DOM against the live database.

---

## The constraint: nothing is ever written to your database

You asked that a new user can be created but never added to the database. That is enforced in
**three independent places**, so no single mistake can break it:

| Layer | What it does | Proven by |
|---|---|---|
| **Proxy** (`wired/serve.mjs`) | Forwards `GET` only. `POST` only to six named read-only RPCs. Everything else → `403 read_only_portal`. | `PATCH`/`PUT`/`DELETE` → 403; `POST give_reward_by_code` → 403 |
| **Adapter** (`wired/live-adapter.js`) | Every `POST`/`PATCH`/`PUT`/`DELETE` goes to the in-memory session store, never to the network. | person created, `DB.employees` grew, no request left the browser |
| **Journal** | Every session write is recorded and shown in the badge, bottom-left. | 1 write recorded in the run above |

The six RPCs the proxy will forward are all reads: `me_context`, `my_grantable`, `my_wallet`,
`check_affordability`, `current_employee_id`, `api_contract`. **`give_reward` and
`give_reward_by_code` are deliberately absent** — they write, so the session layer answers
them instead.

Anything you create lives in the browser tab and disappears when you close it.

---

## Where each screen's data comes from

| Source | Screens | Why |
|---|---|---|
| **Live database** | error copy (25 codes), `me_context`, `my_grantable`, issued grants, certificates | These exist and are read on every boot |
| **Session** | everything else | The `hrms` schema is not exposed to PostgREST and no function covers it |

The badge bottom-left shows the split live, and says plainly when the database returned
nothing because auth is mocked. Nothing is presented as live when it is not.

---

## 1. Getting in

| State | What the user sees |
|---|---|
| Email entry | Work email only. No password field — the backend uses email + OTP |
| Unknown domain | Refused before a code is sent |
| SSO domain | Handed off to the company's provider |
| Code sent | Six digits, expires in ten minutes |
| Wrong code | Attempts counted, then a lockout |
| Locked out | Countdown, and how to get help |
| Signed in, no access | Told who to ask, not a dead end |
| Session expired mid-edit | Returns to **the record they were on**, draft intact — not Home |

---

## 2. Adding a person — the new-user journey

Nav → **Your programme → Add a person**.

| State | Behaviour |
|---|---|
| Empty form | `validation_failed`, listing exactly which fields are missing |
| Duplicate HR system id | `already_exists` — names who already holds it. It is the sync join key and unique per client |
| No level set | Allowed, with a warning: awards with a level limit skip them entirely |
| Nobody above them | Allowed, with a warning: nothing they send can be signed off |
| Created | Appears in the list with **both ids shown separately** — `EMP-S901` (internal, what `give_reward` takes) and `ACME-99999` (the HRMS key) |
| Straight into the next journey | "Recognise them" goes to Give with the person pre-selected |

**Every one of these is session-only.** The screen says so before you type anything.

---

## 2b. Getting let in — the access journey

Creating a person does **not** give them access. Being in the HR system and being able to use
this console are different things, and a new joiner is the first without the second.

| Step | What happens |
|---|---|
| A person is added | They exist. They have no role, no permissions, and nothing is grantable to them |
| They open the portal | They never reach it — the locked-out screen appears instead, naming them |
| They ask for access | Choose what they need to do (recognise their team / run the programme), add a line for the owner. Creates a pending request |
| They ask again | `already_exists` — one request, not two |
| They try to let themselves in | `permission_denied` with `{permission: 'access.grant'}` |
| An owner opens *Who can get in* | The request is there with their reason and what they asked for |
| An admin without `access.grant` opens it | Sees the queue, but no buttons — and is told why |
| The owner allows it | Role assigned, **permissions expanded server-side**, request marked allowed |
| Two owners decide at once | Second gets `stage_conflict` |
| They open the portal again | They land on it. Their role decides what they see |
| The owner refuses | They are told, plainly, and can ask a person rather than a form |

**For a walkthrough there is a one-click path.** The locked-out screen carries an
*"Allow me in now"* button that asks, has an owner say yes, and signs you back in — the same
two steps, done for you. It does **not** weaken the rule: the server still refuses anybody
without `access.grant`, so the button briefly acts as a real owner rather than bypassing the
check. It is labelled as walkthrough scaffolding on screen, because a real product would
never show the person being approved a button that approves them.

**Nothing is emailed to anybody, at any point.** There is no mailer, no webhook and no
external call in the stack — every URL is `localhost`. An access request is a row in
`clone/data/hrms.access_request.json`, and "an owner sees it" means the *Who can get in*
screen reads that same local file. A real deployment would want a genuine notification here;
that is a deliberate decision to make later, not something added quietly.

**Signed in as** — on the locked-out screen and under *Who can get in* — switches who you are,
so both halves can be walked in one browser. Pick somebody with no access and you land on the
locked-out screen instead of the portal.

Everything here persists to `clone/data/hrms.employee_access.json` and
`hrms.access_request.json`. Nothing reaches the real database.

## 3. Giving recognition

| State | Result |
|---|---|
| Nothing to give | `my_grantable()` returned nothing — the caller has no rule, or no budget |
| Rule needs no sign-off | Button reads **"Give it now"** → "Given" |
| Rule needs sign-off | Button reads **"Send for sign-off"** — decided *before* the click, not after |
| Budget cannot cover it | `budget_exhausted` → "Short by ₹1,300 — ₹1,200 left, ₹2,500 needed", plus an offer to send a thank-you instead |
| No budget resolves at all | `no_budget` |
| Awarding yourself | `cannot_self_award` |
| Recipient outranks the rule | `recipient_band_too_senior` |
| Not your report / not your department | `not_your_report` · `not_your_department` |
| Recipient has left | Refused |
| Citation empty | `validation_failed`, field-level |
| Symbolic award | **No budget touched, no figure shown** — a thank-you must not need funding |
| Retry after a timeout | Idempotency key reused, so it cannot double-award |

The budget is **not** chosen in the browser. `budget_id` is omitted and the server resolves
manager → department → client.

---

## 4. Approvals

| State | Result |
|---|---|
| Queue empty | "Nothing needs your signature" |
| Approve | Award issued, certificate follows in the same call |
| Turn down | Reason required — the requester sees it, and the budget gets its money back |
| Someone decided first | `stage_conflict` — "A colleague got there first" |
| Budget dried up while waiting | `budget_exhausted` — stays in the queue, nothing saved |
| Nobody in the line can sign | Says so explicitly, and that it will sit there until fixed |
| Reporting line loops | Flagged — nothing that person sends can ever be signed off |

The inbox is **only what awaits this user**. Listing everything would show admins other
people's queues and inflate the badge.

---

## 5. Nominations

New → Shortlisted → Won / Set aside. Deciding **won** issues the grant, which issues the
certificate — one call. A panel member nominating someone has their vote excluded.

## 6. People and the HR system

| State | Behaviour |
|---|---|
| Sync ran overnight | Count of rows that came through |
| Sync failed | Says so, and that the list is stale rather than wrong |
| Rows rejected | Each with its reason, re-uploadable |
| Local edit | **Overwritten on the next sync — HRMS wins.** The screen must say so or people lose work silently |
| Someone left | `status: exited`, never deleted, so their history survives |
| No level | Warned — level-limited awards skip them |

## 7. Teams and levels

Departments are a **tree**, nullable `parent_id`, rendered to real depth. Deleting one that
still has people returns `department_not_empty` with both `employee_count` and `child_count`.
Levels are a ranked ladder; "at or below their own level" is a rank comparison.

## 8. Budgets

Capped by amount **and/or** award count — either nullable, at least one set. A manager budget
is often "12 spot awards a quarter", not a rupee figure. `null` means **uncapped**, never
zero. Owner has left → nobody gets the low-balance alert, and it says so.

**Lapse:** *"Money not given by 30 September goes back to the company. It does not roll
over."* Shown well before the day, with per-manager unspent figures and a nudge.

## 9. Certificates

Issued certificates are **frozen** — `template_version`, `rendered_values` and `serial` travel
with the file, so a rebrand cannot reach back into one already given. Unknown merge tokens are
flagged before use, because they print exactly as written. Backend tokens are
`{{recipient_name}} {{award_label}} {{citation}} {{grantor_name}} {{issued_on}}
{{client_logo}} {{serial}}`.

There is **no update route** — the backend creates and documents no PUT.

## 10. Requests, delegation, access

Raise → owner queue → approved / refused / withdrawn. Handing sign-off over has an end date
and can be ended early. Granting access is per-person; until they sign in they see the
no-access screen.

## 11. Reports and exports

Exports return **202 + a poll id**; `kind` is an enum, not free text. Coverage and tax need a
monthly headcount snapshot that does not exist yet — said plainly rather than half-built.

---

## Every failure state, on demand

The scenario panel forces each without touching a real environment: recognition not in the
plan · people sync stopped · budgets dry · someone got there first · server error · rate
limited · read-only user.

The page also carries dedicated state screens: loading · empty · error · offline · slow ·
denied · not-found · no-people · notifications-empty.

---

## What is real today, and what is not

`auth.users` is empty, so `current_employee_id()` returns null for **every** caller —
service_role included — and all five `my_*` views return zero rows. `me_context()` returns no
permissions and every module `false`.

So the portal runs its journeys on seeded data, with live data merged in wherever the database
actually has it, and the badge tells you which is which on every screen. That is the honest
position: **the flows are real and complete; the data behind the employee-scoped ones is not,
and cannot be until Supabase auth is wired.**
