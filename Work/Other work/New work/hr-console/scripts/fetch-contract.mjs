#!/usr/bin/env node
/**
 * Build gate for the money contract.
 *
 *   npm run contract:pull    refresh the committed snapshot from the live database
 *   npm run contract:check   assert the snapshot still matches the database  (runs on prebuild)
 *
 * The list of money-bearing fields is NEVER hand-maintained. It comes from
 * `select public.api_contract()` and nowhere else.
 *
 * If the database cannot be reached this script FAILS THE BUILD. It does not
 * fall back to the snapshot and it does not infer the unit from sample data:
 * a rupee figure rendered as if it were paise is still a plausible-looking
 * number, which is exactly why this is a hard stop rather than a warning.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const SNAPSHOT = resolve(HERE, '../src/contract/generated/api-contract.json')
const CATALOGUE = resolve(HERE, '../src/contract/generated/error-catalogue.json')

/** The count is asserted, not assumed. If the backend adds a money field this trips. */
const EXPECTED_MONEY_FIELD_COUNT = 22

const CHECK_ONLY = process.argv.includes('--check')

const url = process.env.SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_KEY ?? process.env.SUPABASE_ANON_KEY

function die(headline, ...rest) {
  console.error(`\n  contract check failed\n\n  ${headline}\n`)
  for (const line of rest) console.error(`  ${line}`)
  console.error('')
  process.exit(1)
}

async function rpc(name) {
  const res = await fetch(`${url}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: {
      apikey: key,
      authorization: `Bearer ${key}`,
      'content-type': 'application/json',
    },
    body: '{}',
  })
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status} ${await res.text()}`)
  return res.json()
}

async function table(name) {
  const res = await fetch(`${url}/rest/v1/${name}?select=*`, {
    headers: { apikey: key, authorization: `Bearer ${key}` },
  })
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status} ${await res.text()}`)
  return res.json()
}

if (!url || !key) {
  die(
    'SUPABASE_URL / SUPABASE_SERVICE_KEY are not set, so api_contract() cannot be reached.',
    'Set them and run again. Do not build against the committed snapshot alone —',
    'it is a record of what the database said, not evidence of what it says now.',
  )
}

let contract
let catalogue
try {
  ;[contract, catalogue] = await Promise.all([rpc('api_contract'), table('error_catalogue')])
} catch (err) {
  die(
    `Could not reach api_contract(): ${err.message}`,
    'Stopping rather than guessing. The money unit is the single easiest thing',
    'in this project to get silently wrong.',
  )
}

const fields = contract?.money?.affected_fields
if (!Array.isArray(fields)) {
  die('api_contract() responded but carries no money.affected_fields array.')
}

if (contract.money.storage_unit !== 'rupees') {
  die(
    `api_contract() reports storage_unit "${contract.money.storage_unit}", not "rupees".`,
    'The whole adapter boundary is built on rupees. Someone changed the contract —',
    'read the change before touching the frontend.',
  )
}

if (fields.length !== EXPECTED_MONEY_FIELD_COUNT) {
  die(
    `api_contract() lists ${fields.length} money-bearing fields, expected ${EXPECTED_MONEY_FIELD_COUNT}.`,
    'Every one of these has to pass through Money at the adapter boundary.',
    'Diff the list, wire the new field, then bump EXPECTED_MONEY_FIELD_COUNT.',
    '',
    ...fields.map((f) => `  - ${f}`),
  )
}

if (CHECK_ONLY) {
  const prev = JSON.parse(readFileSync(SNAPSHOT, 'utf8'))
  const before = JSON.stringify(prev.money.affected_fields)
  const after = JSON.stringify(fields)
  if (before !== after) {
    const added = fields.filter((f) => !prev.money.affected_fields.includes(f))
    const removed = prev.money.affected_fields.filter((f) => !fields.includes(f))
    die(
      'The live money-field list has drifted from the committed snapshot.',
      ...added.map((f) => `  + ${f}   (new, and nothing converts it yet)`),
      ...removed.map((f) => `  - ${f}   (gone, and something still converts it)`),
      '',
      'Run `npm run contract:pull`, then wire or retire each field.',
    )
  }
  console.log(`  contract ok — ${fields.length} money fields, ${catalogue.length} error codes`)
  process.exit(0)
}

writeFileSync(SNAPSHOT, JSON.stringify(contract, null, 2) + '\n')
writeFileSync(CATALOGUE, JSON.stringify(catalogue, null, 2) + '\n')
console.log(
  `  pulled — ${fields.length} money fields, ${catalogue.length} error codes, currency ${contract.currency}`,
)
