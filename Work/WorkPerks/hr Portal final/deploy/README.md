# Recognition portal — deployable build

A static site. **No database credentials ship with it**, and it makes no outbound requests.

## Why there is no live connection

The only key available for this project is `service_role`, which bypasses RLS entirely. On a
public URL that key would let anyone who found the site read the whole customer database —
customers, prospects, suppliers, and the PII in them. Supabase returns 401 without a key, so
that key is the only thing standing between the public and the data.

It would also buy nothing: `auth.users` is empty, so `current_employee_id()` is null for every
caller and `me_context()` returns no permissions and every module `false`. A live-connected
deployment would show an empty console.

So the data ships instead — snapshotted from the real database with GET-only requests, and
trimmed to the 14 relations the portal actually reads (24 KB, down from 19 MB; `prospect`
alone was 12 MB of storefront data the HR console never touches).

## How it works

| File | Role |
|---|---|
| `public/index.html` | the prototype, untouched but for one script tag |
| `public/data/bundle.json` | the snapshot |
| `public/data-layer.js` | intercepts `fetch` for `/db/*` and answers from the bundle |
| `public/live-adapter.js` | money, errors, provenance, the access journey |

Because the data layer speaks the same URLs the local proxy did, `live-adapter.js` is
identical between local and deployed.

**Writes stay in the visitor's browser** (`localStorage`), private to them, sent nowhere.
"Start over" in the badge clears them.

**Money** is numeric rupees in the bundle, as the real backend stores it. The ×100 conversion
to paise happens once, in `live-adapter.js`, at its boundary.

## Run it locally

```
./start.sh          # http://localhost:5180/
```

Identical to what Vercel serves.

## Deploy

```
cd deploy && npx vercel --prod
```

## Verified

`wired/deploy-check.mjs` — 19 checks against the built site: 73/73 screens render, writes
persist and are constrained (duplicate key → `23505`, unfiltered DELETE → `PGRST103`),
idempotency replay returns the original grant, a symbolic award moves no budget, and no file
carries a key or a database host.
