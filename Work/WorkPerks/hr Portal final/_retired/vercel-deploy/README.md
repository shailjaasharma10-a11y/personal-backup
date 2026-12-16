# WorkPerks HR portal — pilot deployment

A hosted build of `Recognition-Live.html` for HR testers.

## The one thing that matters

**The database key is not in this folder, and must never be.** The local file
carries a `service_role` key, which ignores every security rule in the
database. Hosting a page containing it would give anyone who opened the link —
or read the page source — full read and write over every client's data.

Here the key lives in a Vercel environment variable. The browser talks only to
`/api/rest/v1/...`, and the serverless function forwards the request
server-side. Nothing secret is ever sent to the browser.

## Deploy

```bash
cd vercel-deploy
npx vercel            # first run: link/create the project
npx vercel --prod     # publish
```

## Environment variables

Set these in **Vercel → Project → Settings → Environment Variables**
(never in a file that gets committed):

| Name | Value | Notes |
|---|---|---|
| `SUPABASE_URL` | `https://vkyxfntunmbxeujpnnjd.supabase.co` | |
| `SUPABASE_SERVICE_KEY` | the `service_role` key | Server-side only. Never `NEXT_PUBLIC_`, never in `public/`. |
| `PILOT_TOKEN` | any long random string | The shared pilot password. Leave unset only if you want the API open, which you do not. |
| `ALLOW_WRITES` | `false` | Set to `true` only when you want testers giving real awards. |

Generate a token:

```bash
openssl rand -hex 24
```

## Inviting a tester

Send the link with the token attached, once:

```
https://<your-app>.vercel.app/?k=<PILOT_TOKEN>
```

The page stores it and cleans the URL, so the token is not left sitting in the
address bar or in browser history for the next person at the desk. Anyone
arriving without it gets "You need the full invite link" rather than a broken
screen.

## What the proxy allows

Deliberately narrow — it is a pilot gate, not a general database tunnel:

- **Read** the tables the app actually uses (catalogue, taxonomy, centres,
  orders, error catalogue, and the six `my_*` views)
- **Read** `api_contract`, `me_context`, `my_grantable`, `my_wallet`,
  `check_affordability`
- **Write** only `give_reward_by_code`, and only when `ALLOW_WRITES=true`

Anything else returns a refusal. Adding a screen that needs a new table means
adding it to the allowlist in `api/rest/v1/[...path].js` on purpose.

## What testers will and will not see

Working today: the employer-funded catalogue, spend categories, centres, orders,
and every error message.

Empty today: everything personal — awards, certificates, wallet. Those views
filter on "who is signed in", and until real Supabase auth exists nobody is
signed in, so they return no rows for everyone. This is a backend gap and
cannot be worked around from the front end.

Marked "not built": most HR admin screens. Award types, budgets, teams, levels,
rules and approvals live in the `hrms` schema, which is not exposed at all. Each
screen says which table it is waiting on rather than pretending.

## Retiring this proxy

When real Supabase auth lands, this whole folder should shrink: point the app
back at Supabase directly with the **publishable** key, let row-level security
do the work, and delete the proxy and the pilot token. The proxy exists only
because there is no login yet.
