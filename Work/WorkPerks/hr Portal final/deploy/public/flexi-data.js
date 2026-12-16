/* ============================================================================
   Flexi Pay — the data model.

   An employee's CTC carries an allowance they split across benefit HEADS (gym,
   telecom, books, fuel, meals, learning). Money placed on a head is tax-exempt
   against proof. Money left unplaced is taxable as salary at year end.

   Two numbers, never one:

     ALLOCATED  has the employee placed the money on a head?
     SPENT      have they actually used it?

   They fail independently. Somebody can allocate everything and spend nothing,
   or spend one head dry and leave the rest unplaced. Collapsed into a single
   "utilisation" figure the product can no longer answer the only question HR
   asks, which is what is at risk. UNALLOCATED is the figure that matters: it is
   the one with a deadline, because it becomes taxable in March.

   Money is INTEGER PAISE everywhere in this file. It is formatted once, at the
   UI edge, by the page's own fmt(). Nothing here returns a string.
   ========================================================================== */
(function () {
  'use strict'

  /* ---- the financial year -------------------------------------------------
     India runs 1 April to 31 March. Unallocated money is taxed at the end of
     it, so every "at risk" figure on screen is counted against this window. */
  // The page's own clock (21 August 2026), so "through the year" agrees with
  // the dashboard's dates rather than with the machine's.
  var clock = function () { return typeof DEMO_TODAY !== 'undefined' ? DEMO_TODAY : new Date() }
  var FY = (function () {
    var now = clock()
    var startYear = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1
    return {
      label: startYear + '-' + String(startYear + 1).slice(2),
      start: new Date(startYear, 3, 1),
      end: new Date(startYear + 1, 2, 31),
      taxableOn: '31 March ' + (startYear + 1)
    }
  })()

  function throughYear() {
    var span = FY.end - FY.start
    var gone = clock() - FY.start
    return Math.max(0, Math.min(100, Math.round(gone / span * 100)))
  }

  /* ---- heads --------------------------------------------------------------
     mechanism is how money on this head can actually be settled. It is not
     cosmetic: reimburse works anywhere, the other two need a merchant near the
     employee, which is why coverage exists at all. */
  /* Heads come from the data layer now. This is the presentation half — how each
     settlement route behaves, which is a UI concern, not a row in a table. */
  var MECHANISM = {
    purchase: { label: 'In the app', settles: 'instantly', needsMerchant: true, how: 'Paid from the wallet at checkout.' },
    voucher: { label: 'On a card', settles: 'instantly', needsMerchant: true, how: 'Spent on a card or in the marketplace.' },
    reimburse: { label: 'Claimed back', settles: 'through payroll', needsMerchant: false, how: 'They pay, then claim it back. Settles in payroll.' }
  }

  /* ---- the store ----------------------------------------------------------
     A read-through mirror of six relations that live in the data layer:

       flexi_plan  flexi_head  flexi_allocation  flexi_enrolment
       flexi_claim  flexi_ledger

     Nothing here is the source of truth. Screens render synchronously, so the
     rows are held locally for reading and re-fetched after every write. Money
     crosses the boundary once, on the way in: the data layer stores RUPEES like
     every other relation, and the page formats PAISE.

     When these relations move to a real database this object does not change —
     only the URL behind hydrate() does. */
  var F = {
    plan: null,
    heads: [],
    allocations: [],
    enrolments: [],
    claims: [],
    ledger: [],
    ready: false
  }

  var DB_PATH = '/db/rest/v1'
  var toPaise = function (rupees) {
    var n = Number(rupees)
    return isFinite(n) ? Math.round(n * 100) : 0
  }
  var toRupees = function (paise) { return Number(paise) / 100 }

  /* ---- one reader for both error envelopes --------------------------------
     FLEXI-DECISIONS.md §1. The live backend returns a domain error FLAT inside a
     200 — {ok:false, error:'validation_failed', ...details} — while the Flexi
     reference documents it NESTED under an HTTP status —
     {error:{code, message, details:{…}}}. Which arrives depends on which backend
     ships first, and the client has to be right either way, so both are
     normalised to the flat shape here and nowhere else. Everything above this
     line sees one envelope.

     Transport failure is a separate concern and never borrows domain copy: a
     PostgREST fault ({code, message, details, hint}), a dropped connection or an
     HTML error page all become error:'internal' with transport:true, so the UI
     says "we could not reach the server" instead of naming a rule the user did
     not break. */
  var TRANSPORT = function (extra) {
    return Object.assign({ ok: false, error: 'internal', transport: true,
      message: 'We could not reach the server.' }, extra || {})
  }

  function unwrap(res, body) {
    // Not JSON at all — an HTML error page, a proxy notice, an empty body.
    if (body === null || typeof body !== 'object') return TRANSPORT()

    /* PostgREST's own error: a top-level code/hint with no domain `error` OBJECT.
       That last part is what separates it from the nested domain envelope, whose
       `error` is an object where the flat envelope's is a string. */
    if (!res.ok && typeof body.error !== 'object' && (body.code || body.hint)) {
      return TRANSPORT({ sqlstate: body.code || null })
    }

    // Nested domain envelope — flatten it, details and all.
    if (body.error && typeof body.error === 'object') {
      return Object.assign(
        { ok: false, error: body.error.code || 'internal', message: body.error.message || '' },
        body.error.details || {})
    }

    // Already flat, or an ordinary success payload.
    return body
  }

  function readJSON(r) {
    return r.json().then(function (b) { return unwrap(r, b) }, function () { return unwrap(r, null) })
  }

  function get(path) {
    return fetch(DB_PATH + path, { method: 'GET' })
      .then(readJSON)
      .then(function (b) {
        /* A relation read is always a list. An error here is not something the
           screens can render, and handing back an object would put one where
           every caller expects an array — so it degrades to the empty list the
           screens already have an honest empty state for. */
        return Array.isArray(b) ? b : []
      })
      .catch(function () { return [] })
  }

  function rpc(fn, args) {
    return fetch(DB_PATH + '/rpc/' + fn, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {})
    }).then(readJSON)
      .catch(function () { return TRANSPORT() })
  }

  /** Pull the six relations and convert money to the units the page renders in. */
  function hydrate() {
    return Promise.all([
      get('/flexi_plan?select=*'),
      get('/flexi_head?select=*'),
      get('/flexi_allocation?select=*&limit=1000'),
      get('/flexi_enrolment?select=*&limit=1000'),
      get('/flexi_claim?select=*&limit=1000'),
      get('/flexi_ledger?select=*&limit=5000')
    ]).then(function (r) {
      /* allows_election defaults to false when the column is missing, which is the
         spec's default rather than a guess — a backend that has not shipped the
         column yet reads as a grid-only plan, not as undefined. Normalised here so
         nothing above the adapter has to test for absence. */
      var plan0 = (r[0] || [])[0] || null
      F.plan = plan0 && Object.assign({}, plan0, { allows_election: !!plan0.allows_election })
      F.heads = r[1] || []
      F.allocations = (r[2] || []).map(function (a) {
        // `source` travels with the amount. Without it nothing above this line
        // can tell a figure the policy document set from one that was seeded,
        // and "has the band grid been applied yet?" has no honest answer.
        return { plan_id: a.plan_id, band_id: a.band_id, head_id: a.head_id,
                 amount: toPaise(a.amount), source: a.source || null }
      })
      F.enrolments = (r[3] || []).map(function (e) {
        return { plan_id: e.plan_id, employee_id: e.employee_id, opted_out: !!e.opted_out,
          elections: (e.elections || []).map(function (x) { return { head_id: x.head_id, amount: toPaise(x.amount) } }) }
      })
      F.claims = (r[4] || []).map(function (c) { return Object.assign({}, c, { amount: toPaise(c.amount) }) })
      // Frozen on the way in: a ledger row that can be edited in the mirror
      // invites code that edits it instead of posting a correcting entry.
      F.ledger = (r[5] || []).map(function (l) { return Object.freeze(Object.assign({}, l, { amount: toPaise(l.amount) })) })
      F.ready = true
      return F
    })
  }

  /* ---- the ledger ---------------------------------------------------------
     Append-only. A row is written once and never updated, so the money can be
     audited by replaying it. A balance is therefore a QUESTION, not a column:
     it is summed at read time, every time. Caching it is how ledgers start
     lying, because the cache and the rows drift and nothing says which is
     right.

     Every row is frozen on the way in, so a later `row.amount = …` throws in
     strict mode rather than silently rewriting history. */
  function post(entry) {
    if (entry.type !== 'credit' && entry.type !== 'debit') throw new Error('ledger: type must be credit or debit')
    if (!Number.isInteger(entry.amount) || entry.amount <= 0) throw new Error('ledger: amount must be a positive integer (paise)')
    // Written through the data layer, in rupees, like every other relation. The
    // data layer refuses PATCH and DELETE on this table, so append is the only
    // verb available to anybody — not just to code that remembers the rule.
    return fetch(DB_PATH + '/flexi_ledger', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: 'FLD-' + (F.ledger.length + 1 + '').padStart(4, '0'),
        employee_id: entry.employee_id, type: entry.type, amount: toRupees(entry.amount),
        head_id: entry.head_id || null, ref_type: entry.ref_type, ref_id: entry.ref_id || null,
        ts: entry.ts || new Date().toISOString()
      })
    }).then(function (r) { return r.json() }).then(function (row) { return hydrate().then(function () { return row }) })
  }

  /* Summed at read time. Never stored, never cached. */
  function balance(employeeId) {
    return F.ledger.reduce(function (n, r) {
      if (r.employee_id !== employeeId) return n
      return r.type === 'credit' ? n + r.amount : n - r.amount
    }, 0)
  }
  function credited(employeeId) {
    return F.ledger.reduce(function (n, r) {
      return (r.employee_id === employeeId && r.type === 'credit') ? n + r.amount : n
    }, 0)
  }
  function spent(employeeId) {
    return F.ledger.reduce(function (n, r) {
      return (r.employee_id === employeeId && r.type === 'debit') ? n + r.amount : n
    }, 0)
  }

  /* ---- who Flexi applies to ----------------------------------------------
     Somebody who has left keeps their history but is not part of this year's
     plan. Somebody with no grade set cannot have an entitlement at all — there
     is no row to read — and that is worth surfacing rather than hiding, since
     it is a silent way for a person to get nothing. */
  function people() {
    return (typeof DB!=='undefined' && DB.employees || []).filter(function (e) { return e.status !== 'exited' })
  }
  /* Eligibility is now decided by whether the plan has amounts for their grade,
     read from flexi_allocation, rather than from a table hardcoded in the page. */
  function gradeHasAmounts(bandId) {
    return !!bandId && F.allocations.some(function (a) { return a.band_id === bandId })
  }
  function eligible() { return people().filter(function (e) { return gradeHasAmounts(e.band_id) }) }
  function ungraded() { return people().filter(function (e) { return !gradeHasAmounts(e.band_id) }) }

  /* What a person is entitled to for the year: the sum of their grade's row. */
  function entitlement(employee) {
    if (!employee || !employee.band_id) return 0
    return F.allocations.reduce(function (n, a) {
      return a.band_id === employee.band_id ? n + a.amount : n
    }, 0)
  }
  function entitlementByHead(employee) {
    var out = {}
    F.allocations.forEach(function (a) { if (a.band_id === employee.band_id) out[a.head_id] = a.amount })
    return out
  }

  /* ---- the four states ----------------------------------------------------
     The distinction that carries the whole feature:

       new      no enrolment record. They have not chosen — but the DEFAULT
                SPLIT applies, so their money IS allocated and none of it is
                at risk. Doing nothing is safe.
       skipped  opted out on purpose. Nothing is allocated and ALL of it is
                taxable in March. Doing nothing is not what happened here.

     Both look like "the employee did not touch it". They are opposite
     outcomes, and collapsing them would hide the entire population at risk. */
  function stateOf(employee) {
    var e = F.enrolments.filter(function (x) { return x.employee_id === employee.id })[0]
    if (!e) return 'new'
    if (e.opted_out) return 'skipped'
    var chosen = (e.elections || []).reduce(function (n, x) { return n + x.amount }, 0)
    return chosen >= entitlement(employee) ? 'opted' : 'partial'
  }

  var STATE_COPY = {
    new: { label: 'Not chosen yet', tone: 'amber', means: 'The default split applies, so nothing is at risk.' },
    partial: { label: 'Partly selected', tone: 'amber', means: 'What they have not placed is taxable in March.' },
    opted: { label: 'All selected', tone: 'green', means: 'Their whole allowance is placed.' },
    skipped: { label: 'Not opted in', tone: 'red', means: 'Nothing is placed. All of it is taxable in March.' }
  }

  /* How much of this person's allowance is actually placed on a head. */
  function allocated(employee) {
    var state = stateOf(employee)
    if (state === 'skipped') return 0
    if (state === 'new') return entitlement(employee)          // the default split, in full
    var e = F.enrolments.filter(function (x) { return x.employee_id === employee.id })[0]
    return (e.elections || []).reduce(function (n, x) { return n + x.amount }, 0)
  }

  /* The number with a deadline. */
  function unallocated(employee) { return Math.max(0, entitlement(employee) - allocated(employee)) }

  /* ---- company-wide rollups ---------------------------------------------- */
  function totals() {
    var list = eligible()
    var t = { entitlement: 0, allocated: 0, unallocated: 0, spent: 0, credited: 0, people: list.length }
    list.forEach(function (e) {
      t.entitlement += entitlement(e)
      t.allocated += allocated(e)
      t.unallocated += unallocated(e)
      t.spent += spent(e.id)
      t.credited += credited(e.id)
    })
    t.atRisk = list.filter(function (e) { return unallocated(e) > 0 })
    t.byState = { new: 0, partial: 0, opted: 0, skipped: 0 }
    list.forEach(function (e) { t.byState[stateOf(e)]++ })
    return t
  }

  /* Spend split by how it settled. Three routes that behave differently, so
     they are never added into a single bar without being named. */
  function spentByRoute() {
    var out = { purchase: 0, voucher: 0, reimburse: 0 }
    F.ledger.forEach(function (r) {
      if (r.type !== 'debit') return
      if (out[r.ref_type] === undefined) return
      out[r.ref_type] += r.amount
    })
    return out
  }

  function spentByHead() {
    var out = {}
    F.heads.forEach(function (h) { out[h.id] = 0 })
    F.ledger.forEach(function (r) { if (r.type === 'debit' && r.head_id && out[r.head_id] !== undefined) out[r.head_id] += r.amount })
    return out
  }

  /* ---- claims -------------------------------------------------------------
     The reimburse route only. Nothing here approves itself: a claim moves
     because a person decided, and the decision writes the ledger row. */
  function claimsWaiting() { return F.claims.filter(function (c) { return c.status === 'waiting' }) }

  /* The decision is the data layer's to make: it re-checks the claim's state and
     the balance, writes the debit, and returns the refusal if it will not. Doing
     it here as well would be a second copy of the rule, free to drift. */
  function decideClaim(claimId, outcome) {
    return rpc('flexi_decide_claim', { p_claim_id: claimId, p_outcome: outcome })
      .then(function (r) { return hydrate().then(function () { return r }) })
  }

  /* ---- publishing ---------------------------------------------------------
     One irreversible button. The preflight refuses and says why rather than
     publishing something half-made, because there is no unpublish. */
  function preflight() {
    // Mirrored synchronously for rendering; the data layer runs the same check
    // again on publish and is the one that can refuse.
    var problems = []
    if (!F.plan) return [{ code: 'no_plan', text: 'There is no plan to publish.' }]
    if (F.plan.status === 'published') problems.push({ code: 'already', text: 'This plan is already published. Publishing happens once.' })
    if (!F.heads.length) problems.push({ code: 'no_heads', text: 'No heads have been added, so there is nothing to allocate to.' })
    var bands = {}
    eligible().forEach(function (e) { bands[e.band_id] = true })
    Object.keys(bands).forEach(function (b) {
      if (entitlement({ band_id: b }) <= 0) {
        var band = ((typeof DB !== 'undefined' && DB.bands) || []).filter(function (x) { return x.id === b })[0]
        problems.push({ code: 'empty_band', text: 'No amounts are set for ' + ((band && band.label) || b) + ', so nobody at that grade would get anything.' })
      }
    })
    var stranded = ungraded()
    if (stranded.length) problems.push({ code: 'ungraded', text: stranded.length + ' ' + (stranded.length === 1 ? 'person has' : 'people have') +
      ' no grade set (' + stranded.map(function (e) { return e.name }).join(', ') + '), so they would get nothing at all.' })
    return problems
  }

  function publish() {
    return rpc('flexi_publish_plan', {}).then(function (r) { return hydrate().then(function () { return r }) })
  }

  /* Credits anyone eligible with no credit row against this plan — a mid-year
     joiner, or a people list that loaded after the plan did. Idempotent, so it
     is safe to call on every render; it writes nothing when nobody is missing. */
  function creditMissing() {
    return rpc('flexi_credit_missing', {}).then(function (r) {
      return (r && r.credited) ? hydrate().then(function () { return r }) : r
    })
  }

  /* ---- coverage -----------------------------------------------------------
     purchase and voucher need a merchant near the person. reimburse does not.
     City is not on the employee record, so it is unknown until somebody sets
     it — and unknown is said out loud rather than guessed at, because guessing
     it wrong tells an employee their money is spendable where it is not. */
  function coverage(employee) {
    var city = employee && employee.city
    if (!city) return { known: false, city: null }
    return { known: true, city: city, merchants: true }
  }
  function cityUnknown() { return eligible().filter(function (e) { return !e.city }).length }

  /* No seed here any more. The six relations are seeded and served by the data
     layer, like every other relation the portal reads. */

  /* ---- exposed ---------------------------------------------------------- */
  /* FLEXIPAY, not FLEXI: the Recognition-Flexi build already owns window.FLEXI
     for its own taxonomy and company data, and taking that name silently
     replaced it — which broke the Flexi features that were already there. */
  window.FLEXIPAY = {
    FY: FY, throughYear: throughYear,
    store: F, heads: function () { return F.heads }, plan: function () { return F.plan },
    MECHANISM: MECHANISM, STATE_COPY: STATE_COPY,
    people: people, eligible: eligible, ungraded: ungraded,
    entitlement: entitlement, entitlementByHead: entitlementByHead, gradeHasAmounts: gradeHasAmounts,
    amountFor: function (bandId, headId) {
      var a = F.allocations.filter(function (x) { return x.band_id === bandId && x.head_id === headId })[0]
      return a ? a.amount : 0
    },
    stateOf: stateOf, allocated: allocated, unallocated: unallocated,
    balance: balance, credited: credited, spent: spent,
    totals: totals, spentByRoute: spentByRoute, spentByHead: spentByHead,
    claimsWaiting: claimsWaiting, decideClaim: decideClaim,
    preflight: preflight, publish: publish, post: post, creditMissing: creditMissing, rpc: rpc,
    coverage: coverage, cityUnknown: cityUnknown,
    hydrate: hydrate, ready: function () { return F.ready }
  }
})()
