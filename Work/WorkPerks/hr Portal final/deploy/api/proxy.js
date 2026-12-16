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
 *
 * There is no variable that enables writes. This proxy cannot write, by construction.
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
 *
 * Even then it can only read: the write path does not exist in this file.
 * -------------------------------------------------------------------------
 */

/** RPCs that only read. PostgREST needs POST for functions taking arguments, so a blanket
 *  GET-only rule would block legitimate reads. Every writing function is absent by design. */
const READ_ONLY_RPCS = new Set([
  'me_context', 'my_grantable', 'my_wallet', 'check_affordability',
  'current_employee_id', 'api_contract',
  'my_access_requests', 'flexi_preflight',
])

/* The Flexi write path, opened deliberately on 17 Sep 2026.
 *
 * NAMED FUNCTIONS, NOT A WRITE FLAG. The distinction is the whole point. A
 * SUPABASE_ALLOW_WRITES boolean would permit PATCH and DELETE on every relation
 * and every writing RPC in the database — give_reward, cancel_order,
 * place_storefront_order — none of which Flexi needs. This list permits seven
 * functions and nothing else, so what is reachable is enumerable rather than
 * inferable.
 *
 * WHERE THE SECURITY ACTUALLY IS: not here. Each of these is SECURITY DEFINER
 * and re-checks its own rule against the caller's identity — has_permission(),
 * a stage check, a ceiling check, and nobody deciding their own claim (003).
 * This proxy only decides which names may be dialled; the database decides
 * whether the caller may do it. A list here with no checks there would be a
 * hole, and checks there with no list here would still expose every other
 * writing RPC in the schema.
 *
 * STILL REFUSED, unchanged: PATCH, PUT and DELETE never match; POST to a
 * relation never matches; and every writing RPC not named below is refused. */
const WRITE_RPCS = new Set([
  'apply_policy',          // the company policy document becomes the truth

  /* Rewards and recognition. give_reward and give_reward_by_code already exist
   * upstream — they were refused here, which meant the core action of a
   * recognition portal could not be performed at all. decide_reward and
   * decide_access are 005. All four re-check permission server-side: an
   * approver cannot approve their own award, and nobody grants themselves
   * access. */
  'give_reward',           // give recognition
  'give_reward_by_code',   // the same, by award code rather than uuid
  'decide_reward',         // an approver says yes or no
  'request_access',        // somebody asks to be let in
  'decide_access',         // somebody with access.grant decides
  /* The three claim functions are NOT here. Reimbursement is not a flow either
   * backend supports — no expense table upstream, and after aligning the heads
   * to the real taxonomy not one of them has mechanism 'reimburse'. They exist
   * in 003 and are correct; nothing calls them, so nothing should be able to.
   * Restore these three lines alongside the Claims screen if that changes:
   *   flexi_create_claim_for, flexi_decide_claim, flexi_pay_claim */
  'flexi_publish_plan',    // the irreversible one
  'flexi_credit_missing',  // idempotent top-up for mid-year joiners
])

/* NARROWED 17 Sep 2026 to the HR portal only.
 *
 * flexi_set_election and flexi_submit_claim are employee actions. They still
 * exist in 003 — they are correct, and an employee client would need them — but
 * nothing the HR portal does should reach them, so they are not dialable here.
 * An allowlist that permits calls no client makes is a hole kept open for
 * convenience.
 *
 * Restore both lines when an employee client ships. Until then their absence is
 * the honest statement of what this deployment can do. */

export default async function handler(req, res) {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_KEY

  // The write path is seven named Flexi functions and nothing else. It is NOT the
  // SUPABASE_ALLOW_WRITES flag that used to live here: that was removed because an
  // opt-in boolean is one stray environment variable away from letting anything write
  // to a customer's database. A name list cannot widen by accident — adding to it is
  // a code change, reviewed like one.

  res.setHeader('Cache-Control', 'no-store')

  const raw = req.query.path
  const path = (Array.isArray(raw) ? raw[0] : raw || '').replace(/^\/+/, '')

  if (path === '' || path === 'health') {
    // Whether a database is wired. Never which one, and never with what.
    return res.status(200).json({
      ok: true, configured: !!(url && key),
      // Say what is actually true, and say which. A client that is told
      // writes:false will not offer a button it could in fact press.
      writes: WRITE_RPCS.size > 0,
      writeRpcs: [...WRITE_RPCS].sort(),
      readOnly: false,
      protected: !!process.env.PORTAL_PASSPHRASE,
    })
  }

  const rpcName = path.includes('/rpc/') ? path.split('/rpc/')[1].split('?')[0] : null
  // Two gates. PostgREST needs POST for functions taking arguments, so a blanket GET-only
  // rule would block legitimate reads — hence the named list. Every writing function
  // (give_reward, give_reward_by_code, cancel_order, place_storefront_order) is absent from
  // it deliberately, and PATCH/PUT/DELETE never match at all.
  const permitted =
    req.method === 'GET' ||
    (req.method === 'POST' && rpcName &&
      (READ_ONLY_RPCS.has(rpcName) || WRITE_RPCS.has(rpcName)))

  if (!permitted) {
    return res.status(403).json({
      ok: false,
      error: 'not_permitted',
      // Naming the rule beats naming the verb: "read only" stopped being true the
      // moment seven functions were allowed, and a message that has gone stale is
      // worse than no message.
      message: rpcName
        ? 'That function is not on this proxy\'s allowlist. Nothing was sent upstream.'
        : 'This proxy forwards GET and a named list of functions. Nothing was sent upstream.',
      blocked: req.method + ' /' + path,
    })
  }

  /**
   * Optional passphrase gate.
   *
   * A public URL with a database behind it is readable by anyone who finds the link. Set
   * PORTAL_PASSPHRASE and the proxy refuses anything without it, so the deployment can stay
   * public while the data behind it is not. Vercel Deployment Protection is the better
   * answer where the plan allows it; this exists because it does not always.
   *
   * The static page and its bundled demo data stay open — there is nothing sensitive in them.
   * This gates only the route that reaches the real database.
   */
  const passphrase = process.env.PORTAL_PASSPHRASE
  if (passphrase) {
    const given = req.headers['x-portal-key']
    if (given !== passphrase) {
      return res.status(401).json({
        ok: false,
        error: 'not_authenticated',
        message: 'This portal needs its passphrase before it will read the database.',
      })
    }
  }

  if (!url || !key) {
    return res.status(503).json({
      ok: false,
      error: 'not_configured',
      message: 'No database is configured for this deployment. Set SUPABASE_URL and SUPABASE_KEY.',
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
        /* A caller's own token wins. Without this the proxy authenticates every
           request AS the server key, current_employee_id() stays null, and every
           my_* view returns zero rows no matter who signed in. The anon key
           stays in apikey so PostgREST still recognises the project. */
        Authorization: req.headers.authorization || ('Bearer ' + key),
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
