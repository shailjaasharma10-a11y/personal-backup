# Recognition HR console

React + TypeScript + Vite. TanStack Query for server state, React Router. No component library.

## Running it

```
cp .env.example .env.local     # fill in the URL and the ANON key
npm install
npm run dev
```

`npm run dev` and `npm run build` both run the contract gate first. It reads
`select public.api_contract()` and `public.error_catalogue` from the live database and
generates `src/contract/generated/`. **If it cannot reach the database, the build fails.**
It does not fall back to a cached copy and it does not infer the money unit from sample
data — ₹2,500 rendered as ₹25.00 is still a plausible-looking number.

## Keys

**Never put a service_role key in a `VITE_*` variable.** Those are inlined into the browser
bundle, so it would be readable by every visitor and would bypass RLS entirely. The build
refuses to start if `VITE_SUPABASE_ANON_KEY` holds anything but an anon key.

There are two ways to run:

**Through the dev proxy (what `.env.local` is set up for).** `VITE_SUPABASE_URL=/db`, the
browser calls this dev server same-origin, and `vite.config.ts` attaches
`SUPABASE_SERVICE_KEY` server-side. The key stays in the Node process and never reaches the
browser — verified by a test and by grepping the served modules. `server.proxy` exists only
in dev, so this path cannot end up in a production build.

**Direct to Supabase (how it deploys).** `VITE_SUPABASE_URL=https://<ref>.supabase.co` and
`VITE_SUPABASE_ANON_KEY=<anon key>`. RLS and the cookie session do the work the proxy stands
in for.

## Commands

| | |
|---|---|
| `npm run dev` | contract gate, then Vite |
| `npm run build` | contract gate, typecheck, bundle |
| `npm test` | 47 tests, offline — stubbed transports |
| `npm run integration` | the real rpc adapter against the real database, read-only |
| `npm run contract` | regenerate `src/contract/generated/` |

## How it is put together

Every screen talks to `HrConsoleClient` (`src/contract/client.ts`) and nothing imports an
adapter directly. Two adapters satisfy it:

- `rpcAdapter` — the live Postgres functions. This is what exists today.
- `expressAdapter` — the REST routes in `01-hr-portal.md`. None of them are built yet.

`VITE_ADAPTER` chooses. Both satisfy the same types and the same test suite. Where a
transport has no route it throws a named gap, which the UI renders as "Not built yet" —
never a faked result.

Money is rupees on the wire and paise internally, constructed only at the adapter boundary
and formatted in exactly one function. No component does arithmetic on an amount.

See `REPORT.md` for the contract findings, the client-side write audit, and what is blocked.
