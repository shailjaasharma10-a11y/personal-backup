#!/usr/bin/env node
/**
 * Serves the wired prototype and proxies the database.
 *
 * The service_role key is held HERE, server-side, and attached to proxied requests. The
 * browser never receives it — it calls same-origin /db/* and this process adds the
 * credentials. A service_role key in the page would be readable by anyone who opens
 * devtools and would bypass RLS completely.
 *
 * Read-only by construction: only GET and POST-to-RPC are forwarded, and the RPCs this
 * prototype calls are the ones the contract documents.
 */
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = resolve(fileURLToPath(new URL('.', import.meta.url)))
const PORT = Number(process.env.PORT ?? 5174)
// Two backends. The clone is writable and local; the real Supabase is read-only, always.
//   CLONE_URL set  -> /db/* goes to the clone, and writes are allowed because they land in
//                     clone/data/*.json and never touch the customer's database.
//   otherwise      -> /db/* goes to the real Supabase, and every write is refused.
const CLONE_URL = process.env.CLONE_URL
const DB_URL = CLONE_URL || process.env.SUPABASE_URL
const DB_KEY = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_ANON_KEY
const WRITABLE = !!CLONE_URL

if (!DB_URL || (!WRITABLE && !DB_KEY)) {
  console.error('Set CLONE_URL for the clone, or SUPABASE_URL + SUPABASE_SERVICE_KEY for the real database.')
  process.exit(1)
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css' }

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`)

  // ---- database proxy: credentials attached here, never in the page ----
  if (url.pathname.startsWith('/db/')) {
    // ------------------------------------------------------------------
    // HARD CONSTRAINT: this proxy can only read.
    //
    // Nothing this portal does may add a row to the customer's database.
    // That is enforced here rather than trusted to the client, because a
    // convention in the adapter is one careless edit away from a write.
    //
    // Two gates:
    //   1. Only GET is forwarded. PATCH/PUT/DELETE never reach Supabase.
    //   2. POST is allowed ONLY to the read-only RPCs named below —
    //      PostgREST needs POST for functions taking arguments, so a blanket
    //      GET-only rule would block legitimate reads. Every writing RPC
    //      (give_reward, give_reward_by_code, cancel_order, reveal_claim_code)
    //      is absent from this list and is answered by the session layer.
    // ------------------------------------------------------------------
    const READ_ONLY_RPCS = new Set([
      'me_context', 'my_grantable', 'my_wallet', 'check_affordability',
      'current_employee_id', 'api_contract',
    ])

    const isRpc = url.pathname.startsWith('/db/rest/v1/rpc/')
    const rpcName = isRpc ? url.pathname.split('/rpc/')[1]?.split('?')[0] : null

    // Against the clone every method is allowed — nothing there is the customer's data.
    // Against the real database the gate below stands, unchanged.
    const allowed =
      WRITABLE ||
      req.method === 'GET' ||
      (req.method === 'POST' && rpcName !== null && READ_ONLY_RPCS.has(rpcName))

    if (!allowed) {
      res.writeHead(403, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({
        ok: false,
        error: 'read_only_portal',
        blocked: `${req.method} ${url.pathname}`,
        message: 'This portal never writes to the database. The action was handled in your session instead.',
      }))
      console.log(`  blocked write  ${req.method} ${url.pathname}`)
      return
    }

    const target = DB_URL + url.pathname.slice(3) + url.search
    const body = req.method === 'POST' ? await readBody(req) : undefined
    try {
      const upstream = await fetch(target, {
        method: req.method,
        headers: WRITABLE
          ? { 'Content-Type': 'application/json', Accept: 'application/json' }
          : {
              apikey: DB_KEY,
              Authorization: `Bearer ${DB_KEY}`,
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
        body,
      })
      const text = await upstream.text()
      res.writeHead(upstream.status, { 'Content-Type': 'application/json' })
      res.end(text)
    } catch (err) {
      res.writeHead(502, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ message: String(err?.message ?? err) }))
    }
    return
  }

  // ---- static ----
  const name = url.pathname === '/' ? '/Recognition-DemoFinal.wired.html' : url.pathname
  try {
    const file = await readFile(join(HERE, name.replace(/^\/+/, '')))
    res.writeHead(200, { 'Content-Type': TYPES[extname(name)] ?? 'application/octet-stream' })
    res.end(file)
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' })
    res.end('Not found')
  }
})

function readBody(req) {
  return new Promise((ok) => {
    let b = ''
    req.on('data', (c) => (b += c))
    req.on('end', () => ok(b || undefined))
  })
}

server.listen(PORT, () => {
  console.log(`\n  wired prototype   http://localhost:${PORT}/`)
  console.log(`  database proxy    /db/*  ->  ${DB_URL}`)
  console.log(`  mode              ${WRITABLE ? 'CLONE — writes persist to clone/data/' : 'REAL DATABASE — read-only, every write refused'}`)
  console.log(`  key               held server-side, never sent to the browser\n`)
})
