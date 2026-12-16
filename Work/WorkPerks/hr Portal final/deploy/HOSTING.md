# Hosting on Vercel, with Supabase connected

The deployment already has the plumbing. Connecting a database is three environment
variables and a redeploy — no code change.

## How it is wired

```
browser  ──▶  /api/db/rest/v1/…      same-origin, no credentials
              │
              ▼
         api/proxy.js                runs on Vercel, holds the key
              │
              ▼
         Supabase
```

The key lives in a Vercel environment variable. It is read on the server and never appears
in anything the browser downloads — verified on every deploy: no file served carries a JWT
or a database host.

**With nothing configured**, `/api/db/health` reports `configured: false` and the page falls
back to its bundled snapshot. That is the current state, and why the site works today.

## Connecting it

```
cd deploy
npx vercel login
npx vercel link

npx vercel env add SUPABASE_URL production        # https://<ref>.supabase.co
npx vercel env add SUPABASE_KEY production        # see the warning below
npx vercel --prod
```

Confirm with `curl https://<your-site>/api/db/health` → `{"configured":true}`.
The badge on the page then reads **"Data source: live database"** instead of
"bundled snapshot". It never claims to be live when it is not.

## Which key — this is the decision that matters

| Key | What it means on a public URL |
|---|---|
| **`anon`** ✅ | Row Level Security decides what each caller sees. The only key designed to be reachable from a browser. **Use this.** |
| **`service_role`** ⚠️ | Bypasses RLS entirely. Anyone who finds the URL reads the whole database — customers, prospects, suppliers, and the PII in them. Supabase returns 401 without a key, so that key is the only thing between the public and the data. |

If you must use `service_role`, turn on **Vercel Deployment Protection** (Project → Settings →
Deployment Protection) so the site is not public, and leave `SUPABASE_ALLOW_WRITES` unset.
The proxy refuses every write by default.

## Two things to expect once it is connected

**The portal will be empty.** `auth.users` is empty, so `current_employee_id()` returns null
for every caller — service_role included — and all five `my_*` views return zero rows.
`me_context()` returns no permissions and every module `false`. Connecting the database does
not change that; wiring Supabase Auth does.

**Most HR screens still will not have data.** The `hrms` schema is not exposed to PostgREST
and no function covers those tables. Those screens say "not built yet" rather than pretending.

So connecting the database is worth doing when Supabase Auth lands — before that it is
strictly less useful than the bundled snapshot, which at least lets every journey be walked.

## Writes

Refused by default. `SUPABASE_ALLOW_WRITES=true` permits them, and the proxy will then
forward `POST`/`PATCH`/`DELETE`. Do not set it against a customer database unless that is
exactly what you intend.

## Refreshing the bundled snapshot

```
set -a && . ../hr-console/.env.local && set +a
node ../_retired/clone/scripts/snapshot.mjs      # GET only
node ../_retired/clone/scripts/extract-hrms.mjs
```

Then rebuild `public/data/bundle.json` from the 14 relations the portal reads.

---

## The policy reader (Policy intake reads documents with Claude)

`api/policy-reader.js` sends each uploaded policy document to Claude and returns
the awards, budgets, rules and band grid, each with the sentence it came from.
It shares its prompt and schema with the local service (`ask/policy-reader.mjs`)
through `api/_reader-core.js`.

```
npx vercel env add ANTHROPIC_API_KEY production   # required
npx vercel env add READER_PASSCODE production     # recommended — see below
npx vercel --prod                                 # env changes need a redeploy
```

Check: `curl https://<your-site>/api/policy-reader` → `"configured":true`.

- **Unset key:** the upload screen says the reader has no key and falls back to
  the built-in reader, which only understands simple documents.
- **READER_PASSCODE:** without it, anyone who finds the URL can spend the key's
  credit (other websites are refused; scripts are not). With it, the upload
  screen asks for the passcode once per browser. It is deliberately separate
  from `PORTAL_PASSPHRASE`: entering that switches the portal to the live
  database, where the setup flow's functions do not exist yet.
- **File size:** Vercel caps request bodies at 4.5 MB, so the hosted reader
  takes PDFs up to about 3 MB (the local service takes about 22 MB).
- **Time:** `vercel.json` gives the function up to 300 s; a long document can
  take a minute or more.
