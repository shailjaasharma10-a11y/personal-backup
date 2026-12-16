#!/usr/bin/env node
/**
 * Snapshots the readable Supabase data into clone/data/*.json.
 *
 * Read-only against the customer's database — every request is a GET. It writes only to
 * local files, which become the clone you can then add to freely.
 *
 * Relations the storefront does not expose (the whole `hrms` schema) cannot be cloned,
 * because PostgREST will not serve them. Those are seeded instead — see seed.mjs.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const OUT = resolve(HERE, '../data')

const URL_ = process.env.SUPABASE_URL
const KEY = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_ANON_KEY
if (!URL_ || !KEY) {
  console.error('SUPABASE_URL and SUPABASE_SERVICE_KEY must be set.')
  process.exit(1)
}

/** Rows per relation. Enough to be representative without pulling 26k occurrences. */
const LIMIT = Number(process.env.CLONE_LIMIT ?? 500)

/** Big or irrelevant to the HR portal — skipped to keep the clone small and readable. */
const SKIP = new Set([
  'spatial_ref_sys', 'geography_columns', 'geometry_columns',
  'occurrence', 'occurrence_open', 'places_sweep', 'pincode_target',
])

const headers = { apikey: KEY, Authorization: `Bearer ${KEY}`, Accept: 'application/json' }

async function get(path) {
  const res = await fetch(`${URL_}/rest/v1/${path}`, { headers })
  if (!res.ok) return null
  return res.json()
}

async function countOf(rel) {
  const res = await fetch(`${URL_}/rest/v1/${rel}?select=*&limit=1`, {
    headers: { ...headers, Prefer: 'count=exact' },
    method: 'GET',
  })
  const range = res.headers.get('content-range')
  return range ? Number(range.split('/')[1]) : null
}

console.log(`\n  cloning ${URL_}\n`)

const spec = await get('')
if (!spec) {
  console.error('  could not read the OpenAPI spec — is the key valid?')
  process.exit(1)
}

const relations = Object.keys(spec.paths ?? {})
  .filter((p) => p !== '/' && !p.startsWith('/rpc/'))
  .map((p) => p.replace(/^\//, ''))
  .filter((r) => !SKIP.has(r))

mkdirSync(OUT, { recursive: true })

const manifest = { source: URL_, takenAt: new Date().toISOString(), limit: LIMIT, relations: {}, rpcs: {} }
let total = 0

for (const rel of relations) {
  const rows = await get(`${rel}?select=*&limit=${LIMIT}`)
  if (rows === null) {
    manifest.relations[rel] = { rows: null, note: 'not readable' }
    continue
  }
  const full = await countOf(rel)
  writeFileSync(resolve(OUT, `${rel}.json`), JSON.stringify(rows, null, 2))
  manifest.relations[rel] = { rows: rows.length, inSource: full, truncated: full !== null && full > rows.length }
  total += rows.length
  const mark = manifest.relations[rel].truncated ? ` (of ${full})` : ''
  console.log(`  ${String(rows.length).padStart(5)} ${rel}${mark}`)
}

// The contract RPCs, so the clone carries the same rules as the source.
for (const fn of ['api_contract', 'me_context', 'my_grantable']) {
  const out = await get(`rpc/${fn}`)
  if (out !== null) {
    writeFileSync(resolve(OUT, `rpc.${fn}.json`), JSON.stringify(out, null, 2))
    manifest.rpcs[fn] = Array.isArray(out) ? out.length : 'object'
  }
}

writeFileSync(resolve(OUT, '_manifest.json'), JSON.stringify(manifest, null, 2))

console.log(`\n  ${total} rows across ${Object.keys(manifest.relations).length} relations`)
console.log(`  written to clone/data/\n`)
