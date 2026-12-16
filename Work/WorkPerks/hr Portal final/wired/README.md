# Wired prototype

`Recognition-DemoFinal.html` connected to the live database.

Your original file is **untouched**. `Recognition-DemoFinal.wired.html` is a copy with one
`<script>` tag added before `</body>`.

## Run it

```
set -a && . ../hr-console/.env.local && set +a
node serve.mjs
# http://localhost:5174/
```

## How it works

The prototype routes all 49 API methods through one function, `route()`. `live-adapter.js`
replaces it. Nothing else in the 8,686-line page changes.

- **Money.** The database stores numeric **rupees**; this page's `fmt` divides by 100, so it
  expects **paise**. The adapter multiplies by 100 at the boundary and nowhere else, on a
  named list of money fields. `award_count` and every other non-money field are untouched.
- **Errors.** Domain codes are read from the body. PostgREST's SQLSTATE is kept as a
  transport fault and never becomes a domain code. Copy comes from `error_catalogue`, fetched
  once at boot.
- **Gaps.** Routes with no backend return `not_implemented` with the reason, so the page can
  say "not built yet" instead of "something went wrong". Nothing is faked.
- **Credentials.** The page calls same-origin `/db/*`; `serve.mjs` attaches the service key.
  Verified: 0 occurrences of the key in the page or the adapter.

## What is live

| Works | Reads |
|---|---|
| `/me/context` | `me_context()` |
| `/rewards/award-types` | `my_grantable()` |
| `/rewards/rules` | `my_grantable()` |
| `/rewards/budgets` | `my_grantable()` |
| `POST /rewards/grants` | `give_reward_by_code()` / `give_reward()` |
| `/rewards/grants` | `my_reward_grants` |
| `/certificates/:id` | `my_certificates` |

Everything else returns a named gap.

## What you will see

A console with **no features enabled**, because `me_context()` returns every module `false`
for every caller while `auth.users` is empty. That is the honest state of the backend, not a
wiring failure. See `../EDGE-CASES.md`.
