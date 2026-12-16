/* ============================================================================
   A tiny in-page data layer, for the standalone build.

   Recognition-Flexi.html is one self-contained file: no server, no
   data-layer.js, nothing to fetch from. But flexi-data.js, ask.js and
   policy-intake.js all talk to /db/rest/v1/… because that is how the served
   build works, and having two versions of those files would guarantee they
   drift apart.

   So this answers those requests in the page instead. It intercepts only
   /db/rest/v1/*, serves the six Flexi relations from memory and maps the rest
   onto the page's own DB arrays. Everything above it is unchanged.

   Loaded only when nothing else is answering /db/*; the served build keeps its
   real data layer.
   ========================================================================== */
(function () {
  'use strict'
  if (typeof DB === 'undefined') return
  if (window.PORTAL_DATA) return          // the real data layer is present — leave it alone

  var FY = (function () {
    var n = new Date(), y = n.getMonth() >= 3 ? n.getFullYear() : n.getFullYear() - 1
    return y + '-' + String(y + 1).slice(2)
  })()
  var PLAN = 'FXP-' + FY

  /* Rupees, like every relation in the served build. The page formats paise, so
     the conversion happens once at the adapter boundary in flexi-data.js. */
  var GRID = {
    'BND-A1': [26400, 9600, 6000, 4000, 6000, 8000],
    'BND-A2': [26400, 12000, 9000, 5000, 6000, 10000],
    'BND-M1': [26400, 18000, 12000, 6000, 9000, 12000],
    'BND-M2': [26400, 24000, 15000, 8000, 12000, 15000],
    'BND-M3': [26400, 30000, 18000, 10000, 15000, 20000],
    'BND-D1': [26400, 42000, 24000, 12000, 18000, 30000]
  }
  var HEAD_IDS = ['HED-MEALS', 'HED-FUEL', 'HED-TELECOM', 'HED-BOOKS', 'HED-GYM', 'HED-LEARN']
  var iso = function (d) { return new Date(Date.now() - d * 864e5).toISOString() }

  var T = {}
  /* allows_election: FLEXI-DECISIONS.md §3. Default false — the band grid alone is a
     complete plan, and election is the opt-in complication. Seeded explicitly so the
     column is visible in the fixture rather than inferred from its absence. */
  T.flexi_plan = [{ id: PLAN, client_id: (DB.ctx && DB.ctx.client && DB.ctx.client.id) || 'CLI',
    fy: FY, name: 'FY ' + FY, status: 'published', published_ts: iso(160),
    allows_election: false }]
  T.flexi_head = [
    { id: 'HED-MEALS', plan_id: PLAN, benefit_id: 'BEN-MEALS', label: 'Meals', mechanism: 'purchase', regimes: ['old'] },
    { id: 'HED-FUEL', plan_id: PLAN, benefit_id: 'BEN-FUEL', label: 'Fuel and travel', mechanism: 'voucher', regimes: ['old'] },
    { id: 'HED-TELECOM', plan_id: PLAN, benefit_id: 'BEN-TEL', label: 'Telecom', mechanism: 'reimburse', regimes: ['old', 'new'] },
    { id: 'HED-BOOKS', plan_id: PLAN, benefit_id: 'BEN-BOOK', label: 'Books and periodicals', mechanism: 'reimburse', regimes: ['old'] },
    { id: 'HED-GYM', plan_id: PLAN, benefit_id: 'BEN-GYM', label: 'Gym and wellness', mechanism: 'purchase', regimes: ['old'] },
    { id: 'HED-LEARN', plan_id: PLAN, benefit_id: 'BEN-LRN', label: 'Learning', mechanism: 'reimburse', regimes: ['old', 'new'] }
  ]
  T.flexi_allocation = []
  Object.keys(GRID).forEach(function (b) {
    HEAD_IDS.forEach(function (h, i) {
      T.flexi_allocation.push({ plan_id: PLAN, band_id: b, head_id: h, amount: GRID[b][i] })
    })
  })

  function elect(id, pairs, out) {
    return { plan_id: PLAN, employee_id: id, opted_out: !!out,
      elections: (pairs || []).map(function (p) { return { head_id: p[0], amount: p[1] } }) }
  }
  /* A spread that shows all four states. Anyone not named has no enrolment row,
     which is "not chosen yet" — the default split, in full. */
  var people = (DB.employees || []).filter(function (e) { return e.status !== 'exited' && e.band_id && GRID[e.band_id] })
  var ids = people.map(function (e) { return e.id })
  var pick = function (n) { return ids[n % ids.length] }
  T.flexi_enrolment = []
  if (ids.length >= 6) {
    var full = function (b) { return HEAD_IDS.map(function (h, i) { return [h, GRID[b][i]] }) }
    var e0 = people[0], e1 = people[1], e2 = people[2], e3 = people[3], e4 = people[4], e5 = people[5]
    T.flexi_enrolment.push(elect(e0.id, full(e0.band_id)))                    // all selected
    T.flexi_enrolment.push(elect(e1.id, full(e1.band_id).slice(0, 4)))        // partly
    T.flexi_enrolment.push(elect(e2.id, [], true))                            // opted out
    T.flexi_enrolment.push(elect(e3.id, full(e3.band_id)))
    T.flexi_enrolment.push(elect(e4.id, full(e4.band_id).slice(0, 3)))
    T.flexi_enrolment.push(elect(e5.id, [], true))
  }

  T.flexi_ledger = []
  var seq = 0
  function post(r) {
    seq++
    T.flexi_ledger.push({ id: 'FLD-' + String(seq).padStart(4, '0'), employee_id: r.employee_id,
      type: r.type, amount: r.amount, head_id: r.head_id || null, ref_type: r.ref_type,
      ref_id: r.ref_id || null, ts: r.ts || new Date().toISOString() })
  }
  people.forEach(function (e) {
    var total = GRID[e.band_id].reduce(function (a, b) { return a + b }, 0)
    post({ employee_id: e.id, type: 'credit', amount: total, ref_type: 'credit', ref_id: PLAN, ts: iso(160) })
  })
  // Spend so far, deliberately behind the calendar — under-spending is the
  // normal state of these schemes and the thing HR has to see early.
  var routes = ['purchase', 'voucher', 'reimburse']
  people.slice(0, Math.max(1, Math.floor(people.length * 0.7))).forEach(function (e, i) {
    var n = (i % 3) + 1
    for (var k = 0; k < n; k++) {
      post({ employee_id: e.id, type: 'debit', amount: [11200, 9400, 6000, 8000, 3200][(i + k) % 5],
        head_id: HEAD_IDS[(i + k) % HEAD_IDS.length], ref_type: routes[(i + k) % 3],
        ref_id: 'REF-' + i + k, ts: iso(5 + i * 3 + k * 7) })
    }
  })

  T.flexi_claim = ids.length >= 3 ? [
    { id: 'FXC-2100', employee_id: pick(1), head_id: 'HED-TELECOM', amount: 4500, status: 'waiting', proof_url: 'proof/1.pdf', ts: iso(4) },
    { id: 'FXC-2101', employee_id: pick(3), head_id: 'HED-LEARN', amount: 11000, status: 'waiting', proof_url: 'proof/2.pdf', ts: iso(2) },
    { id: 'FXC-2102', employee_id: pick(2), head_id: 'HED-BOOKS', amount: 2400, status: 'waiting', proof_url: 'proof/3.pdf', ts: iso(6) },
    { id: 'FXC-2103', employee_id: pick(0), head_id: 'HED-TELECOM', amount: 6000, status: 'approved', proof_url: 'proof/4.pdf', ts: iso(45) },
    { id: 'FXC-2104', employee_id: pick(4), head_id: 'HED-BOOKS', amount: 1800, status: 'rejected', proof_url: 'proof/5.pdf', ts: iso(20) }
  ] : []

  /* Relations that live on the page already — served, not copied, so a write
     here shows up on the screens that read DB directly. */
  var PAGE_TABLES = {
    employee: function () { return DB.employees || [] },
    band: function () { return DB.bands || [] },
    department: function () { return DB.departments || [] },
    award_type: function () { return DB.awardTypes || [] },
    reward_budget: function () { return DB.budgets || [] },
    reward_grant: function () { return DB.grants || [] }
  }

  function filterRows(rows, params) {
    var out = rows
    params.forEach(function (v, k) {
      if (['select', 'limit', 'order', 'offset'].indexOf(k) !== -1) return
      var m = /^(eq|neq|gt|lt|gte|lte)\.(.*)$/.exec(v)
      if (!m) return
      var op = m[1], want = m[2]
      out = out.filter(function (r) {
        var a = r[k]
        if (op === 'eq') return String(a) === want
        if (op === 'neq') return String(a) !== want
        var x = Number(a), y = Number(want)
        return op === 'gt' ? x > y : op === 'lt' ? x < y : op === 'gte' ? x >= y : x <= y
      })
    })
    return out
  }

  function json(status, body) {
    return new Response(JSON.stringify(body), { status: status, headers: { 'Content-Type': 'application/json' } })
  }

  var realFetch = window.fetch ? window.fetch.bind(window) : null

  window.fetch = function (input, init) {
    var url = String((input && input.url) || input || '')
    if (url.indexOf('/db/rest/v1') === -1) {
      return realFetch ? realFetch(input, init) : Promise.reject(new Error('offline'))
    }
    var u = new URL(url, location.href)
    var path = u.pathname.split('/db/rest/v1')[1] || ''
    var method = ((init && init.method) || 'GET').toUpperCase()
    var body = null
    try { body = init && init.body ? JSON.parse(init.body) : null } catch (e) {}

    // RPCs the standalone build needs
    if (path.indexOf('/rpc/') === 0) {
      var fn = path.slice(5)
      if (fn === 'flexi_credit_missing') return Promise.resolve(json(200, { ok: true, credited: 0 }))
      if (fn === 'flexi_decide_claim') {
        var c = T.flexi_claim.filter(function (x) { return x.id === body.p_claim_id })[0]
        if (!c) return Promise.resolve(json(200, { ok: false, error: 'not_found' }))
        if (c.status !== 'waiting') return Promise.resolve(json(200, { ok: false, error: 'stage_conflict', current_stage: c.status }))
        var approve = body.p_outcome === 'approve'
        if (approve) post({ employee_id: c.employee_id, type: 'debit', amount: c.amount, head_id: c.head_id, ref_type: 'reimburse', ref_id: c.id })
        c.status = approve ? 'approved' : 'rejected'
        return Promise.resolve(json(200, { ok: true, claim_id: c.id, status: c.status, settles: approve ? 'payroll' : null }))
      }
      if (fn === 'flexi_publish_plan') return Promise.resolve(json(200, { ok: false, error: 'validation_failed', problems: [{ code: 'already', text: 'This plan is already published. Publishing happens once.' }] }))
      if (fn === 'me_context') return Promise.resolve(json(200, DB.ctx || {}))
      return Promise.resolve(json(200, { ok: false, error: 'not_implemented' }))
    }

    var rel = path.replace(/^\//, '').split('?')[0]
    var rows = T[rel] ? T[rel] : (PAGE_TABLES[rel] ? PAGE_TABLES[rel]() : null)
    if (!rows) return Promise.resolve(json(404, { code: 'PGRST205', message: 'no such relation ' + rel }))

    if (method === 'GET') return Promise.resolve(json(200, filterRows(rows, u.searchParams)))

    // The ledger is append-only here too, for the same reason.
    if (rel === 'flexi_ledger' && method !== 'POST') {
      return Promise.resolve(json(403, { code: '42501', details: rel + ' is append-only: post a correcting entry instead of changing one.' }))
    }
    if (method === 'POST') {
      var added = (Array.isArray(body) ? body : [body]).filter(Boolean)
      added.forEach(function (r) { rows.push(r) })
      return Promise.resolve(json(201, added))
    }
    if (method === 'PATCH') {
      filterRows(rows, u.searchParams).forEach(function (r) { Object.assign(r, body) })
      return Promise.resolve(json(200, filterRows(rows, u.searchParams)))
    }
    return Promise.resolve(json(405, { code: '42809' }))
  }

  console.log('[flexi] standalone store · ' + people.length + ' people · ' + T.flexi_ledger.length + ' ledger rows')
})()
