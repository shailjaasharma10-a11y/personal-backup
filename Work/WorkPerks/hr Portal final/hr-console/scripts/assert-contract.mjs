#!/usr/bin/env node
/**
 * Build gate. Runs before dev and before build.
 *
 * Fetches `select public.api_contract()` and `public.error_catalogue` from the live
 * database and generates the two files the contract layer compiles against:
 *
 *   src/contract/generated/money-fields.ts   the 22 money-bearing field paths
 *   src/contract/generated/error-copy.ts     the 25 domain error codes and their copy
 *
 * If the database cannot be reached, this FAILS THE BUILD. It does not fall back to a
 * cached copy and it does not infer the money unit from sample data — ₹2,500 rendered as
 * ₹25.00 is still a plausible-looking number, and that is the single easiest thing in this
 * project to get silently wrong.
 *
 * Credentials come from the environment. Nothing is committed:
 *   SUPABASE_URL=https://<ref>.supabase.co
 *   SUPABASE_ANON_KEY=<anon key>          # anon is enough — error_catalogue is anon-readable
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const OUT = resolve(HERE, '../src/contract/generated')

const URL_ = process.env.SUPABASE_URL
const KEY = process.env.SUPABASE_ANON_KEY

/** Everything this script knows about the contract, asserted rather than remembered. */
const EXPECT = {
  storage_unit: 'rupees',
  storage_type: 'numeric(14,2)',
  currency: 'INR',
  money_field_count: 22,
}

function die(msg, detail) {
  console.error('\n  contract assertion failed\n')
  console.error(`  ${msg}\n`)
  if (detail) console.error(`${String(detail).split('\n').map((l) => '    ' + l).join('\n')}\n`)
  console.error('  Nothing was generated. Fix the contract or the connection, then build again.\n')
  process.exit(1)
}

if (!URL_ || !KEY) {
  die(
    'SUPABASE_URL and SUPABASE_ANON_KEY are not set, so api_contract() could not be reached.',
    'Set both and run again. Do not guess the money unit from sample data.',
  )
}

/**
 * Refuse to build a bundle carrying a service_role key.
 *
 * VITE_* variables are inlined into the client JavaScript, so whatever is in
 * VITE_SUPABASE_ANON_KEY is readable by anyone who opens devtools. A service_role key
 * bypasses RLS entirely — shipping one is handing every visitor full read/write on the
 * database. The anon key is the only key that may reach a browser.
 */
function roleOf(jwt) {
  try {
    const payload = jwt.split('.')[1]
    if (!payload) return null
    const json = Buffer.from(payload.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')
    return JSON.parse(json).role ?? null
  } catch {
    return null
  }
}

// The browser key is fatal: VITE_* is inlined into the bundle and ships to every visitor.
const browserRole = roleOf(process.env.VITE_SUPABASE_ANON_KEY ?? '')
if (browserRole && browserRole !== 'anon') {
  die(
    `VITE_SUPABASE_ANON_KEY holds a ${browserRole} key, not an anon key.`,
    'VITE_* variables are inlined into the client bundle, so this key would be readable by\n' +
      'anyone who opens devtools — and a service_role key bypasses RLS completely.\n' +
      'Put the anon key there (Supabase dashboard → Project Settings → API → anon public).\n' +
      'Rotate the service_role key if it has been exposed.',
  )
}

// The build-machine key never leaves this process, so it is a warning rather than a stop.
const buildRole = roleOf(KEY)
if (buildRole && buildRole !== 'anon') {
  console.warn(
    `\n  warning: SUPABASE_ANON_KEY is a ${buildRole} key.\n` +
      `  It is never bundled, but this script only needs anon — api_contract() and\n` +
      `  error_catalogue are both anon-readable. Prefer the anon key here too.\n`,
  )
}

async function get(path) {
  const res = await fetch(`${URL_}/rest/v1/${path}`, {
    method: 'GET',
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, Accept: 'application/json' },
  })
  if (!res.ok) throw new Error(`GET /rest/v1/${path} -> HTTP ${res.status} ${await res.text()}`)
  return res.json()
}

let contract, catalogue
try {
  ;[contract, catalogue] = await Promise.all([
    get('rpc/api_contract'),
    get('error_catalogue?select=code,http_status,title,message,detail_keys,retryable&order=code'),
  ])
} catch (err) {
  die('Could not reach the live database.', err.message)
}

// ---- money -----------------------------------------------------------------

const money = contract?.money
if (!money) die('api_contract() came back without a `money` block.', JSON.stringify(contract, null, 2))

if (money.storage_unit !== EXPECT.storage_unit) {
  die(
    `api_contract().money.storage_unit is "${money.storage_unit}", not "${EXPECT.storage_unit}".`,
    'The backend changed its money unit. The Money type and every adapter boundary need\n' +
      'reviewing before this build can be trusted. Stop and read 07-frontend-contract.md §1.',
  )
}
if (money.storage_type !== EXPECT.storage_type) {
  die(`api_contract().money.storage_type is "${money.storage_type}", not "${EXPECT.storage_type}".`)
}
if (contract.currency !== EXPECT.currency) {
  die(`api_contract().currency is "${contract.currency}", not "${EXPECT.currency}".`)
}

