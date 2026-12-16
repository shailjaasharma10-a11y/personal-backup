#!/usr/bin/env node
/** Turns the committed error_catalogue snapshot into a typed module. */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const src = resolve(HERE, '../src/contract/generated/error-catalogue.json')
const out = resolve(HERE, '../src/contract/generated/error-catalogue.ts')

const rows = JSON.parse(readFileSync(src, 'utf8'))
  .map((r) => ({
    code: r.code,
    title: r.title,
    message: r.message,
    detailKeys: r.detail_keys ?? [],
    retryable: r.retryable,
    httpStatus: r.http_status,
  }))
  .sort((a, b) => a.code.localeCompare(b.code))

const entries = rows
  .map(({ code, ...rest }) => `  ${JSON.stringify(code)}: ${JSON.stringify(rest)},`)
  .join('\n')

writeFileSync(
  out,
  `/**
 * Generated from \`select * from public.error_catalogue\` — do not edit by hand.
 * Refresh with \`npm run contract:pull && node scripts/gen-catalogue.mjs\`.
 *
 * ${rows.length} domain codes. Copy lives in the database so the browser and the
 * server cannot drift about what a failure means.
 */
export type CatalogueEntry = {
  title: string
  message: string
  detailKeys: readonly string[]
  retryable: boolean
  httpStatus: number
}

export const ERROR_CATALOGUE: Readonly<Record<string, CatalogueEntry>> = {
${entries}
}

export type CatalogueCode = keyof typeof ERROR_CATALOGUE
`,
)
console.log(`  generated ${rows.length} catalogue entries`)
