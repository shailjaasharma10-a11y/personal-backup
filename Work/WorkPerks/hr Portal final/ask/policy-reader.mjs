#!/usr/bin/env node
/* ============================================================================
   policy-reader — reads an uploaded policy document with Claude.

   The portal's built-in reader was a hand-rolled PDF parser and a set of
   keyword rules. It worked on the documents it was written against and on
   almost nothing else: a policy saved from Word or printed from a browser
   came out as zero characters, and the same facts worded differently — a
   table, "INR 6 lakh", "Technology (Engineering)" — produced no awards, no
   budgets, no rules. This replaces both halves: the file goes to Claude as-is
   (PDFs are read natively, tables and scans included) and comes back as the
   portal's own shape, every figure carrying the sentence it came from.

   This is the local service, for the portal running on a laptop. The hosted
   portal uses deploy/api/policy-reader.js. Both run the same prompt and schema
   from deploy/api/_reader-core.js, so they cannot drift apart.

   Like ask-proxy, it is the only process that holds the API key, and it has
   NO DATABASE ACCESS. It sees one document plus the names of the portal's
   departments, bands and benefit categories. It never sees an employee.

   Start:  ANTHROPIC_API_KEY=sk-… node policy-reader.mjs   (or ./start-portal.sh)
   Without it running, the portal falls back to its built-in reader and says so.
   ========================================================================== */
import http from 'node:http'
import Anthropic from '@anthropic-ai/sdk'
import { readDocument, ReaderError, MODEL } from '../deploy/api/_reader-core.js'

const PORT = Number(process.env.READER_PORT || 5192)
const ORIGIN = process.env.READER_ORIGIN || '*'   // lock to the portal origin before production
const MAX_BYTES = 30 * 1024 * 1024                // the API takes 32 MB per request; leave room

const client = new Anthropic()

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': ORIGIN,
    'Access-Control-Allow-Headers': 'Content-Type, x-reader-key', 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS' })
  res.end(JSON.stringify(body))
}

http.createServer((req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, {})
  if (req.method === 'GET' && (req.url === '/health' || req.url === '/read')) return send(res, 200, { ok: true, model: MODEL })
  if (req.method !== 'POST' || req.url !== '/read') return send(res, 404, { ok: false, message: 'not found' })
  let size = 0; const chunks = []
  req.on('data', c => { size += c.length; if (size > MAX_BYTES) req.destroy(); else chunks.push(c) })
  req.on('end', async () => {
    let body
    try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch { return send(res, 400, { ok: false, message: 'Bad request.' }) }
    if (!body.file || !body.file.data) return send(res, 400, { ok: false, message: 'No file.' })
    /* One JSON object per line, as they happen: progress while Claude reads,
       then the result or the error. The portal shows the progress live. */
    res.writeHead(200, { 'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-cache',
      'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type, x-reader-key' })
    const line = o => res.write(JSON.stringify(o) + '\n')
    try {
      const out = await readDocument(client, body.file, body.portal || {}, p => line({ type: 'progress', ...p }))
      console.log(`read ${body.file.name || 'file'}: ${out.result.doc_type}, ${out.result.awards.length} awards, ` +
        `${out.result.budgets.length} budgets, ${out.result.grid.length} bands (${out.model})`)
      line({ type: 'result', ok: true, ...out })
    } catch (e) {
      console.error('read failed:', e.message)
      line(e instanceof ReaderError ? { type: 'error', ok: false, code: e.code, message: e.message }
        : { type: 'error', ok: false, code: 'read_failed', message: 'The document could not be read.' })
    }
    res.end()
  })
}).listen(PORT, () => {
  console.log(`\n  policy-reader  http://localhost:${PORT}   model ${MODEL}\n`)
  if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) {
    console.log('  No ANTHROPIC_API_KEY set. Reads will fail until it is; the portal falls back to its built-in reader.\n')
  }
})
