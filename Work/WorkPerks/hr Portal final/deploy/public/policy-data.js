/* ==========================================================================
   Fills the portal's own screens from the setup files.

   The dashboard, the Approvals queue, the calendar and the budget panels are
   the page's own, unchanged. What changes is what they read: once setup is
   complete, every field below is computed from
     - the employee sheet      → who can be awarded, managers, joining dates
     - the recognition policy  → the department budgets, awards and rules
     - the awards file         → what has been given, and what waits for HR
   instead of the demo company the page shipped with.

   Dates run on the page's own clock (DEMO_TODAY), so "this month", "days
   left" and the calendar agree with everything else on screen.

   Recomputed just before every render — the live adapter re-reads budgets
   and grants from the store at various points and would otherwise put the
   demo figures back.
   ========================================================================== */
(function () {
  'use strict'

  if (typeof DB === 'undefined' || typeof PAGES === 'undefined') return

  var P = { approvals: [], loaded: false, loading: false }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  var today = function () { return typeof DEMO_TODAY !== 'undefined' ? DEMO_TODAY : new Date() }
  var qEnd = function () { return typeof QUARTER_END !== 'undefined' ? QUARTER_END : new Date() }
  function on() { return !!(window.SETUP && window.SETUP.done()) }
  function json(url, init) { return fetch(url, init).then(function (r) { return r.json() }).catch(function () { return null }) }
  function rs(n) { return fmt(Math.round(Number(n))) }

  /* The approval queue lives in the store; the page's DB.approvals is the demo
     company's. Everything else it needs is already on DB. */
  function load() {
    if (P.loading) return Promise.resolve()
    P.loading = true
    var ready = (window.PORTAL_DATA && window.PORTAL_DATA.ready) || Promise.resolve()
    return ready.then(function () { return json('/db/rest/v1/approval?select=*') }).then(function (rows) {
      P.approvals = Array.isArray(rows) ? rows : []
      P.loaded = true; P.loading = false
    })
  }
  function refresh() {
    var f = typeof window.refreshFigures === 'function' ? window.refreshFigures() : Promise.resolve()
    return Promise.resolve(f).then(load).then(function () { if (typeof render === 'function') render() })
  }

  /* Lists show the policy's awards and budgets only; LOOKUPS still find the
     rest. The page reaches for records by id all over — 'AWD-SPOT' as the
     default on Give and Kinds of award, 'BDG-OPS-Q3' on the budget request,
     and every old award on somebody's history — and a lookup that returns
     nothing crashes the screen. So the filtered arrays keep an archive of
     everything they have held, and find() falls back to it. map, filter and
     forEach — everything that LISTS — see the policy's records only. */
  var ARCHIVE = { awardTypes: {}, budgets: {}, rules: {} }
  function keepAll(key, rows) { (rows || []).forEach(function (r) { if (r && r.id) ARCHIVE[key][r.id] = r }) }
  function listWithArchive(key, rows) {
    var out = rows.slice()
    Object.defineProperty(out, 'find', { enumerable: false, value: function (fn, self) {
      var hit = Array.prototype.find.call(this, fn, self)
      if (hit !== undefined) return hit
      var all = Object.keys(ARCHIVE[key]).map(function (k) { return ARCHIVE[key][k] })
      return Array.prototype.find.call(all, fn, self)
    } })
    return out
  }

  function agoText(n) { return n == null ? 'never' : n === 0 ? 'today' : n === 1 ? 'yesterday' : n + ' days ago' }

  function apply() {
    if (!on()) return
    var now = today()
    var people = DB.employees || []
    var byId = {}
    people.forEach(function (e) { byId[e.id] = e })
    var dept = function (id) { var d = (DB.departments || []).filter(function (x) { return x.id === id })[0]; return d ? d.name : '—' }

    /* Budgets: the policy's, and only the policy's. The demo pots would
       otherwise sit beside them on Budget health and in every total. */
    keepAll('budgets', DB.budgets); keepAll('awardTypes', DB.awardTypes); keepAll('rules', DB.rules)
    var pol = (DB.budgets || []).filter(function (b) { return b.source === 'policy' })
    if (pol.length) DB.budgets = listWithArchive('budgets', pol)
    var budgetIds = {}
    pol.forEach(function (b) { budgetIds[b.id] = 1 })

    /* Awards: the policy's four, not the demo company's alongside them —
       on Give an award, Kinds of award and everywhere else that lists them. */
    var polAwards = (DB.awardTypes || []).filter(function (t) { return t.source === 'policy' })
    if (polAwards.length) {
      var keep = {}
      polAwards.forEach(function (t) { keep[t.id] = 1 })
      DB.awardTypes = listWithArchive('awardTypes', polAwards)
      if (Array.isArray(DB.rules)) DB.rules = listWithArchive('rules', DB.rules.filter(function (r) { return keep[r.award_type_id] }))

      /* Screens that default to a demo award land on the policy's instead —
         the Spot award on Give and Kinds of award, the Kudos "send a thank-you
         instead" shortcut. */
      var like = function (re) { return polAwards.filter(function (t) { return re.test(t.label || '') })[0] }
      var alias = { 'AWD-SPOT': like(/spot/i), 'AWD-KUDOS': like(/kudos/i) }
      if (typeof SEL !== 'undefined') {
        ;['t', 'k'].forEach(function (k) {
          var v = SEL[k]
          if (v && alias[v]) SEL[k] = alias[v].id
          else if (!v || !keep[v]) SEL[k] = (alias['AWD-SPOT'] || polAwards[0]).id
        })
        if (!SEL.fa && pol.length) SEL.fa = pol[0].id
      }

      /* The sign-off requests the page shipped with are about the demo's
         budgets and awards. Once, they go; what HR asks for from here on is
         about the policy's. */
      if (!P.requestsCleared && Array.isArray(DB.hrRequests)) {
        var polBudget = {}
        pol.forEach(function (b) { polBudget[b.id] = 1 })
        var ruleIds = {}
        ;(DB.rules || []).forEach(function (r) { ruleIds[r.id] = 1 })
        DB.hrRequests = DB.hrRequests.filter(function (r) {
          if (r.kind === 'budget') return polBudget[r.target]
          if (r.kind === 'value') return keep[r.target]
          if (r.kind === 'rules') return ruleIds[r.target]
          if (r.kind === 'threshold') return keep[r.awardType]
          if (r.kind === 'reverse') return (DB.grants || []).some(function (g) { return g.id === r.target && polBudget[g.budget_id] })
          return true
        })
        P.requestsCleared = true
      }
    }

    var grants = (DB.grants || []).filter(function (g) { return budgetIds[g.budget_id] && g.status !== 'rejected' })
    var when = function (g) {
      var d = new Date(g.issued_at || g.created_at || now)
      return d > now ? now : d            // given "today" in real time lands on the page's today
    }

    /* Coverage: the people the policy lets you award — not leavers, not notice. */
    var awardable = people.filter(function (e) { return e.status !== 'exited' && e.status !== 'notice' })
    var ok = {}
    awardable.forEach(function (e) { ok[e.id] = 1 })
    var rec = {}
    grants.forEach(function (g) { if (ok[g.recipient_employee_id]) rec[g.recipient_employee_id] = 1 })
    DB.eligible = awardable.length
    DB.recognisedFY = Object.keys(rec).length

    /* Awards per month, April to December. */
    var counts = {}
    grants.forEach(function (g) { var m = MON[when(g).getMonth()]; counts[m] = (counts[m] || 0) + 1 })
    DB.monthly = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map(function (m) {
      var o = { m: m, n: counts[m] || 0 }
      if (m === MON[now.getMonth()]) o.part = true
      return o
    })

    /* The approval queue, in the shape the page's Approvals screen reads. HR
       signs — the policy says so — so the step is addressed to the HR admin. */
    var admin = people.filter(function (e) { return e.email && DB.ctx && DB.ctx.user && e.email === DB.ctx.user.email })[0]
    if (!admin && typeof ACCOUNTS !== 'undefined') {
      var ownerEmail = Object.keys(ACCOUNTS).filter(function (k) { return ACCOUNTS[k].role === 'hr_owner' })[0]
      admin = people.filter(function (e) { return e.email === ownerEmail })[0]
    }
    var gById = {}
    ;(DB.grants || []).forEach(function (g) { gById[g.id] = g })
    DB.approvals = P.approvals.filter(function (a) {
      var g = gById[a.subject_id]
      return (a.status || 'pending') === 'pending' && g && budgetIds[g.budget_id] && g.status === 'pending_approval'
    }).map(function (a) {
      var g = gById[a.subject_id]
      return { id: a.id, subject_type: 'reward_grant', subject_id: a.subject_id, requested_by: a.requested_by || g.granted_by,
        summary: a.summary || '', current_step: 1, created_at: a.created_at, _store: true,
        steps: [{ step: 1, approver_role: 'hr_admin', approver_employee_id: admin ? admin.id : undefined, status: 'pending' }],
        ageDays: Math.max(0, Math.floor((now - new Date(a.created_at || now)) / 864e5)) }
    })

    /* Managers: anyone the sheet names as somebody's manager. */
    var reports = {}
    people.forEach(function (e) { if (e.manager_employee_id && e.status !== 'exited') reports[e.manager_employee_id] = (reports[e.manager_employee_id] || 0) + 1 })
    var gave = {}, lastGave = {}
    grants.forEach(function (g) {
      gave[g.granted_by] = (gave[g.granted_by] || 0) + 1
      var d = when(g); if (!lastGave[g.granted_by] || d > lastGave[g.granted_by]) lastGave[g.granted_by] = d
    })
    var mgrs = Object.keys(reports).filter(function (id) { return byId[id] && byId[id].status !== 'exited' })
    DB.managerCount = mgrs.length
    DB.quietManagers = mgrs.filter(function (id) { return !gave[id] }).map(function (id) {
      return { n: byId[id].name, d: dept(byId[id].department_id), t: reports[id], last: 'never' }
    }).sort(function (a, b) { return b.t - a.t })

    /* Money about to be wasted: department budgets still half or more
       unspent. The policy says unspent budget does not carry over. */
    var daysLeft = Math.max(0, Math.round((qEnd() - now) / 864e5))
    var head = function (deptId) {
      var inDept = people.filter(function (e) { return e.department_id === deptId && e.status !== 'exited' })
      var rank = function (e) { var b = (DB.bands || []).filter(function (x) { return x.id === e.band_id })[0]; return b ? b.rank : 0 }
      return inDept.sort(function (a, b) { return rank(b) - rank(a) })[0]
    }
    var rows = pol.map(function (b) {
      var used = Number(b.spent || 0) + Number(b.reserved || 0)
      var unspent = Math.max(0, b.amount - used)
      var h = head(b.scope_id)
      var inDept = grants.filter(function (g) { return g.budget_id === b.id })
      var last = inDept.reduce(function (m, g) { var d = when(g); return !m || d > m ? d : m }, null)
      // Calendar days, not elapsed hours: a date-only "20 Aug" parses as UTC
      // midnight, which is still the 20th in India but reads as "today" by hours.
      var day0 = function (d) { return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) }
      // Anything given after the page's today is clamped to it, and is "today".
      var ago = !last ? null : last >= now ? 0
        : Math.max(0, Math.round((day0(now) - Date.UTC(last.getUTCFullYear(), last.getUTCMonth(), last.getUTCDate())) / 864e5))
      return { n: h ? h.name : dept(b.scope_id), d: dept(b.scope_id) + ' · ' + inDept.length + ' awards', unspent: unspent,
        pct: b.amount ? Math.round(unspent / b.amount * 100) : 0, awards: inDept.length, of: inDept.length,
        cellA: (b.amount ? 100 - Math.round(unspent / b.amount * 100) : 0) + '%', cellB: 'budget used',
        last: agoText(ago), b: dept(b.scope_id) + ' budget · ' + inDept.length + ' awards so far · last ' + agoText(ago) }
    }).filter(function (r) { return r.pct >= 50 }).sort(function (a, b) { return b.unspent - a.unspent })
    DB.lapse = { date: qEnd().getDate() + ' ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
      'September', 'October', 'November', 'December'][qEnd().getMonth()],
      atRisk: rows.reduce(function (s, r) { return s + r.unspent }, 0), managersAtRisk: rows.length,
      awardsAtRisk: 0, rows: rows }

    /* Coming up, and the calendar — from the policy and the joining dates. */
    var ev = []
    var fiveYears = people.filter(function (e) { return e.date_of_joining && e.status !== 'exited' && e.status !== 'notice' })
      .map(function (e) {
        var j = new Date(e.date_of_joining)
        return { e: e, at: new Date(j.getFullYear() + 5, j.getMonth(), j.getDate()) }
      }).filter(function (x) { return x.at >= now && x.at <= qEnd() })
    var award = function (re) { return (DB.awardTypes || []).filter(function (t) { return re.test(t.label || '') })[0] }
    var longSvc = award(/long\s*service/i), star = award(/star\s*performer/i)
    fiveYears.forEach(function (x) {
      ev.push({ at: x.at, k: 'send', t: x.e.name + ' completes five years',
        s: (longSvc ? longSvc.label + ', ' + fmt(longSvc.value_amount) : 'Long Service Award') + ' · ' + dept(x.e.department_id),
        go: { p: 'give', lbl: 'Give it' } })
    })
    var starsGiven = {}
    if (star) (DB.grants || []).forEach(function (g) {
      if (g.award_type_id === star.id && g.status !== 'rejected') starsGiven[(byId[g.recipient_employee_id] || {}).department_id] = 1
    })
    if (star) {
      var still = pol.filter(function (b) { return !starsGiven[b.scope_id] }).length
      ev.push({ at: qEnd(), k: 'close', t: star.label + 's due',
        s: still + ' of ' + pol.length + ' departments still to decide · ' + fmt(star.value_amount) + ' each',
        go: { p: 'give', lbl: 'Give one' } })
    }
    var unspentAll = pol.reduce(function (s, b) { return s + Math.max(0, b.amount - Number(b.spent || 0) - Number(b.reserved || 0)) }, 0)
    ev.push({ at: qEnd(), k: 'lapse', t: 'Quarter ends — unspent budget lapses',
      s: fmtShort(unspentAll) + ' still unspent across ' + pol.length + ' department budgets', go: { p: 'budgets', lbl: 'See budgets' } })
    ev.sort(function (a, b) { return a.at - b.at })

    DB.upcoming = ev.filter(function (x) { return x.at.getMonth() === 7 || x.at.getMonth() === 8 }).map(function (x) {
      return { on: [MON[x.at.getMonth()], x.at.getDate()], t: x.t, s: x.s, go: x.go }
    })
    ;['Aug', 'Sep'].forEach(function (m) {
      if (!DB.cal || !DB.cal[m]) return
      var mi = MON.indexOf(m), days = {}
      ev.forEach(function (x) {
        if (x.at.getMonth() !== mi) return
        ;(days[x.at.getDate()] = days[x.at.getDate()] || []).push({ k: x.k, t: x.t, go: x.go })
      })
      DB.cal[m].ev = days
    })
  }

  /* ---- Approve / Turn it down ---------------------------------------------
     The page's own handlers act on its in-memory demo queue. A queued award
     from the store goes through decide_reward instead, which moves the money
     on the department budget from reserved to spent — or releases it. */
  function decide(id, outcome) {
    return json('/db/rest/v1/rpc/decide_reward', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_approval_id: id, p_outcome: outcome }) })
      .then(function (res) {
        res = Array.isArray(res) ? res[0] : res
        if (!res || res.ok !== true) { toast('That did not work', (res && res.message) || '', 'bad'); return false }
        if (typeof SEL !== 'undefined') SEL.a = 0
        return refresh().then(function () { return true })
      })
  }
  var isStore = function (id) { return (DB.approvals || []).some(function (a) { return a.id === id && a._store }) }

  var origApprove = window.doApprove
  window.doApprove = function (id) {
    if (!isStore(id)) return origApprove.apply(this, arguments)
    return decide(id, 'approve').then(function (done) {
      if (done) toast('Approved', 'Issued, and charged to the department budget.', 'ok')
    })
  }
  var origReject = window.doReject
  window.doReject = function (id) {
    if (!isStore(id)) return origReject.apply(this, arguments)
    var fld = document.getElementById('rej')
    if (!fld || !fld.value.trim()) {
      if (typeof setErr === 'function') setErr('rerr', errNotif({ code: 'validation_failed', message: 'Write a reason. It goes to the person who asked.' }))
      return
    }
    return decide(id, 'reject').then(function (done) {
      if (!done) return
      if (typeof closeModal === 'function') closeModal()
      toast('Turned down', 'They have your reason, and the budget has its money back.', 'ok')
    })
  }

  /* Give it now. The page's own handler wrote the award into an in-memory copy
     that the next re-read threw away — the award appeared to do nothing. Once
     setup is complete it goes to give_reward instead: the policy's rules, the
     recipient's department budget, and a signature when the award is above
     the threshold, all decided where the data is kept. */
  var GIVE_ERR = {
    budget_exhausted: 'Not enough left in the department budget for this award.',
    recipient_has_left: null,            // its own message says who and why
    cannot_self_award: 'You cannot give an award to yourself.',
    no_budget: null, recipient_not_found: 'That person is not on the list.',
    award_type_not_found: 'That award is not in the policy.',
    validation_failed: 'Write a line about what they did. It is printed on their certificate.'
  }
  var giveKeys = {}
  var origGrant = window.doGrant
  window.doGrant = function (tid, rid) {
    if (!on()) return origGrant.apply(this, arguments)
    var box = document.getElementById('err')
    var cit = (document.getElementById('cit') || {}).value || ''
    var btn = document.querySelector('#main .btnjoin button')
    var key = giveKeys[tid + rid] || (giveKeys[tid + rid] = 'give-' + Date.now().toString(36) + Math.random().toString(36).slice(2))
    if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = 'Giving…' }
    return json('/db/rest/v1/rpc/give_reward', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_award_type_id: tid, p_recipient_employee_id: rid, p_citation: cit, p_idempotency_key: key }) })
      .then(function (res) {
        res = Array.isArray(res) ? res[0] : res
        if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || 'Give it now' }
        if (!res || res.ok !== true) {
          var code = res && res.error
          var msg = (code && GIVE_ERR[code]) || (res && res.message) || 'That did not work.'
          if (box && typeof errNotif === 'function') box.innerHTML = errNotif({ code: code || 'internal', message: msg, details: res || {} })
          else toast('Not given', msg, 'bad')
          var cel = document.getElementById('cit'); if (code === 'validation_failed' && cel) cel.classList.add('bad')
          return
        }
        delete giveKeys[tid + rid]
        var who = (typeof EMP === 'function' && EMP(rid) || {}).name || 'They'
        var waiting = res.status === 'pending_approval'
        return refresh().then(function () {
          toast(waiting ? 'Sent for sign-off' : 'Given',
            waiting ? who + '\'s award is above the policy threshold, so it is waiting for HR to sign it off.'
              : who + ' has been recognised, and it is charged to their department budget.', 'ok')
          go(waiting ? 'waiting' : 'home')
        })
      })
  }

  /* The page's render is `recount(); _render()`, and recount() rebuilds the
     demo lapse list and quarter — after anything run before render. So the
     files' figures are put back straight after it, every time. */
  var origRecount = window.recount
  if (typeof origRecount === 'function') {
    window.recount = function () {
      var out = origRecount.apply(this, arguments)
      try { apply() } catch (e) { if (window.console) console.error('[policy-data]', e) }
      return out
    }
  }

  var origRender = window.render
  window.render = function () {
    try { apply() } catch (e) { if (window.console) console.error('[policy-data]', e) }
    return origRender.apply(this, arguments)
  }

  window.POLICY_DATA = { apply: apply, refresh: refresh }
  // Loaded once the live adapter has seeded, so the first render already has the queue.
  var liveReady = (window.LIVE_BACKEND && window.LIVE_BACKEND.ready) || Promise.resolve()
  liveReady.then(load).then(function () { if (on() && typeof render === 'function' && typeof CTX !== 'undefined' && CTX) render() })
})()
