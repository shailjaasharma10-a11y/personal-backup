/**
 * Serverless database proxy.
 *
 * How the portal reaches Supabase from Vercel WITHOUT a key in the browser. Credentials live
 * in Vercel environment variables, are read here on the server, and never appear in anything
 * the browser downloads.
 *
 * Reached via a rewrite: /api/db/<anything> -> /api/proxy?path=<anything>. An explicit
 * rewrite rather than a [...catch-all] file, because the catch-all named its parameter
 * "...path" and did not match nested routes at all.
 *
 * Configure in Vercel (Settings -> Environment Variables):
 *   SUPABASE_URL          https://<ref>.supabase.co
 *   SUPABASE_KEY          the key to use
 *   SUPABASE_ALLOW_WRITES "true" only if this deployment should write
 *
 * Unset, it reports itself unconfigured and the page falls back to its bundled snapshot.
 *
 * -------------------------------------------------------------------------
 * BEFORE SETTING A SERVICE_ROLE KEY
 *
 * service_role bypasses Row Level Security completely. Behind a public URL that means anyone
 * who finds this site can read the entire database - and with writes enabled, change it.
 * Writes are refused by default for that reason, but read access alone is already the whole
 * customer list.
 *
 * The safe shape is the anon key plus RLS deciding what a signed-in person may see. If you
 * must use service_role, turn on Vercel Deployment Protection so the site is not public.
 * -------------------------------------------------------------------------
 */

/** RPCs that only read. PostgREST needs POST for functions taking arguments, so a blanket
 *  GET-only rule would block legitimate reads. Every writing function is absent by design. */
const READ_ONLY_RPCS = new Set([
  'me_context', 'my_grantable', 'my_wallet', 'check_affordability',
  'current_employee_id', 'api_contract',
])

export default async function handler(req, res) {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_KEY
  const allowWrites = process.env.SUPABASE_ALLOW_WRITES === 'true'

  res.setHeader('Cache-Control', 'no-store')

  const raw = req.query.path
  const path = (Array.isArray(raw) ? raw[0] : raw || '').replace(/^\/+/, '')

  if (path === '' || path === 'health') {
    // Whether a database is wired. Never which one, and never with what.
    return res.status(200).json({ ok: true, configured: !!(url && key), writes: allowWrites })
  }

  if (!url || !key) {
    return res.status(503).json({
      ok: false,
      error: 'not_configured',
      message: 'No database is configured for this deployment. Set SUPABASE_URL and SUPABASE_KEY.',
    })
  }

  const rpcName = path.includes('/rpc/') ? path.split('/rpc/')[1].split('?')[0] : null
  const permitted =
    req.method === 'GET' ||
    (req.method === 'POST' && rpcName && READ_ONLY_RPCS.has(rpcName)) ||
    allowWrites

  if (!permitted) {
    return res.status(403).json({
      ok: false,
      error: 'read_only',
      message: 'This deployment does not write to the database.',
      blocked: req.method + ' /' + path,
    })
  }

  // Everything after ?path= is the upstream path; the rest of the query string is the
  // caller's own (select, filters, limit) and is forwarded intact.
  const extra = Object.entries(req.query)
    .filter(([k]) => k !== 'path')
    .map(([k, v]) => encodeURIComponent(k) + '=' + encodeURIComponent(Array.isArray(v) ? v[0] : v))
    .join('&')

  const target = url + '/' + path + (extra ? (path.includes('?') ? '&' : '?') + extra : '')

  try {
    const upstream = await fetch(target, {
      method: req.method,
      headers: {
        apikey: key,
        Authorization: 'Bearer ' + key,
        'Content-Type': 'application/json',
        Accept: 'application/json',
        // Forward the caller's session when there is one, so RLS can do its job.
        ...(req.headers.cookie ? { cookie: req.headers.cookie } : {}),
      },
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : JSON.stringify(req.body ?? {}),
    })

    const text = await upstream.text()
    const range = upstream.headers.get('content-range')
    if (range) res.setHeader('Content-Range', range)
    res.setHeader('Content-Type', 'application/json')
    return res.status(upstream.status).send(text)
  } catch (err) {
    return res.status(502).json({ ok: false, error: 'upstream_unreachable', message: String(err?.message ?? err) })
  }
}
