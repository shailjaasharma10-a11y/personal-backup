/* =====================================================================
   Browser data layer
   ---------------------------------------------------------------------
   On Vercel there is no server to talk to, and deliberately no database
   credentials — a service_role key in a public deployment would let
   anyone who found the URL read the whole customer database.

   So the data ships with the page: `data/bundle.json`, snapshotted from
   the real Supabase (GET only) plus the hrms tables, which PostgREST does
   not expose and which were seeded instead.

   This file intercepts fetch() for /db/* and answers from that bundle, so
   live-adapter.js needs no changes between local and deployed. Writes are
   kept in localStorage — private to each visitor's browser, sent nowhere,
   and reset with the button in the badge.

   Money is numeric RUPEES here, as the real backend stores it. The
   conversion to paise happens once, in live-adapter.js, at its boundary.
   ===================================================================== */
(function () {
  'use strict'

  var KEY = 'workperks.portal.v1'
  var BASE = null              // the shipped snapshot, never mutated
  var OVERLAY = null           // this visitor's changes

  function loadOverlay() {
    try {
      var raw = localStorage.getItem(KEY)
      return raw ? JSON.parse(raw) : {}
    } catch (e) { return {} }   // private window, or storage blocked
  }

  function saveOverlay() {
    try { localStorage.setItem(KEY, JSON.stringify(OVERLAY)) } catch (e) {}
  }

  /** A relation, with this visitor's changes applied over the shipped copy. */
  function table(name) {
    if (OVERLAY[name]) return OVERLAY[name]
    var base = BASE[name]
    return Array.isArray(base) ? base.slice() : base
  }

  function put(name, rows) { OVERLAY[name] = rows; saveOverlay() }

  window.PORTAL_DATA = {
    reset: function () {
      OVERLAY = {}
      try { localStorage.removeItem(KEY) } catch (e) {}
      location.reload()
    },
    changed: function () { return Object.keys(OVERLAY).length }
  }

  /* ---- the same aliases PostgREST would expose ---- */
  var ALIAS = {
    employee: 'hrms.employee', department: 'hrms.department', band: 'hrms.band',
    award_type: 'hrms.award_type', reward_budget: 'hrms.reward_budget',
    reward_rule: 'hrms.reward_rule', reward_grant: 'hrms.reward_grant',
    approval: 'hrms.approval', nomination: 'hrms.nomination',
    certificate: 'hrms.certificate', certificate_template: 'hrms.certificate_template',
    employee_access: 'hrms.employee_access', access_request: 'hrms.access_request'
  }
  var fileFor = function (rel) { return ALIAS[rel] || rel }

  /* ---- a small slice of PostgREST's query language ---- */
  function applyFilters(rows, params) {
    var out = rows
    params.forEach(function (raw, key) {
      if (['select', 'limit', 'offset', 'order', 'cursor'].indexOf(key) !== -1) return
      var bits = String(raw).split('.')
      var op = bits.shift(), value = bits.join('.')
      out = out.filter(function (r) {
        var v = r[key]
        switch (op) {
          case 'eq': return String(v) === value
          case 'neq': return String(v) !== value
          case 'is': return value === 'null' ? (v === null || v === undefined) : String(v) === value
          case 'in': return value.replace(/[()]/g, '').split(',').indexOf(String(v)) !== -1
          case 'ilike': return String(v == null ? '' : v).toLowerCase().indexOf(value.replace(/[%*]/g, '').toLowerCase()) !== -1
          case 'gte': return Number(v) >= Number(value)
          case 'lte': return Number(v) <= Number(value)
          default: return true
        }
      })
    })
    var order = params.get('order')
    if (order) {
      var parts = order.split('.'), col = parts[0], dir = parts[1]
      out = out.slice().sort(function (a, b) {
        var c = a[col] === b[col] ? 0 : (a[col] > b[col] ? 1 : -1)
        return dir === 'desc' ? -c : c
      })
    }
    var limit = params.get('limit')
    if (limit) out = out.slice(0, Number(limit))
    var select = params.get('select')
    if (select && select !== '*') {
      var cols = select.split(',').map(function (c) { return c.trim().split(':').pop() })
      out = out.map(function (r) {
        var o = {}; cols.forEach(function (c) { if (c in r) o[c] = r[c] }); return o
      })
    }
    return out
  }

  /* ---- session ---- */
  function current() {
    if (!OVERLAY._current) { OVERLAY._current = { employee_id: 'EMP-8821', client_id: 'CLI-ACME' }; saveOverlay() }
    return OVERLAY._current
  }

  var uid = function (p) { return p + Math.random().toString(36).slice(2, 8) }
  var fail = function (code, extra) {
    var o = { ok: false, error: code }
    for (var k in (extra || {})) o[k] = extra[k]
    return o
  }

  function accessFor(id) {
    return table('hrms.employee_access').filter(function (a) { return a.employee_id === id })[0] || null
  }

  function meContext() {
    var me = table('hrms.employee').filter(function (e) { return e.id === current().employee_id })[0] || null
    var acc = me ? accessFor(me.id) : null
    var active = !!acc && acc.status === 'active'
    return {
      roles: active ? [acc.role] : [],
      // Expanded here, from the role. The client never expands a role itself.
      permissions: active ? acc.permissions : [],
      client: { id: current().client_id, name: 'Acme Corp' },
      employee: me, customer: null,
      access: acc ? { status: acc.status, role: acc.role, requested_at: acc.requested_at }
                  : { status: 'none', role: null, requested_at: null },
      modules: { flexi: true, rewards: true, voucherify: false, approvals: true, hrms_sync: true, certificates: true, gyftr: false }
    }
  }

  /**
   * What a budget can still promise.
   *
   *   spent     money that has been approved and has left the budget
   *   reserved  money promised to requests still waiting for a signature
   *
   * Availability is amount - spent - reserved. Before this, `reserved` did not exist and the
   * check only subtracted `spent`, so a request awaiting approval committed nothing and the
   * same money could be promised without limit (defect D-7: 150 requests accepted against a
   * budget that could cover roughly 100).
   */
  function available(b) {
    if (!b || b.amount === null || b.amount === undefined) return null   // uncapped
    return Number((Number(b.amount) - Number(b.spent || 0) - Number(b.reserved || 0)).toFixed(2))
  }

  /**
   * Which budget pays for an award.
   *
   * The SERVER decides this — manager, then department, then client — and both the figure
   * shown on screen and the money actually taken must come from the same decision. They
   * did not: my_grantable() took the first matching budget while give_reward() sorted by
   * scope, so a giver could be shown one pot's balance and have another pot charged.
   */
  var SCOPE_ORDER = ['manager', 'department', 'client']
  function resolveBudget(budgets, valueAmount) {
    var candidates = budgets
      .filter(function (b) { return b.active !== false && b.amount !== null })
      .sort(function (x, y) { return SCOPE_ORDER.indexOf(x.scope) - SCOPE_ORDER.indexOf(y.scope) })
    var affordable = candidates.filter(function (b) { return available(b) >= Number(valueAmount || 0) })
    // When nothing can cover it, still report against the pot that would have paid, so the
    // shortfall the user sees belongs to the budget they were spending from.
    return affordable[0] || candidates[0] || null
  }

  function myGrantable() {
    var mine = accessFor(current().employee_id)
    if (!mine || mine.status !== 'active') return []   // nothing is offered that would be refused
    var types = table('hrms.award_type'), budgets = table('hrms.reward_budget')
    return table('hrms.reward_rule').map(function (r) {
      var t = types.filter(function (x) { return x.id === r.award_type_id })[0] || {}
      // Only a money award debits a money budget. Symbolic costs nothing; points are points.
      var b = t.value_kind === 'money' ? resolveBudget(budgets, t.value_amount) : null
      return {
        rule_id: r.id, award_type_id: r.award_type_id,
        award_code: t.code || null, award_label: t.label || null,
        value_kind: t.value_kind || 'symbolic', value_amount: t.value_amount == null ? null : t.value_amount,
        points: t.points == null ? null : t.points, icon: t.icon || null,
        recipient_scope: r.recipient_scope || 'client', recipient_max_band_id: r.recipient_max_band_id || null,
        requires_nomination: !!t.requires_nomination, requires_approval: !!r.requires_approval,
        budget_source: b ? b.scope : null, budget_id: b ? b.id : null,
        max_per_period: r.max_per_period == null ? null : r.max_per_period,
        // null means UNCAPPED, not zero.
        // What is genuinely still available: promised money is already gone.
        budget_remaining: b ? available(b) : null,
        budget_reserved: b ? Number(b.reserved || 0) : null,
        awards_remaining: b ? (b.award_count == null ? null : b.award_count - (b.awards_used || 0)) : null
      }
    })
  }

  function giveReward(a) {
    var types = table('hrms.award_type')
    var t = a.p_award_code
      ? types.filter(function (x) { return x.code === a.p_award_code })[0]
      : types.filter(function (x) { return x.id === a.p_award_type_id })[0]
    if (!t) return fail('award_type_not_found', { code: a.p_award_code || a.p_award_type_id })

    var employees = table('hrms.employee')
    var to = employees.filter(function (e) { return e.id === a.p_recipient_employee_id })[0]
    if (!to) return fail('recipient_not_found')
    if (to.id === current().employee_id) return fail('cannot_self_award')

    // Nobody who has left receives anything of value. Decided 31 Aug 2026.
    //
    // Symbolic awards are still allowed: a thank-you on somebody's last day costs nothing,
    // funds nothing, and is often the point. Points are treated as value, not sentiment —
    // they are a spendable balance, so they fall under the same rule as money.
    //
    // `recipient_has_left` is CLIENT-ORIGIN: public.error_catalogue has no code for this.
    // It needs adding there so the copy lives in one place. Flagged, not invented over.
    if (to.status === 'exited' && t.value_kind !== 'symbolic') {
      return fail('recipient_has_left', {
        name: to.name,
        value_kind: t.value_kind,
        message: to.name + ' has left, so nothing with money or points attached can be given to them. A thank-you still can.',
      })
    }
    if (!a.p_citation || !String(a.p_citation).trim()) return fail('validation_failed', { fields: {}, missing: ['citation'] })

    var grants = table('hrms.reward_grant')
    if (a.p_idempotency_key) {
      var prior = grants.filter(function (g) { return g.idempotency_key === a.p_idempotency_key })[0]
      // A replay returns the ORIGINAL grant, never a second one.
      if (prior) { var c = JSON.parse(JSON.stringify(prior)); c.ok = true; c.replayed = true; return c }
    }

    var budgets = table('hrms.reward_budget'), budget = null
    if (t.value_kind === 'money') {
      // The server resolves the pot: manager -> department -> client.
      // Reserved money counts as gone. A request that cannot be honoured is refused now,
      // rather than accepted and bounced later in front of an approver.
      var candidate = resolveBudget(budgets, t.value_amount)
      if (!candidate) return fail('no_budget', { budget_source: 'client' })
      if (available(candidate) < Number(t.value_amount || 0)) {
        return fail('budget_exhausted', {
          budget_id: candidate.id,
          remaining: available(candidate),
          reserved: Number(candidate.reserved || 0),
          required: t.value_amount,
        })
      }
      budget = candidate
    }

    var rule = table('hrms.reward_rule').filter(function (r) { return r.award_type_id === t.id })[0]
    var needsApproval = !!(rule && rule.requires_approval)

    var grant = {
      id: uid('GRT-'), award_type_id: t.id, recipient_employee_id: to.id,
      granted_by: current().employee_id, citation: a.p_citation,
      amount: t.value_kind === 'money' ? t.value_amount : null,
      points: t.value_kind === 'points' ? t.points : null,
      budget_id: budget ? budget.id : null,
      status: needsApproval ? 'pending_approval' : 'issued',
      idempotency_key: a.p_idempotency_key || null,
      created_at: new Date().toISOString()
    }
    put('hrms.reward_grant', grants.concat([grant]))

    if (budget) {
      // Issued outright -> the money leaves the budget now.
      // Waiting for approval -> the money is RESERVED, so nothing else can be promised it.
      var field = needsApproval ? 'reserved' : 'spent'
      var nb = budgets.map(function (b) {
        if (b.id !== budget.id) return b
        var next = Object.assign({}, b)
        next[field] = Number((Number(b[field] || 0) + Number(t.value_amount || 0)).toFixed(2))
        return next
      })
      put('hrms.reward_budget', nb)
    }

    if (needsApproval) {
      var approvals = table('hrms.approval')
      var ap = {
        id: uid('APR-'), subject_type: 'reward_grant', subject_id: grant.id,
        requested_by: current().employee_id, current_step: 1,
        steps: [{ step: 1, approver_role: 'hr_admin', status: 'pending', acted_by: null, note: null }],
        summary: t.label + ' to ' + to.name, ageDays: 0, created_at: grant.created_at
      }
      put('hrms.approval', approvals.concat([ap]))
      return { ok: true, grant_id: grant.id, status: 'pending_approval', approval_request_id: ap.id }
    }

    // Issued certificates are frozen: version, values and serial stored with the file.
    var certificate_id = null
    if (t.certificate_template_id) {
      var certs = table('hrms.certificate')
      var tpl = table('hrms.certificate_template').filter(function (x) { return x.id === t.certificate_template_id })[0]
      var me = employees.filter(function (e) { return e.id === current().employee_id })[0]
      var serial = 'ACME-' + String(certs.length + 1).padStart(5, '0')
      certificate_id = uid('CER-')
      put('hrms.certificate', certs.concat([{
        id: certificate_id, grant_id: grant.id, serial: serial,
        template_id: t.certificate_template_id, template_version: (tpl && tpl.version) || 1,
        rendered_values: {
          recipient_name: to.name, award_label: t.label, citation: a.p_citation,
          grantor_name: (me && me.name) || 'HR', issued_on: new Date().toISOString().slice(0, 10),
          client_logo: '', serial: serial
        },
        revoked_at: null, created_at: grant.created_at
      }]))
    }
    return { ok: true, grant_id: grant.id, status: 'issued', amount: grant.amount, points: grant.points, ledger_id: uid('LED-'), certificate_id: certificate_id }
  }

  /* ---- access ---- */
  function requestAccess(a) {
    var me = table('hrms.employee').filter(function (e) { return e.id === current().employee_id })[0]
    if (!me) return fail('no_employment')
    var access = table('hrms.employee_access')
    var mine = access.filter(function (x) { return x.employee_id === me.id })[0]
    if (mine && mine.status === 'active') return fail('already_exists', { conflict: 'access' })

    var requests = table('hrms.access_request')
    if (requests.filter(function (r) { return r.employee_id === me.id && r.status === 'pending' }).length) {
      return fail('already_exists', { conflict: 'request' })
    }
    var req = {
      id: uid('ACR-'), employee_id: me.id, employee_name: me.name,
      asked_for: a.p_role || 'manager', reason: a.p_reason || null,
      status: 'pending', requested_at: new Date().toISOString(),
      decided_by: null, decided_at: null
    }
    put('hrms.access_request', requests.concat([req]))
    put('hrms.employee_access', access.filter(function (x) { return x.employee_id !== me.id }).concat([{
      employee_id: me.id, role: null, status: 'requested', permissions: [],
      granted_by: null, granted_at: null, requested_at: req.requested_at, note: null
    }]))
    return { ok: true, request_id: req.id, status: 'pending' }
  }

  function decideAccess(a) {
    var mine = accessFor(current().employee_id)
    if (!mine || (mine.permissions || []).indexOf('access.grant') === -1) {
      return fail('permission_denied', { permission: 'access.grant' })
    }
    var requests = table('hrms.access_request')
    var req = requests.filter(function (r) { return r.id === a.p_request_id })[0]
    if (!req) return fail('not_found')
    if (req.status !== 'pending') return fail('stage_conflict', { current_stage: req.status })

    var allow = a.p_outcome === 'allow'
    var next = requests.map(function (r) {
      return r.id === req.id
        ? Object.assign({}, r, { status: allow ? 'allowed' : 'refused', decided_by: current().employee_id, decided_at: new Date().toISOString() })
        : r
    })
    put('hrms.access_request', next)

    var role = a.p_role || req.asked_for || 'manager'
    var roles = BASE['_roles'] || {}
    var access = table('hrms.employee_access')
    put('hrms.employee_access', access.filter(function (x) { return x.employee_id !== req.employee_id }).concat([{
      employee_id: req.employee_id, role: allow ? role : null,
      status: allow ? 'active' : 'refused', permissions: allow ? (roles[role] || []) : [],
      granted_by: allow ? current().employee_id : null,
      granted_at: allow ? new Date().toISOString() : null,
      requested_at: req.requested_at, note: null
    }]))
    return { ok: true, request_id: req.id, status: allow ? 'allowed' : 'refused', role: allow ? role : null }
  }

  /**
   * Approve or reject a reward that was waiting.
   *
   *   approved -> the reservation becomes spend
   *   rejected -> the reservation is released, and the money is available again
   *
   * Without this the reservation would never be settled and a rejected request would hold
   * budget forever — which would be a worse bug than the one being fixed.
   */
  function decideReward(a) {
    var approvals = table('hrms.approval')
    var ap = approvals.filter(function (x) { return x.id === a.p_approval_id })[0]
    if (!ap) return fail('not_found')
    if (ap.status && ap.status !== 'pending') return fail('stage_conflict', { current_stage: ap.status })

    var grants = table('hrms.reward_grant')
    var grant = grants.filter(function (g) { return g.id === ap.subject_id })[0]
    if (!grant) return fail('not_found')
    if (grant.status !== 'pending_approval') return fail('stage_conflict', { current_stage: grant.status })

    var approve = a.p_outcome === 'approve'
    var amount = Number(grant.amount || 0)

    if (grant.budget_id && amount) {
      var budgets = table('hrms.reward_budget')
      put('hrms.reward_budget', budgets.map(function (b) {
        if (b.id !== grant.budget_id) return b
        var next = Object.assign({}, b)
        // Release the reservation either way; only an approval turns it into spend.
        next.reserved = Number(Math.max(0, Number(b.reserved || 0) - amount).toFixed(2))
        if (approve) next.spent = Number((Number(b.spent || 0) + amount).toFixed(2))
        return next
      }))
    }

    put('hrms.reward_grant', grants.map(function (g) {
      return g.id === grant.id ? Object.assign({}, g, { status: approve ? 'issued' : 'rejected' }) : g
    }))
    put('hrms.approval', approvals.map(function (x) {
      return x.id === ap.id
        ? Object.assign({}, x, { status: approve ? 'approved' : 'rejected', acted_by: current().employee_id })
        : x
    }))

    return { ok: true, approval_id: ap.id, grant_id: grant.id, status: approve ? 'issued' : 'rejected' }
  }

  var RPC = {
    me_context: meContext,
    decide_reward: decideReward,
    my_grantable: myGrantable,
    current_employee_id: function () { return current().employee_id },
    api_contract: function () { return BASE['rpc.api_contract'] },
    give_reward: giveReward,
    give_reward_by_code: giveReward,
    request_access: requestAccess,
    decide_access: decideAccess,
    my_access_requests: function () {
      return table('hrms.access_request').filter(function (r) { return r.status === 'pending' })
    }
  }

  var VIEWS = {
    my_reward_grants: function () {
      return table('hrms.reward_grant').filter(function (g) {
        return g.granted_by === current().employee_id || g.recipient_employee_id === current().employee_id
      })
    },
    my_certificates: function () { return table('hrms.certificate') }
  }

  /* ---- live or bundled -----------------------------------------------
     If this deployment has a database configured, /db/* is forwarded to the
     serverless proxy, which holds the credentials server-side. If it does
     not, the bundle answers instead. The page is identical either way, and
     the badge says which is in use so nothing is presented as live when it
     is not. */
  var LIVE = false
  var realFetch = window.fetch.bind(window)

  var PASS_KEY = 'workperks.portal.pass'
  function passphrase() {
    try { return localStorage.getItem(PASS_KEY) || '' } catch (e) { return '' }
  }
  window.PORTAL_DATA.setPassphrase = function (v) {
    try { localStorage.setItem(PASS_KEY, v) } catch (e) {}
    location.reload()
  }

  var NEEDS_PASS = false
  window.PORTAL_DATA.needsPassphrase = function () { return NEEDS_PASS }

  function probeLive() {
    return realFetch('/api/db/health')
      .then(function (r) { return r.ok ? r.json() : null })
      .then(function (h) {
        if (!h || !h.configured) { LIVE = false; return false }
        if (!h.protected) { LIVE = true; return true }
        // Configured and gated: a passphrase is needed before the database will answer.
        return realFetch('/api/db/rest/v1/rpc/me_context', { headers: { 'x-portal-key': passphrase() } })
          .then(function (r) {
            if (r.status === 401) { NEEDS_PASS = true; LIVE = false; return false }
            LIVE = true; return true
          })
          .catch(function () { LIVE = false; return false })
      })
      .catch(function () { LIVE = false; return false })
  }

  window.PORTAL_DATA.isLive = function () { return LIVE }

  function reply(status, body) {
    return Promise.resolve(new Response(body === null ? '' : JSON.stringify(body), {
      status: status, headers: { 'Content-Type': 'application/json' }
    }))
  }

  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || ''
    if (url.indexOf('/db/') === -1) return realFetch(input, init)

    var u = new URL(url, location.origin)

    // A configured deployment goes to the real database through the serverless proxy.
    // Session switching stays local either way — it is a demo affordance, not a real login.
    if (LIVE && u.pathname.indexOf('/auth/as') === -1) {
      var fwd = Object.assign({}, init || {})
      fwd.headers = Object.assign({}, (init && init.headers) || {}, { 'x-portal-key': passphrase() })
      return realFetch('/api/db/rest/v1' + u.pathname.replace(/^\/db/, '').replace(/^\/rest\/v1/, '') + u.search, fwd)
    }
    var path = u.pathname.replace(/^\/db/, '').replace(/^\/rest\/v1/, '')
    var method = ((init && init.method) || 'GET').toUpperCase()
    var payload = init && init.body ? JSON.parse(init.body) : {}

    if (path === '/auth/as') {
      if (method === 'POST') {
        OVERLAY._current = Object.assign({}, current(), payload); saveOverlay()
        return reply(200, { ok: true, current: current() })
      }
      return reply(200, {
        current: current(),
        employees: table('hrms.employee').map(function (e) { return { id: e.id, name: e.name } })
      })
    }

    if (path.indexOf('/rpc/') === 0) {
      var fn = path.slice(5)
      if (!RPC[fn]) return reply(404, { code: 'PGRST202', message: 'function ' + fn + ' does not exist', hint: null, details: null })
      try { return reply(200, RPC[fn](payload)) }
      catch (e) { return reply(500, { code: 'P0001', message: String(e.message), hint: null, details: null }) }
    }

    var rel = path.replace(/^\//, '')
    var rows = VIEWS[rel] ? VIEWS[rel]() : table(fileFor(rel))
    if (!rows) return reply(404, { code: 'PGRST205', message: 'relation ' + rel + ' does not exist', hint: null, details: null })

    if (method === 'GET') return reply(200, applyFilters(rows, u.searchParams))
    if (VIEWS[rel]) return reply(405, { code: '42809', message: 'cannot write to a view', hint: null, details: null })

    // Constraints a real database would enforce.
    var hasFilter = false
    u.searchParams.forEach(function (_, k) {
      if (['select', 'limit', 'offset', 'order', 'cursor'].indexOf(k) === -1) hasFilter = true
    })

    if (method === 'POST') {
      var added = (Array.isArray(payload) ? payload : [payload]).map(function (r) {
        return Object.assign({ id: r.id || uid('ROW-') }, r, { created_at: r.created_at || new Date().toISOString() })
      })
      for (var i = 0; i < added.length; i++) {
        var row = added[i]
        if (rows.filter(function (x) { return x.id === row.id }).length) {
          return reply(409, { code: '23505', message: 'duplicate key value violates unique constraint "' + rel + '_pkey"', details: 'Key (id)=(' + row.id + ') already exists.', hint: null })
        }
        if (rel === 'employee' && row.hrms_employee_id &&
            rows.filter(function (x) { return x.hrms_employee_id === row.hrms_employee_id }).length) {
          return reply(409, { code: '23505', message: 'duplicate key value violates unique constraint "employee_hrms_employee_id_key"', details: 'Key (hrms_employee_id)=(' + row.hrms_employee_id + ') already exists.', hint: null })
        }
      }
      put(fileFor(rel), rows.concat(added))
      return reply(201, added)
    }

    // An unfiltered PATCH or DELETE would rewrite the whole table. PostgREST refuses it;
    // so does this. That exact mistake emptied a table once during testing.
    if (!hasFilter) {
      return reply(400, {
        code: 'PGRST103', message: method + ' requires a filter',
        details: 'An unfiltered ' + method + ' would affect every row in ' + rel + '. Add a filter such as ?id=eq.<value>.',
        hint: null
      })
    }

    var target = applyFilters(rows, u.searchParams)
    var ids = target.map(function (r) { return r.id })
    if (method === 'PATCH') {
      var patched = rows.map(function (r) { return ids.indexOf(r.id) !== -1 ? Object.assign({}, r, payload) : r })
      put(fileFor(rel), patched)
      return reply(200, patched.filter(function (r) { return ids.indexOf(r.id) !== -1 }))
    }
    if (method === 'DELETE') {
      put(fileFor(rel), rows.filter(function (r) { return ids.indexOf(r.id) === -1 }))
      return reply(204, null)
    }
    return reply(405, { message: 'method not allowed' })
  }

  /* ---- boot: load the bundle before anything asks for it ---- */
  window.PORTAL_DATA.ready = Promise.all([
    realFetch('data/bundle.json').then(function (r) { return r.json() }),
    probeLive()
  ]).then(function (out) {
      BASE = out[0]
      OVERLAY = loadOverlay()
      console.log('[data] ' + (LIVE
        ? 'live database via /api/db — credentials held server-side'
        : 'bundled snapshot · ' + Object.keys(BASE).length + ' relations · changes kept in this browser only'))
      return BASE
    })
})()