const fields = money.affected_fields
if (!Array.isArray(fields)) die('api_contract().money.affected_fields is not an array.')
if (fields.length !== EXPECT.money_field_count) {
  die(
    `api_contract() lists ${fields.length} money-bearing fields; this build expects ${EXPECT.money_field_count}.`,
    'A field was added or removed. Every new one needs a Money construction at the adapter\n' +
      'boundary before EXPECT.money_field_count is raised here.\n\n' +
      fields.map((f) => '  ' + f).join('\n'),
  )
}

// ---- errors ----------------------------------------------------------------

if (!Array.isArray(catalogue) || catalogue.length === 0) {
  die('public.error_catalogue came back empty. Error copy cannot be generated.')
}

// Codes the catalogue does not carry, filled locally.
//
// `already_exists` — the prototype's copy verbatim; it is well written and in the right voice.
// `compliance_open` — in neither the catalogue nor the prototype. Copy written here and
//   AGREED on 31 Aug 2026. It stays local only because the backend has not added the code to
//   public.error_catalogue yet; that is a reported gap, not a decision to keep it here.
const LOCAL_COPY = {
  already_exists: {
    http_status: 409,
    title: 'That already exists',
    message: 'Something with the same name or code is already here. Give this one a different one.',
    detail_keys: ['conflict'],
    retryable: false,
  },
  compliance_open: {
    http_status: 422,
    title: 'There are open compliance items',
    message: 'This cannot go ahead until the items below are cleared.',
    detail_keys: ['issues'],
    retryable: false,
  },
}

// ---- generate ---------------------------------------------------------------

mkdirSync(OUT, { recursive: true })
const stamp = `// Generated by scripts/assert-contract.mjs from the live database. Do not edit.\n// Regenerate with \`npm run contract\`.\n\n`

writeFileSync(
  resolve(OUT, 'money-fields.ts'),
  stamp +
    `export const MONEY_STORAGE_UNIT = ${JSON.stringify(money.storage_unit)} as const\n` +
    `export const MONEY_STORAGE_TYPE = ${JSON.stringify(money.storage_type)} as const\n` +
    `export const CURRENCY = ${JSON.stringify(contract.currency)} as const\n\n` +
    `/** The ${fields.length} money-bearing fields api_contract() names. A Money may only be\n` +
    ` *  constructed against one of these paths — see contract/money.ts. */\n` +
    `export const MONEY_FIELDS = ${JSON.stringify(fields, null, 2)} as const\n\n` +
    `export type MoneyField = (typeof MONEY_FIELDS)[number]\n\n` +
    `export const MONEY_FIELD_SET: ReadonlySet<string> = new Set(MONEY_FIELDS)\n`,
)

const codes = {}
for (const row of catalogue) {
  codes[row.code] = {
    http_status: row.http_status,
    title: row.title,
    message: row.message,
    detail_keys: row.detail_keys ?? [],
    retryable: !!row.retryable,
    source: 'catalogue',
  }
}
const extras = []
for (const [code, copy] of Object.entries(LOCAL_COPY)) {
  // If the backend adds one of these to the catalogue, the catalogue wins and the local
  // copy quietly stops being used — which is the outcome we want.
  if (codes[code]) continue
  codes[code] = { ...copy, source: code === 'compliance_open' ? 'agreed' : 'prototype' }
  extras.push(code)
}

writeFileSync(
  resolve(OUT, 'error-copy.ts'),
  stamp +
    `export interface ErrorCopy {\n` +
    `  readonly http_status: number\n` +
    `  readonly title: string\n` +
    `  readonly message: string\n` +
    `  readonly detail_keys: readonly string[]\n` +
    `  readonly retryable: boolean\n` +
    `  /** catalogue = public.error_catalogue · prototype = copied verbatim from the demo\n` +
    `   *  agreed = written here and signed off, pending the backend adding it. */\n` +
    `  readonly source: 'catalogue' | 'prototype' | 'agreed'\n` +
    `}\n\n` +
    `export const ERROR_COPY: Readonly<Record<string, ErrorCopy>> = ${JSON.stringify(codes, null, 2)}\n\n` +
    `export type DomainErrorCode = keyof typeof ERROR_COPY\n`,
)

console.log(`  contract ok`)
console.log(`    money      ${money.storage_unit} · ${money.storage_type} · ${contract.currency} · ${fields.length} fields`)
console.log(`    errors     ${catalogue.length} from catalogue${extras.length ? ` + ${extras.length} local (${extras.join(', ')})` : ''}`)
if (contract.auth?.status?.startsWith('MOCKED')) {
  console.log(`    auth       MOCKED — my_* views return zero rows for every caller`)
}
