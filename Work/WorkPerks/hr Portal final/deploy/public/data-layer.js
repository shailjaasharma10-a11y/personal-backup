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
  /* The overlay is this visitor's changes, kept in their browser. It outlives
     the code, so when the shape or the units of a seeded relation change, the
     rows they are holding stop matching what everything else expects — and the
     portal renders confidently wrong numbers rather than failing.
     
     That happened: the flexi relations were seeded in paise, then corrected to
     rupees like every other relation, and any browser that had the page open in
     between kept the paise rows. Entitlement read ₹60L instead of ₹10.65L.
     
     Bumping this discards the overlay. It is demo data by definition — the badge
     says "changes kept in this browser only" — so dropping it on a shape change
     is the honest thing, and far better than showing numbers that are a hundred
     times wrong. */
  var SCHEMA = 4
  var SCHEMA_KEY = KEY + '.schema'
  var BASE = null              // the shipped snapshot, never mutated
  var OVERLAY = null           // this visitor's changes

  function loadOverlay() {
    try {
      if (String(localStorage.getItem(SCHEMA_KEY) || '') !== String(SCHEMA)) {
        localStorage.removeItem(KEY)
        localStorage.setItem(SCHEMA_KEY, String(SCHEMA))
        console.log('[data] stored changes were written against an older shape — cleared')
        return {}
      }
      var raw = localStorage.getItem(KEY)
      return raw ? JSON.parse(raw) : {}
    } catch (e) { return {} }   // private window, or storage blocked
  }

  function saveOverlay() {
    try {
      localStorage.setItem(SCHEMA_KEY, String(SCHEMA))
      localStorage.setItem(KEY, JSON.stringify(OVERLAY))
    } catch (e) {}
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
      // Setup progress lives beside the data; a reset that kept it would show
      // steps as done over an empty store, and "setup complete" over nothing.
      try { localStorage.removeItem('workperks.setup.v1') } catch (e) {}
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
    employee_access: 'hrms.employee_access', access_request: 'hrms.access_request',
    flexi_plan: 'hrms.flexi_plan', flexi_head: 'hrms.flexi_head',
    flexi_allocation: 'hrms.flexi_allocation', flexi_enrolment: 'hrms.flexi_enrolment',
    flexi_claim: 'hrms.flexi_claim', flexi_ledger: 'hrms.flexi_ledger',
    // Written by apply_policy and read back by the policy screen. Without this
    // entry the rows land in the overlay and every read of them 404s.
    policy_rule: 'hrms.policy_rule'
  }

  /* The flexi ledger is APPEND-ONLY. A real deployment enforces that with a
     trigger and a revoked UPDATE grant; here the data layer refuses the verbs,
     so the rule holds for anything that talks to it rather than only for code
     that remembers to be careful. */
  var APPEND_ONLY = { 'hrms.flexi_ledger': 1 }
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
    if (!OVERLAY._current) { OVERLAY._current = { employee_id: 'EMP-8821', client_id: 'CLI-BFHL' }; saveOverlay() }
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
      client: { id: current().client_id, name: 'Bajaj Finserv Health' },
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

  /* A policy award is paid from the budget the policy gave the RECIPIENT's
     department — section 3 of the document. The generic walk above picks a
     pot by value alone, which charged policy awards to whatever demo budget
     came first and left the policy's own budgets untouched. */
  function policyBudgetFor(budgets, deptId) {
    return budgets.filter(function (b) {
      return b.source === 'policy' && b.scope === 'department' && b.scope_id === deptId && b.active !== false
    })[0] || null
  }

  function myGrantable() {
    var mine = accessFor(current().employee_id)
    if (!mine || mine.status !== 'active') return []   // nothing is offered that would be refused
    var types = table('hrms.award_type'), budgets = table('hrms.reward_budget')
    return table('hrms.reward_rule').map(function (r) {
      var t = types.filter(function (x) { return x.id === r.award_type_id })[0] || {}
      // Only a money award debits a money budget. Symbolic costs nothing; points are points.
      // Which department pays a policy award depends on who receives it, so
      // there is no single pot to quote until a recipient is chosen.
      var fromPolicy = t.source === 'policy'
      var b = t.value_kind === 'money' && !fromPolicy ? resolveBudget(budgets, t.value_amount) : null
      return {
        rule_id: r.id, award_type_id: r.award_type_id,
        /* Who may give it, and who signs. This answers "what may I give", so
           these two were left out as none of the caller's business — but the
           Kinds of award and Who can give what screens render this same list
           as the rule itself, and without them both printed "Signed off by
           undefined". A rule that cannot say who signs it is not a rule. */
        grantor_role: r.grantor_role || null,
        grantor_min_band_id: r.grantor_min_band_id || null,
        approver_role: r.approver_role || null,
        award_code: t.code || null, award_label: t.label || null,
        value_kind: t.value_kind || 'symbolic', value_amount: t.value_amount == null ? null : t.value_amount,
        points: t.points == null ? null : t.points, icon: t.icon || null, source: t.source || null,
        recipient_scope: r.recipient_scope || 'client', recipient_max_band_id: r.recipient_max_band_id || null,
        requires_nomination: !!t.requires_nomination, requires_approval: !!r.requires_approval,
        budget_source: b ? b.scope : (fromPolicy ? 'department' : null), budget_id: b ? b.id : null,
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
    // The policy's own rule, recorded by apply_policy: nobody serving notice either.
    var barsNotice = (table('hrms.policy_rule') || []).some(function (r) { return r.kind === 'no_leaver_award' })
    if (barsNotice && to.status === 'notice' && t.value_kind !== 'symbolic') {
      return fail('recipient_has_left', { name: to.name, value_kind: t.value_kind,
        message: to.name + ' is serving notice. The recognition policy bars awarding anyone serving notice.' })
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
      var candidate = t.source === 'policy'
        ? policyBudgetFor(budgets, to.department_id)
        : resolveBudget(budgets, t.value_amount)
      if (!candidate) return fail('no_budget', { budget_source: t.source === 'policy' ? 'department' : 'client',
        message: t.source === 'policy' ? 'The recognition policy sets no budget for ' + to.name + '\'s department.' : undefined })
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
        summary: t.label + ' to ' + to.name, ageDays: 0, created_at: grant.created_at, status: 'pending'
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
      var serial = 'BFHL-' + String(certs.length + 1).padStart(5, '0')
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

  /* ================= Flexi Pay =========================================
     An allowance the employee splits across benefit heads. Two figures that
     fail independently — ALLOCATED (placed on a head) and SPENT (actually
     used) — and one that carries a deadline: whatever is left unplaced turns
     into taxable salary at the end of the financial year.
     ===================================================================== */

  var FLEXI_FY = (function () {
    var n = new Date(), y = n.getMonth() >= 3 ? n.getFullYear() : n.getFullYear() - 1
    return y + '-' + String(y + 1).slice(2)
  })()

  function flexiPlan() { return (table('hrms.flexi_plan') || [])[0] || null }

  /** What a grade is entitled to for the year: the sum of its allocation rows. */
  function flexiEntitlement(bandId) {
    if (!bandId) return 0
    return (table('hrms.flexi_allocation') || []).reduce(function (n, a) {
      return a.band_id === bandId ? n + Number(a.amount || 0) : n
    }, 0)
  }

  function flexiEligible() {
    var graded = {}
    ;(table('hrms.flexi_allocation') || []).forEach(function (a) { graded[a.band_id] = true })
    return (table('hrms.employee') || []).filter(function (e) {
      return e.status !== 'exited' && e.band_id && graded[e.band_id]
    })
  }

  /** Append. Never update. Ids are sequential so the file reads in order. */
  function flexiPost(rows, entry) {
    return rows.concat([{
      id: 'FLD-' + (rows.length + 1 + '').padStart(4, '0'),
      employee_id: entry.employee_id, type: entry.type, amount: entry.amount,
      head_id: entry.head_id || null, ref_type: entry.ref_type, ref_id: entry.ref_id || null,
      ts: entry.ts || new Date().toISOString()
    }])
  }

  function flexiBalance(employeeId) {
    return (table('hrms.flexi_ledger') || []).reduce(function (n, r) {
      if (r.employee_id !== employeeId) return n
      return r.type === 'credit' ? n + Number(r.amount) : n - Number(r.amount)
    }, 0)
  }

  /* Credit anyone eligible who has no credit row against this plan. Idempotent:
     people arrive after a plan is published — a mid-year joiner, or a list that
     loads late — and an allowance nobody credited cannot be spent. */
  function flexiCreditMissing() {
    var plan = flexiPlan()
    if (!plan || plan.status !== 'published') return { ok: true, credited: 0 }
    var ledger = table('hrms.flexi_ledger') || []
    var done = {}
    ledger.forEach(function (r) { if (r.type === 'credit' && r.ref_id === plan.id) done[r.employee_id] = true })
    var added = 0, next = ledger
    flexiEligible().forEach(function (e) {
      if (done[e.id]) return
      var amount = flexiEntitlement(e.band_id)
      if (amount <= 0) return
      next = flexiPost(next, { employee_id: e.id, type: 'credit', amount: amount, ref_type: 'credit', ref_id: plan.id })
      added++
    })
    if (added) put('hrms.flexi_ledger', next)
    return { ok: true, credited: added }
  }

  /* Publishing is once and irreversible, so the preflight refuses rather than
     letting a half-made plan out. */
  function flexiPreflight() {
    var plan = flexiPlan(), problems = []
    if (!plan) return [{ code: 'no_plan', text: 'There is no plan to publish.' }]
    if (plan.status === 'published') problems.push({ code: 'already', text: 'This plan is already published. Publishing happens once.' })
    if (!(table('hrms.flexi_head') || []).length) problems.push({ code: 'no_heads', text: 'No heads have been added, so there is nothing to allocate to.' })
    var bands = {}
    flexiEligible().forEach(function (e) { bands[e.band_id] = true })
    Object.keys(bands).forEach(function (b) {
      if (flexiEntitlement(b) <= 0) {
        var band = (table('hrms.band') || []).filter(function (x) { return x.id === b })[0]
        problems.push({ code: 'empty_band', text: 'No amounts are set for ' + ((band && band.label) || b) + ', so nobody at that grade would get anything.' })
      }
    })
    var stranded = (table('hrms.employee') || []).filter(function (e) {
      return e.status !== 'exited' && (!e.band_id || flexiEntitlement(e.band_id) <= 0)
    })
    if (stranded.length) problems.push({ code: 'ungraded', text: stranded.length + ' ' + (stranded.length === 1 ? 'person has' : 'people have') +
      ' no grade set (' + stranded.map(function (e) { return e.name }).join(', ') + '), so they would get nothing at all.' })
    return problems
  }

  function flexiPublishPlan() {
    var problems = flexiPreflight()
    if (problems.length) return fail('validation_failed', { problems: problems })
    var plan = flexiPlan()
    put('hrms.flexi_plan', (table('hrms.flexi_plan') || []).map(function (p) {
      return p.id === plan.id ? Object.assign({}, p, { status: 'published', published_ts: new Date().toISOString() }) : p
    }))
    var r = flexiCreditMissing()
    return { ok: true, status: 'published', credited: r.credited }
  }

  /* A claim is the reimburse route: the employee already paid. Approving writes
     the debit; turning it down writes nothing, because nothing moved. */
  function flexiDecideClaim(a) {
    var claims = table('hrms.flexi_claim') || []
    var c = claims.filter(function (x) { return x.id === a.p_claim_id })[0]
    if (!c) return fail('not_found')
    if (c.status !== 'waiting') return fail('stage_conflict', { current_stage: c.status })

    var approve = a.p_outcome === 'approve'
    if (approve) {
      var bal = flexiBalance(c.employee_id)
      if (bal < Number(c.amount)) return fail('insufficient_balance', { remaining: bal, required: Number(c.amount) })
      put('hrms.flexi_ledger', flexiPost(table('hrms.flexi_ledger') || [], {
        employee_id: c.employee_id, type: 'debit', amount: Number(c.amount),
        head_id: c.head_id, ref_type: 'reimburse', ref_id: c.id
      }))
    }
    put('hrms.flexi_claim', claims.map(function (x) {
      return x.id === c.id ? Object.assign({}, x, { status: approve ? 'approved' : 'rejected', decided_ts: new Date().toISOString(), decided_by: current().employee_id }) : x
    }))
    return { ok: true, claim_id: c.id, status: approve ? 'approved' : 'rejected', settles: approve ? 'payroll' : null }
  }

  /* The shipped snapshot predates Flexi Pay, so the six relations are seeded
     into BASE on load. They then behave exactly like the relations that came
     from the database: read through table(), changed through put(), and kept in
     this visitor's overlay. When a real backend carries them this whole block
     goes away and nothing above it changes. */
  function seedFlexi() {
    if (BASE['hrms.flexi_plan']) return
    /* RUPEES, like every other relation here — reward_grant.amount is 2500 for a
       ₹2,500 award, not 250000. The page formats in paise, so the conversion
       happens once at the adapter boundary, exactly where the recognition money
       is converted. Storing paise here would have made flexi the only relation
       with different units. */
    var R = function (rupees) { return rupees }
    var planId = 'FXP-' + FLEXI_FY

    /* allows_election: FLEXI-DECISIONS.md §3. Default false — the band grid alone
       is a complete plan and election is the opt-in complication. Seeded here
       explicitly so the column is visible in the relation rather than inferred
       from its absence. This seeder, not flexi-store-standalone.js, is what the
       deployed build reads. */
    BASE['hrms.flexi_plan'] = [{ id: planId, client_id: 'CLI', fy: FLEXI_FY, name: 'FY ' + FLEXI_FY,
      status: 'published', allows_election: false,
      published_ts: new Date(Number(FLEXI_FY.slice(0, 4)), 3, 1).toISOString() }]

    /* THE SEVEN BENEFITS THE DATABASE ACTUALLY HAS.
       These were six invented BEN-* codes — BEN-MEALS, BEN-FUEL, BEN-TEL and the
       rest — and NOT ONE of them exists in the live taxonomy. The API reference
       is explicit that a pocket's benefit_id "must be a benefit tagged
       funded_by = 'flexi'", so nothing would ever have joined: heads bound to
       benefits that are not there, and no product spendable from any pocket.

       The seven below are the real rows, read from the database on 18 Sep 2026.
       Adopting them lost two heads and gained three:
         Meals    -> gone. No food category exists.
         Learning -> gone. CAT-LEA is a parent with only books beneath it.
         gained   -> Coworking, Work cafes, Studios.

       EVERY MECHANISM IS 'purchase', and that is not laziness. Every catalogue
       row under these seven has action buy, book or subscribe — all in-app
       purchases. There is no reimbursement category and no voucher category in
       the database, so there is no honest way to mark a head as either. */
    BASE['hrms.flexi_head'] = [
      { id: 'HED-MOB', plan_id: planId, benefit_id: 'SUB-MOB', label: 'Mobile handset', mechanism: 'purchase', regimes: ['old', 'new'] },
      { id: 'HED-GYM', plan_id: planId, benefit_id: 'SUB-GYM', label: 'Gym & fitness memberships', mechanism: 'purchase', regimes: ['old', 'new'] },
      { id: 'HED-COW', plan_id: planId, benefit_id: 'SUB-COW', label: 'Coworking & flexible desks', mechanism: 'purchase', regimes: ['old', 'new'] },
      { id: 'HED-CAF', plan_id: planId, benefit_id: 'SUB-CAF', label: 'Work cafes & day passes', mechanism: 'purchase', regimes: ['old', 'new'] },
      { id: 'HED-STU', plan_id: planId, benefit_id: 'SUB-STU', label: 'Studios & group classes', mechanism: 'purchase', regimes: ['old', 'new'] },
      { id: 'HED-PER', plan_id: planId, benefit_id: 'SUB-PER', label: 'Personal & family travel', mechanism: 'purchase', regimes: ['old', 'new'] },
      { id: 'HED-BOO', plan_id: planId, benefit_id: 'SUB-BOO', label: 'Books & periodicals', mechanism: 'purchase', regimes: ['old', 'new'] }
    ]

    /* Seven columns now, in HEAD_ORDER below. Each band's TOTAL is unchanged
       from the six-head grid — 60,000 / 68,400 / 83,400 / 100,400 / 119,400 /
       152,400 — so nobody's entitlement moved when the heads were re-cut. Only
       the split across them did. */
    var GRID = {
      'BND-A1': [18000, 12000,  6000,  4000,  6000,  8000,  6000],
      'BND-A2': [20000, 14000,  7000,  4400,  7000, 10000,  6000],
      'BND-M1': [24000, 16000,  9000,  5400,  9000, 12000,  8000],
      'BND-M2': [28000, 20000, 11000,  6400, 11000, 16000,  8000],
      'BND-M3': [32000, 24000, 13000,  8400, 13000, 20000,  9000],
      'BND-D1': [40000, 30000, 17000, 10400, 17000, 28000, 10000]
    }
    var HEAD_ORDER = ['HED-MOB', 'HED-GYM', 'HED-COW', 'HED-CAF', 'HED-STU', 'HED-PER', 'HED-BOO']
    var allocations = []
    Object.keys(GRID).forEach(function (band) {
      HEAD_ORDER.forEach(function (head, i) {
        allocations.push({ plan_id: planId, band_id: band, head_id: head, amount: R(GRID[band][i]) })
      })
    })
    BASE['hrms.flexi_allocation'] = allocations

    /* A spread that shows all four states. Anybody not named here has no
       enrolment row, which is "not chosen yet" — the default split, in full. */
    function elect(id, pairs, optedOut) {
      return { plan_id: planId, employee_id: id, opted_out: !!optedOut,
        elections: (pairs || []).map(function (p) { return { head_id: p[0], amount: R(p[1]) } }) }
    }
    BASE['hrms.flexi_enrolment'] = [
      elect('EMP-8821', [['HED-CAF', 26400], ['HED-PER', 30000], ['HED-MOB', 18000], ['HED-BOO', 10000], ['HED-GYM', 15000], ['HED-STU', 20000]]),
      elect('EMP-5150', [['HED-CAF', 26400], ['HED-PER', 24000], ['HED-MOB', 15000], ['HED-BOO', 8000], ['HED-GYM', 12000], ['HED-STU', 15000]]),
      elect('EMP-9002', [['HED-CAF', 26400], ['HED-PER', 24000], ['HED-MOB', 15000], ['HED-BOO', 8000], ['HED-GYM', 12000], ['HED-STU', 15000]]),
      elect('EMP-4410', [['HED-CAF', 26400], ['HED-PER', 30000], ['HED-MOB', 18000], ['HED-BOO', 10000]]),
      elect('EMP-7010', [['HED-CAF', 26400], ['HED-PER', 12000], ['HED-MOB', 9000]]),
      elect('EMP-5199', [], true),
      elect('EMP-9001', [], true)
    ]

    BASE['hrms.flexi_claim'] = [
      { id: 'FXC-2100', employee_id: 'EMP-4410', head_id: 'HED-MOB', amount: R(4500), status: 'waiting', proof_url: 'proof/2100.pdf', ts: iso(4) },
      { id: 'FXC-2101', employee_id: 'EMP-5150', head_id: 'HED-STU', amount: R(11000), status: 'waiting', proof_url: 'proof/2101.pdf', ts: iso(2) },
      { id: 'FXC-2102', employee_id: 'EMP-1002', head_id: 'HED-BOO', amount: R(2400), status: 'waiting', proof_url: 'proof/2102.pdf', ts: iso(6) },
      { id: 'FXC-2103', employee_id: 'EMP-8821', head_id: 'HED-MOB', amount: R(6000), status: 'approved', proof_url: 'proof/2103.pdf', ts: iso(45) },
      { id: 'FXC-2104', employee_id: 'EMP-7010', head_id: 'HED-BOO', amount: R(1800), status: 'rejected', proof_url: 'proof/2104.pdf', ts: iso(20) }
    ]

    /* Built by appending, so the seed goes through the same path as everything
       that follows it. Credits first, then the spend to date. */
    BASE['hrms.flexi_ledger'] = []
    var ledger = []
    flexiEligible().forEach(function (e) {
      var amount = flexiEntitlement(e.band_id)
      if (amount > 0) ledger = flexiPost(ledger, { employee_id: e.id, type: 'credit', amount: amount, ref_type: 'credit', ref_id: planId, ts: BASE['hrms.flexi_plan'][0].published_ts })
    })
    ;[['EMP-8821', 'HED-CAF', 11200, 'purchase', 12], ['EMP-8821', 'HED-PER', 9400, 'voucher', 30],
      ['EMP-8821', 'HED-MOB', 6000, 'reimburse', 45], ['EMP-4410', 'HED-CAF', 9800, 'purchase', 8],
      ['EMP-4410', 'HED-BOO', 3200, 'reimburse', 60], ['EMP-5150', 'HED-CAF', 12600, 'purchase', 5],
      ['EMP-5150', 'HED-PER', 8000, 'voucher', 22], ['EMP-1002', 'HED-CAF', 14300, 'purchase', 3],
      ['EMP-1002', 'HED-PER', 18500, 'voucher', 18], ['EMP-1002', 'HED-STU', 12000, 'reimburse', 70],
      ['EMP-9002', 'HED-CAF', 7400, 'purchase', 15], ['EMP-6001', 'HED-CAF', 5200, 'purchase', 26],
      ['EMP-7010', 'HED-MOB', 4500, 'reimburse', 40], ['EMP-NEW7', 'HED-CAF', 3100, 'purchase', 9]
    ].forEach(function (d) {
      ledger = flexiPost(ledger, { employee_id: d[0], type: 'debit', amount: R(d[2]), head_id: d[1], ref_type: d[3], ref_id: d[3].slice(0, 3).toUpperCase() + '-' + d[4], ts: iso(d[4]) })
    })
    BASE['hrms.flexi_ledger'] = ledger
  }
  function iso(daysAgo) { return new Date(Date.now() - daysAgo * 864e5).toISOString() }

  /* The local twin of public.apply_policy (004). It exists so this build
     exercises the same contract the database will — one call, one shape, and
     source:'policy' stamped on everything it writes. Without it the build 404s
     on the RPC and policy intake reports success having written nothing.

     No lock is enforced here. The lock is a trigger in 004; a browser copy of a
     rule about money is a second implementation free to drift from the one that
     actually decides. */
  function applyPolicy(p) {
    var body = (p && p.p_policy) || {}
    var made = { awards: 0, budgets: 0, grid_cells: 0, band_cells: 0, rules: 0 }

    /* A company's own document names departments, bands and benefit categories
       this portal has never heard of. They are created here, in the same call
       as the figures that need them, rather than the figures being dropped. */
    var addNew = function (tableName, rows, make) {
      if (!(rows || []).length) return
      var have = (table(tableName) || []).slice(), ids = {}
      have.forEach(function (r) { ids[r.id] = 1 })
      rows.forEach(function (r) { if (!ids[r.id]) { have.push(make(r, have)); ids[r.id] = 1 } })
      put(tableName, have)
    }
    addNew('hrms.department', body.new_departments, function (d) {
      return { id: d.id, name: d.name, code: d.code, parent_id: null, employee_count: 0, source: 'policy' } })
    addNew('hrms.band', body.new_bands, function (b, all) {
      var top = all.reduce(function (m, x) { return Math.max(m, Number(x.rank) || 0) }, 0)
      return { id: b.id, code: b.code, label: b.label, rank: top + 10, source: 'policy' } })
    addNew('hrms.flexi_head', body.new_heads, function (h) {
      var plan = (table('hrms.flexi_plan') || [])[0]
      return { id: h.id, plan_id: plan ? plan.id : null, benefit_id: null, label: h.label,
        mechanism: 'purchase', regimes: ['old', 'new'], source: 'policy' } })

    ;(body.awards || []).forEach(function (a) {
      var rows = (table('hrms.award_type') || []).slice()
      var hit = rows.filter(function (r) { return r.id === a.id })[0]
      if (hit) {
        hit.label = a.label; hit.code = a.code
        hit.value_kind = a.value_kind; hit.value_amount = a.value_amount
        hit.active = true; hit.source = 'policy'
      } else {
        rows.push({ id: a.id, code: a.code, label: a.label, value_kind: a.value_kind,
          value_amount: a.value_amount, active: true, grants: 0, source: 'policy' })
      }
      put('hrms.award_type', rows)
      made.awards++
    })

    ;(body.budgets || []).forEach(function (b) {
      var rows = (table('hrms.reward_budget') || []).slice()
      var hit = rows.filter(function (r) { return r.id === b.id })[0]
      if (hit) {
        // Counters are not touched on re-apply: a revised ceiling does not
        // unspend what has already gone against the old one.
        hit.scope = b.scope; hit.scope_id = b.scope_id; hit.amount = b.amount
        hit.period = b.period; hit.period_key = b.period_key; hit.source = 'policy'
      } else {
        rows.push({ id: b.id, scope: b.scope, scope_id: b.scope_id, amount: b.amount,
          spent: 0, reserved: 0, awards_used: 0,
          period: b.period, period_key: b.period_key, source: 'policy' })
      }
      put('hrms.reward_budget', rows)
      made.budgets++
    })

    ;(body.heads || []).forEach(function (h) {
      var rows = (table('hrms.flexi_allocation') || []).slice()
      rows.forEach(function (r) {
        if (r.head_id === h.head_id) {
          r.amount = h.amount; r.source = 'policy'; made.grid_cells++
        }
      })
      put('hrms.flexi_allocation', rows)
    })

    /* A band grid, one cell at a time. The `heads` branch above writes one
       amount across every band; this writes band by band, which is the only
       way a grade grid can be expressed. A cell for a band that has no row yet
       is inserted rather than skipped — a new band in the policy is a band the
       plan did not have, not a mistake. */
    if ((body.grid || []).length) {
      var alloc = (table('hrms.flexi_allocation') || []).slice()
      var plan = (table('hrms.flexi_plan') || [])[0]
      body.grid.forEach(function (g) {
        var hit = alloc.filter(function (r) {
          return r.band_id === g.band_id && r.head_id === g.head_id
        })[0]
        if (hit) { hit.amount = g.amount; hit.source = 'policy' }
        else {
          alloc.push({ plan_id: plan ? plan.id : null, band_id: g.band_id,
            head_id: g.head_id, amount: g.amount, source: 'policy' })
        }
        made.band_cells++
      })
      put('hrms.flexi_allocation', alloc)
    }

    ;(body.rules || []).forEach(function (r) {
      var rows = (table('hrms.policy_rule') || []).slice()
      var hit = rows.filter(function (x) { return x.kind === r.kind })[0]
      /* Mirrors 004: threshold and proof_deadline are acted on; the other two
         are already refused in code, so they are recorded as enforced rather
         than switched on. */
      var enforced = ['threshold','proof_deadline','no_self_award','no_leaver_award'].indexOf(r.kind) !== -1
      if (hit) { hit.amount = r.amount; hit.source_text = r.text; hit.enforced = enforced }
      else rows.push({ id: 'PRL-' + r.kind, client_id: 'CLI', kind: r.kind,
        amount: r.amount, source_text: r.text, enforced: enforced })
      put('hrms.policy_rule', rows)

      if (r.kind === 'threshold' && r.amount != null) {
        var over = {}
        ;(table('hrms.award_type') || []).forEach(function (t) {
          if (t.value_kind === 'money' && Number(t.value_amount) > Number(r.amount)) over[t.id] = 1
        })
        var rules = (table('hrms.reward_rule') || []).slice()
        rules.forEach(function (x) {
          if (!over[x.award_type_id]) return
          x.requires_approval = true
          /* Somebody has to sign. Flipping the flag without naming a role left
             the rule reading "Signed off by undefined" on the Kinds of award
             and Who can give what screens, and an approval routed to nobody is
             one that can never be granted. The policy sentence that sets the
             threshold is the one that says who signs — "requires sign-off from
             HR" — so HR is who it routes to unless a role is already named. */
          if (!x.approver_role) x.approver_role = 'hr_admin'
        })
        put('hrms.reward_rule', rules)
      }
      made.rules++
    })

    /* Who may give each award. The policy says it in one sentence — managers
       give them, within the department budgets — and never wrote it down as
       rules, so every policy award arrived that nobody was allowed to give.
       Above the policy's sign-off threshold, HR signs. */
    var thr = (table('hrms.policy_rule') || []).filter(function (r) { return r.kind === 'threshold' })[0]
    var limit = thr && thr.amount != null ? Number(thr.amount) : null
    var rulesT = (table('hrms.reward_rule') || []).slice()
    ;(table('hrms.award_type') || []).filter(function (t) { return t.source === 'policy' }).forEach(function (t) {
      var sign = limit != null && Number(t.value_amount) > limit
      var row = { id: 'RUL-POL-' + t.code, award_type_id: t.id, grantor_role: 'manager', grantor_min_band_id: null,
        recipient_scope: 'client', recipient_max_band_id: null, max_per_period: null,
        requires_approval: sign, approver_role: sign ? 'hr_admin' : null, source: 'policy' }
      var i = rulesT.map(function (r) { return r.id }).indexOf(row.id)
      if (i === -1) { rulesT.push(row); made.giving = (made.giving || 0) + 1 } else rulesT[i] = row
    })
    put('hrms.reward_rule', rulesT)

    return { ok: true, awards: made.awards, budgets: made.budgets,
             grid_cells: made.grid_cells, band_cells: made.band_cells, rules: made.rules }
  }

  /* Importing an HR sheet. One call for the whole file, for the same reason
     apply_policy is one call: 106 separate POSTs can half-succeed, and half an
     employee list is worse than none — awards get checked against a company
     that is missing its second half, and nothing on screen says so.

     The client has already mapped names to ids and rejected the rows it could
     not map; what arrives here is the set it is prepared to stand behind. This
     only decides insert-or-update, and whether the old list goes.

     `replace` is not a DELETE. The rows are swapped wholesale for the incoming
     set, which is what a full HR export means — the sheet is the company now.
     Anyone missing from it has left, and saying so once here is better than an
     unfiltered DELETE, which this layer refuses outright (PGRST103). */
  function importEmployees(p) {
    var incoming = (p && p.p_rows) || []
    var replace = !!(p && p.p_replace)
    if (!incoming.length) return fail('validation_failed', { message: 'The sheet had no rows to import.' })

    var existing = (table('hrms.employee') || []).slice()
    var made = { created: 0, updated: 0, removed: 0 }

    // Departments and bands the sheet named that the portal did not have.
    ;[['hrms.department', p && p.p_new_departments], ['hrms.band', p && p.p_new_bands]].forEach(function (pair) {
      if (!(pair[1] || []).length) return
      var rows = (table(pair[0]) || []).slice(), ids = {}
      rows.forEach(function (r) { ids[r.id] = 1 })
      pair[1].forEach(function (r) {
        if (ids[r.id]) return
        var o = {}; Object.keys(r).forEach(function (k) { if (k !== 'is_new') o[k] = r[k] })
        o.source = 'import'; rows.push(o); ids[r.id] = 1
      })
      put(pair[0], rows)
    })

    if (replace) {
      /* Identity has to survive the swap. me_context() resolves the caller by
         employee id; empty the table and that id resolves to nobody, which
         reads as "no permissions", which blanks the nav and the whole portal
         with it. So the caller is re-seated on a row from the new sheet — by
         their own email where the sheet has it, otherwise on whoever the
         sheet puts in People Ops — and their access row is moved with them. */
      var prev = current().employee_id
      var mine = (p && p.p_me_email || '').toLowerCase()
      var seat = incoming.filter(function (r) {
        return mine && String(r.email || '').toLowerCase() === mine })[0] ||
        incoming.filter(function (r) { return r.department_id === 'DEP-HR' })[0] ||
        incoming[0]

      if (seat && seat.id !== prev) {
        var acc = (table('hrms.employee_access') || []).slice()
        acc.forEach(function (a) { if (a.employee_id === prev) a.employee_id = seat.id })
        put('hrms.employee_access', acc)
        OVERLAY._current.employee_id = seat.id
        saveOverlay()
      }
      made.removed = existing.length
      existing = []
    }

    var byId = {}
    existing.forEach(function (e) { byId[e.id] = e })

    incoming.forEach(function (row) {
      var hit = byId[row.id]
      if (hit) {
        Object.keys(row).forEach(function (k) { hit[k] = row[k] })
        made.updated++
      } else {
        existing.push(row)
        byId[row.id] = row
        made.created++
      }
    })

    put('hrms.employee', existing)
    return { ok: true, created: made.created, updated: made.updated,
             removed: made.removed, total: existing.length }
  }

  /* Awards already given, from a file. One call, like the employee sheet.
     The client has checked every row against the policy and the people list
     and sends only the ones it stands behind; this decides insert-or-skip,
     raises an approval for each one still waiting on HR, and then recounts
     the budgets those awards sit in from the awards themselves — so importing
     the same file twice changes nothing, rather than charging it twice. */
  function importGrants(p) {
    var incoming = (p && p.p_rows) || []
    if (!incoming.length) return fail('validation_failed', { message: 'The file had no awards to import.' })
    var grants = (table('hrms.reward_grant') || []).slice()
    var approvals = (table('hrms.approval') || []).slice()
    var have = {}
    grants.forEach(function (g) { have[g.id] = 1 })
    var made = { created: 0, skipped: 0, waiting: 0 }

    incoming.forEach(function (r) {
      if (have[r.id]) { made.skipped++; return }
      grants.push({ id: r.id, award_type_id: r.award_type_id, recipient_employee_id: r.recipient_employee_id,
        granted_by: r.granted_by, amount: r.amount, status: r.status, citation: r.citation || '',
        certificate_id: null, budget_id: r.budget_id, issued_at: r.issued_at, source: 'import' })
      have[r.id] = 1
      made.created++
      if (r.status === 'pending_approval') {
        made.waiting++
        approvals.push({ id: 'APR-' + r.id.replace(/^GRT-/, ''), subject_type: 'reward_grant', subject_id: r.id,
          requested_by: r.granted_by, summary: r.summary || '', status: 'pending',
          steps: [{ step: 1, approver_role: 'hr_admin', status: 'pending' }], current_step: 1,
          created_at: r.issued_at, source: 'import' })
      }
    })

    var touched = {}
    incoming.forEach(function (r) { if (r.budget_id) touched[r.budget_id] = 1 })
    var budgets = (table('hrms.reward_budget') || []).map(function (b) {
      if (!touched[b.id]) return b
      var spent = 0, reserved = 0, used = 0
      grants.forEach(function (g) {
        if (g.budget_id !== b.id) return
        if (g.status === 'issued') { spent += Number(g.amount || 0); used++ }
        else if (g.status === 'pending_approval') { reserved += Number(g.amount || 0); used++ }
      })
      return Object.assign({}, b, { spent: spent, reserved: reserved, awards_used: used })
    })

    put('hrms.reward_grant', grants)
    put('hrms.approval', approvals)
    put('hrms.reward_budget', budgets)
    return { ok: true, created: made.created, skipped: made.skipped, waiting: made.waiting }
  }

  /* Flexi spend so far this year, from a file. The client has checked every
     row against the band grid and the people list; this writes it.

     Credits first. They were seeded from the grid the page shipped with, and
     the band grid applied at setup has different amounts — so every eligible
     person is re-credited from the grid as it stands now. Then the file
     REPLACES the spend history: the seeded demo spend is not this company's,
     and adding the file on top of it would double-count a year. Rows already
     imported are skipped, so importing twice changes nothing. */
  function importFlexiUsage(p) {
    var incoming = (p && p.p_rows) || []
    if (!incoming.length) return fail('validation_failed', { message: 'The file had no spend to import.' })
    var plan = flexiPlan()
    if (!plan) return fail('validation_failed', { message: 'There is no flexi plan to spend against.' })
    var ledger = (table('hrms.flexi_ledger') || []).filter(function (r) {
      return r.type === 'debit' && r.source === 'import'
    })
    var have = {}
    ledger.forEach(function (r) { have[r.ref_id] = 1 })
    var credits = []
    flexiEligible().forEach(function (e) {
      var amount = flexiEntitlement(e.band_id)
      if (amount > 0) credits.push({ employee_id: e.id, type: 'credit', amount: amount, ref_type: 'credit',
        ref_id: plan.id, ts: plan.published_ts })
    })
    var next = []
    credits.concat(ledger).forEach(function (r) {
      next = flexiPost(next, r)
      next[next.length - 1].source = r.source || null; next[next.length - 1].merchant = r.merchant || null
    })
    var made = { created: 0, skipped: 0, credited: credits.length }
    incoming.forEach(function (r) {
      if (have[r.id]) { made.skipped++; return }
      next = flexiPost(next, { employee_id: r.employee_id, type: 'debit', amount: Number(r.amount), head_id: r.head_id,
        ref_type: r.route === 'card' ? 'voucher' : 'purchase', ref_id: r.id, ts: r.ts })
      var row = next[next.length - 1]
      row.source = 'import'; row.merchant = r.merchant || null
      have[r.id] = 1
      made.created++
    })
    put('hrms.flexi_ledger', next)
    // No claims: the grid says there is no reimbursement process.
    put('hrms.flexi_claim', [])
    return { ok: true, created: made.created, skipped: made.skipped, credited: made.credited }
  }

  var RPC = {
    me_context: meContext,
    import_flexi_usage: importFlexiUsage,
    import_grants: importGrants,
    apply_policy: applyPolicy,
    import_employees: importEmployees,
    flexi_publish_plan: flexiPublishPlan,
    flexi_decide_claim: flexiDecideClaim,
    flexi_credit_missing: flexiCreditMissing,
    flexi_preflight: function () { return { ok: true, problems: flexiPreflight() } },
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
      /* A signed-in session's JWT rides along, which is the whole point of the
         seam: PostgREST resolves current_employee_id() from THIS header, so the
         my_* views start returning that person's rows instead of nobody's.
         Absent a session the header is simply not set and nothing changes. */
      fwd.headers = Object.assign({}, (init && init.headers) || {}, { 'x-portal-key': passphrase() })
      var tok = window.PORTAL_SESSION && window.PORTAL_SESSION.__syncToken
      if (tok) fwd.headers.Authorization = 'Bearer ' + tok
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

    // Append-only relations take inserts and reads, nothing else. Rewriting a
    // ledger row is how the money stops being auditable.
    if (APPEND_ONLY[fileFor(rel)] && (method === 'PATCH' || method === 'DELETE')) {
      return reply(403, {
        code: '42501', message: 'permission denied for relation ' + rel,
        details: rel + ' is append-only: post a correcting entry instead of changing one.',
        hint: null
      })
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
      seedFlexi()
      console.log('[data] ' + (LIVE
        ? 'live database via /api/db — credentials held server-side'
        : 'bundled snapshot · ' + Object.keys(BASE).length + ' relations · changes kept in this browser only'))
      return BASE
    })
})()
