#!/usr/bin/env node
/**
 * Live integration check — the REAL rpc adapter against the REAL database.
 *
 * The conformance suite stubs fetch, so it proves the adapter's shape but not that it can
 * talk to PostgREST. This proves the round trip: real HTTP, real decode, real Money.
 *
 * Read-only. Every call is a GET, and PostgREST refuses GET on VOLATILE functions, so
 * nothing here can mutate. Not part of `npm test` — it needs network and credentials.
 */
import { createRequire } from 'node:module'
import { register } from 'node:module'
import { pathToFileURL } from 'node:url'

const URL_ = process.env.SUPABASE_URL
// A server key is fine here — this script runs on the build machine and nothing it reads
// is ever bundled. It is read-only regardless: every call below is a GET.
const KEY = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_ANON_KEY
if (!URL_ || !KEY) {
  console.error('SUPABASE_URL and SUPABASE_SERVICE_KEY (or SUPABASE_ANON_KEY) must be set.')
  process.exit(1)
}

// The adapter is TypeScript with @/ aliases, so exercise it through Vite's SSR pipeline
// rather than re-implementing it here — that would prove nothing about the real code.
const { createServer } = await import('vite')
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })

try {
  const { createRpcAdapter } = await server.ssrLoadModule('/src/adapters/rpc.ts')
  const { formatMoney } = await server.ssrLoadModule('/src/contract/money.ts')
  const { isAppError } = await server.ssrLoadModule('/src/contract/errors.ts')

  const client = createRpcAdapter({ url: URL_, anonKey: KEY })

  const probe = async (label, fn) => {
    try {
      const out = await fn()
      const shape = Array.isArray(out) ? `array(${out.length})` : typeof out === 'object' && out ? 'object' : String(out)
      console.log(`  ok    ${label.padEnd(26)} ${shape}`)
      return out
    } catch (err) {
      if (isAppError(err)) {
        const e = err.appError
        const tag = e.code === 'not_implemented' ? 'gap' : 'err'
        console.log(`  ${tag}   ${label.padEnd(26)} ${e.code} — ${e.message.slice(0, 70)}`)
        return null
      }
      console.log(`  FAIL  ${label.padEnd(26)} ${err?.message}`)
      process.exitCode = 1
      return null
    }
  }

  console.log(`\n  live integration · ${URL_}\n`)

  const me = await probe('getMeContext', () => client.getMeContext())
  if (me) {
    console.log(`        permissions: ${me.permissions.length} · roles: ${me.roles.length}`)
    const on = Object.entries(me.modules).filter(([, v]) => v).map(([k]) => k)
    console.log(`        modules on:  ${on.length ? on.join(', ') : 'none'}`)
  }

  const grantable = await probe('getGrantableAwards', () => client.getGrantableAwards())
  if (grantable?.length) {
    for (const g of grantable) {
      console.log(`        ${g.awardCode}: ${formatMoney(g.valueAmount)} · budget left ${formatMoney(g.budgetRemaining)}`)
    }
  }

  await probe('getModules', () => client.getModules())
  await probe('listGrants', () => client.listGrants({}, { limit: 5 }))
  await probe('listApprovalInbox', () => client.listApprovalInbox({}))
  await probe('listEmployees', () => client.listEmployees({}, { limit: 5 }))

  console.log(`
  Read the result above as: ok = round trip worked · gap = this transport has no route
  (expected, and named) · err = the server refused with a domain code · FAIL = broken.
`)
} finally {
  await server.close()
}
