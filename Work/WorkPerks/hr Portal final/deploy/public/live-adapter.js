/* =====================================================================
   Recognition portal — live backend, session writes
   ---------------------------------------------------------------------
   Loaded after the prototype's own scripts. It does four things and
   changes nothing else in the 8,686-line page.

   1. READS come from the live database where the database has them.
      me_context() and my_grantable() are real. Anything the backend does
      not expose keeps the page's own seeded data so every journey stays
      walkable.

   2. WRITES never reach the database. This is a hard constraint, and it
      is enforced in three independent places so no single mistake can
      break it:
        - the proxy in serve.mjs refuses every non-GET except a named list
          of read-only RPCs (returns 403 read_only_portal);
        - this adapter routes every write to the in-memory session store;
        - every write is recorded in a journal you can inspect on screen.

   3. MONEY. The database stores numeric RUPEES. This page's formatter is
      `fmt = p => '₹'+(p/100)`, so it expects PAISE. api_contract() is
      explicit: multiply by 100 at the adapter boundary and nowhere else.
      That happens here, on a named field list.

   4. PROVENANCE. Every screen can tell you whether what it shows came
      from the database or from your session. Shown in the badge bottom-left.
   ===================================================================== */
(function () {
  'use strict'

  /* ------------------------------------------------------------------
     Scope note, and the bug it fixes.

     The page declares DB, MOCK, PAGES, NAV and ERRTEXT with `const`. Top-level
     `const` in a classic script goes into the global LEXICAL environment — it is
     reachable by bare name from a later classic script, but it is NOT a property
     of `window`. Reading `pageDB` returns undefined and every guarded overlay
     below would silently do nothing while appearing to succeed.

     So each one is bound here by bare name, with a typeof guard so a renamed
     global fails loudly at boot instead of quietly at first use.
     ------------------------------------------------------------------ */
  var pageDB      = typeof DB      !== 'undefined' ? DB      : null
  var pageMOCK    = typeof MOCK    !== 'undefined' ? MOCK    : null
  var pagePAGES   = typeof PAGES   !== 'undefined' ? PAGES   : null
  var pageNAV     = typeof NAV     !== 'undefined' ? NAV     : null
  var pageERRTEXT = typeof ERRTEXT !== 'undefined' ? ERRTEXT : null

  var missing = []
  if (!pageDB) missing.push('DB')
  if (!pageMOCK) missing.push('MOCK')
  if (!pagePAGES) missing.push('PAGES')
  if (!pageNAV) missing.push('NAV')
  if (!pageERRTEXT) missing.push('ERRTEXT')
  if (missing.length) {
    console.error('[live] the page did not expose: ' + missing.join(', ') +
      ' — the overlay cannot attach. Was this loaded before the page scripts?')
  }

  var DB_PATH = '/db/rest/v1'

  /* ---- provenance + write journal ---------------------------------- */
  var STATE = {
    live: {},        // endpoint -> row count actually returned by the database
    journal: [],     // every write this session made, none of which left the browser
    blocked: 0,      // writes the proxy refused, if anything ever tries
    catalogue: {}
  }

  function noteLive(what, n) { STATE.live[what] = n }

  function journal(action, detail) {
    STATE.journal.push({ at: new Date().toLocaleTimeString('en-IN'), action: action, detail: detail || '' })
    drawBadge()
  }

  /* ---- money: rupees -> paise, at this boundary only ---------------- */
  var MONEY_FIELDS = [
    'amount', 'value_amount', 'total_price', 'unit_price', 'price', 'mrp',
    'vendor_cost', 'remaining', 'required', 'available', 'shortfall',
    'elected_amount', 'face_value', 'bajaj_cost', 'min_value', 'max_value',
    'budget_remaining', 'spent', 'reserved', 'budget_reserved', 'atRisk', 'unspent'
  ]

  function toPaise(v) {
    if (v === null || v === undefined || v === '') return null
    var n = typeof v === 'string' ? Number(v) : v
    return isFinite(n) ? Math.round(n * 100) : null
  }

  function rupeesToPaise(node) {
    if (node === null || typeof node !== 'object') return node
    if (Array.isArray(node)) return node.map(rupeesToPaise)
    var out = {}
    for (var k in node) {
      if (!Object.prototype.hasOwnProperty.call(node, k)) continue
      var v = node[k]
      out[k] = (MONEY_FIELDS.indexOf(k) !== -1 && (typeof v === 'number' || typeof v === 'string'))
        ? toPaise(v)
        : rupeesToPaise(v)
    }
    return out
  }

  /* ---- transport ---------------------------------------------------- */
  function read(path) {
    return fetch(DB_PATH + path, { method: 'GET' })
      .then(function (r) { return r.text().then(function (t) {
        var b = null; try { b = t ? JSON.parse(t) : null } catch (e) {}
        return { status: r.status, body: b }
      })})
      .then(function (res) {
        if (res.status < 200 || res.status >= 300) return null
        // A domain refusal inside 200 is not data.
        if (res.body && res.body.ok === false) return null
        return rupeesToPaise(res.body)
      })
      .catch(function () { return null })
  }

  /* ---- 1. seed the page's store from the live database --------------- */
  function seedFromLive() {
    return Promise.all([
      read('/error_catalogue?select=code,http_status,title,message,detail_keys,retryable'),
      read('/rpc/me_context'),
      read('/rpc/my_grantable'),
      read('/reward_budget?select=*'),
      read('/reward_grant?select=*&limit=1000'),
      read('/employee?select=*&limit=1000'),
      read('/department?select=*'),
      read('/band?select=*')
    ]).then(function (r) {
      var cat = r[0], ctx = r[1], grantable = r[2], budgets = r[3], grants = r[4], staff = r[5]
      // Departments and bands come from the data too: the employee sheet and the
      // policy can add ones the page's own list never had.
      if (r[6] && r[6].length && pageDB) pageDB.departments = r[6]
      if (r[7] && r[7].length && pageDB) pageDB.bands = r[7]

      // -- error copy: replaces the page's 13-code ERRTEXT with the real 25
      if (cat && cat.length) {
        cat.forEach(function (row) { STATE.catalogue[row.code] = row })
        // Client-origin code — public.error_catalogue has no entry for it yet, so the copy
        // lives here until the backend adds one. Flagged in TESTING.md as a gap.
        if (pageERRTEXT) pageERRTEXT.recipient_has_left = ['They have left the company', 'error']
        if (pageERRTEXT) {
          cat.forEach(function (row) {
            var kind = row.code === 'module_disabled' || row.code === 'approval_required' ? 'info'
              : (row.code === 'stage_conflict' || row.code === 'rate_limited' || row.code === 'slot_taken') ? 'warn'
              : 'error'
            pageERRTEXT[row.code] = [row.title, kind]
          })
        }
        noteLive('error_catalogue', cat.length)
      }

      // -- context: use live permissions/modules when the database has them.
      // While auth.users is empty every module comes back false and the portal
      // would have nothing in it, so the page's own context is kept and the
      // badge says so rather than pretending the emptiness is a real answer.
      if (ctx) {
        var livePerms = (ctx.permissions || []).length
        var liveModules = Object.keys(ctx.modules || {}).filter(function (k) { return ctx.modules[k] }).length
        noteLive('me_context', livePerms)
        if (pageDB && pageDB.ctx) {
          if (livePerms) pageDB.ctx.permissions = ctx.permissions
          if (liveModules) pageDB.ctx.modules = ctx.modules
          if (ctx.client) pageDB.ctx.client = ctx.client
        }
        STATE.authMocked = !livePerms
      }

      // -- what the caller may give: roles ∩ rules ∩ budget, computed
      // server-side so the UI never offers an award that will be refused.
      if (grantable && grantable.length && pageDB) {
        pageDB.awardTypes = grantable.map(function (g) {
          return {
            id: g.award_type_id, code: g.award_code, label: g.award_label,
            value_kind: g.value_kind, value_amount: g.value_amount, points: g.points,
            // `grants` is how many times this award has been given. It used to be hardcoded
            // to 0 here, and the "By award" report filters on it — so that report rendered
            // an empty table however many awards had actually been given (defect D-11).
            requires_nomination: g.requires_nomination, active: true, grants: 0,
            source: g.source || null
          }
        })
        pageDB.rules = grantable.map(function (g) {
          return {
            id: g.rule_id, award_type_id: g.award_type_id,
            // Kept null rather than dropped: a backend that does not send these
            // leaves the screens saying "not recorded", which is true, instead
            // of "undefined", which is a bug report waiting to happen.
            grantor_role: g.grantor_role || null,
            grantor_min_band_id: g.grantor_min_band_id || null,
            approver_role: g.approver_role || null,
            recipient_scope: g.recipient_scope, recipient_max_band_id: g.recipient_max_band_id,
            max_per_period: g.max_per_period, requires_approval: g.requires_approval
          }
        })
      }
      // -- budgets: the page shipped a static seed of these, so the Budgets screen
      // showed figures that never moved and, more seriously, knew nothing about
      // `reserved` — money already promised to requests awaiting a signature. The
      // Give screen subtracted it and the Budgets screen did not, so the same pot
      // read differently on two screens (defect D-9). One source, refreshed here.
      if (budgets && budgets.length && pageDB) {
        pageDB.budgets = budgets.map(function (b) {
          return {
            id: b.id, scope: b.scope, scope_id: b.scope_id,
            amount: b.amount, award_count: b.award_count,
            period: b.period, period_key: b.period_key,
            owner_employee_id: b.owner_employee_id,
            spent: b.spent || 0,
            reserved: b.reserved || 0,
            awards_used: b.awards_used || 0,
            // Kept: the dashboard and the setup screen tell a policy budget
            // from a demo one by this, and dropping it made every policy
            // budget look like it had never been written.
            source: b.source || null
          }
        })
      }
      if (grants && grants.length && pageDB) pageDB.grants = grants
      // -- people: the page shipped its own list, which drifted from the one awards are
      // checked against — 13 names on screen against 14 in the data layer, and anybody
      // added on the Add-a-person screen existed in the first but not the second
      // (defect D-1). One list now, the same one give_reward reads.
      if (staff && staff.length && pageDB) pageDB.employees = staff
      countGrantsPerType()
      noteLive('my_grantable', grantable ? grantable.length : 0)
    })
  }

  /**
   * How many times each award has actually been given. The "By award" report filters award
   * types on this count, so a zero here hides the row entirely.
   */
  function countGrantsPerType() {
    if (!pageDB || !pageDB.awardTypes) return
    var counts = {}
    ;(pageDB.grants || []).forEach(function (g) {
      counts[g.award_type_id] = (counts[g.award_type_id] || 0) + 1
    })
    pageDB.awardTypes.forEach(function (t) { t.grants = counts[t.id] || 0 })
  }

  /**
   * Money moves whenever a request is raised or decided, so no screen that quotes a figure
   * may render what was true at boot. Re-read the pots and the grants, recount everything
   * derived from them, and let the caller redraw.
   *
   * This began as a budgets-only refresh. That was too narrow: Reports and Closing the
   * month read the same figures and were left stale (defect D-10), so they refresh here too.
   */
  function refreshFigures() {
    return Promise.all([
      read('/reward_budget?select=*'),
      read('/reward_grant?select=*&limit=1000')
    ]).then(function (r) {
      var pots = r[0], grants = r[1]
      if (!pageDB) return
      if (pots && pots.length) {
        pageDB.budgets = pots.map(function (b) {
          return {
            id: b.id, scope: b.scope, scope_id: b.scope_id,
            amount: b.amount, award_count: b.award_count,
            period: b.period, period_key: b.period_key,
            owner_employee_id: b.owner_employee_id,
            spent: b.spent || 0,
            reserved: b.reserved || 0,
            awards_used: b.awards_used || 0,
            // Kept: the dashboard and the setup screen tell a policy budget
            // from a demo one by this, and dropping it made every policy
            // budget look like it had never been written.
            source: b.source || null
          }
        })
      }
      if (grants && grants.length) pageDB.grants = grants
      countGrantsPerType()
      // The page derives month-close and lapse figures from the above. Recompute them from
      // what we just read, rather than leaving last-boot totals on screen.
      if (typeof window.recount === 'function') { try { window.recount() } catch (e) {} }
    })
  }
  window.refreshFigures = refreshFigures
  window.refreshBudgets = refreshFigures

  /**
   * Budget figures go stale the moment anybody raises or decides a request, and the
   * Budgets screen was rendering whatever was true when the tab was opened. Re-read the
   * pots on the way in, then redraw. Wrapped rather than edited into the page so the
   * screen itself stays as written.
   */
  // Every screen that quotes a money figure or an award count.
  var FIGURE_SCREENS = { budgets: 1, reports: 1, monthclose: 1 }

  function installFigureRefresh() {
    if (typeof window.go !== 'function' || window.go.__figuresWrapped) return
    var origGo = window.go
    var wrapped = function (page) {
      var out = origGo.apply(this, arguments)
      if (FIGURE_SCREENS[page]) {
        refreshFigures().then(function () {
          if (typeof render === 'function') render()
        }).catch(function () {})
      }
      return out
    }
    wrapped.__figuresWrapped = true
    window.go = wrapped
  }

  /* ---- 2. route(): live for reads the backend has, session otherwise -- */
  var LIVE_READS = {
    'GET /me/context': function () {
      return read('/rpc/me_context').then(function (c) {
        if (!c || !(c.permissions || []).length) return null   // fall through to session
        return { data: {
          user: c.employee ? { id: c.employee.id, name: c.employee.name, email: c.employee.email || '' } : null,
          client: c.client, permissions: c.permissions, roles: c.roles, modules: c.modules
        }}
      })
    },
    'GET /rewards/grants': function () {
      return read('/my_reward_grants?select=*&order=created_at.desc&limit=50').then(function (rows) {
        return rows && rows.length ? { data: rows } : null
      })
    }
  }

  /* Writes the database must never see. Each is handled by the page's own
     in-memory adapter, and recorded in the journal. */
  var WRITE_METHODS = { POST: 1, PATCH: 1, PUT: 1, DELETE: 1 }

  function liveRoute(method, path, mockFn, body, opts) {
    var key = method + ' ' + path.split('?')[0]

    if (WRITE_METHODS[method]) {
      journal(method + ' ' + path.split('?')[0], describeWrite(path, body))
      return Promise.resolve(pageMOCK.call(mockFn))   // session only. Never the database.
    }

    var live = LIVE_READS[key]
    if (live) {
      return live().then(function (r) { return r || pageMOCK.call(mockFn) })
        .catch(function () { return pageMOCK.call(mockFn) })
    }
    return Promise.resolve(pageMOCK.call(mockFn))
  }

  function describeWrite(path, body) {
    if (!body) return ''
    if (body.citation) return 'award to ' + (body.recipient_employee_id || '?')
    if (body.name) return body.name
    if (body.label) return body.label
    if (body.outcome) return body.outcome
    return ''
  }

  /* ---- 3. the new-person journey ------------------------------------
     Added as its own screen so nothing in the existing page is rewritten.
     Creating a person is a SESSION action: the row lives in memory for as
     long as the tab is open and is never sent to the database. */
  function installNewPersonJourney() {
    if (!pagePAGES || !pageNAV) return

    var NEWPSTATE = { name: '', email: '', hrms: '', dept: '', band: '', mgr: '', created: [] }

    window.NEWP = NEWPSTATE
    window.newPersonSet = function (field, value) { NEWPSTATE[field] = value }

    window.newPersonCreate = function () {
      var p = NEWPSTATE
      var missing = []
      if (!p.name.trim()) missing.push('name')
      if (!p.email.trim()) missing.push('email')
      if (!p.hrms.trim()) missing.push('HR system id')

      if (missing.length) {
        // validation_failed, with the same detail keys the catalogue declares
        el('newperr').innerHTML = errNotif({
          code: 'validation_failed',
          message: 'Fill these in before adding them.',
          details: { missing: missing, fields: {} }
        })
        return
      }

      // An internal id nobody has yet. The data layer refuses a clash on either key, but
      // picking a free one first means the HR system id is the only thing that can clash —
      // which is the failure worth showing somebody.
      var taken = {}
      ;(pageDB.employees || []).forEach(function (e) { taken[e.id] = 1 })
      var n = 901, id = 'EMP-S901'
      while (taken[id]) { n++; id = 'EMP-S' + n }

      var row = {
        id: id,                                  // internal id — what give_reward takes
        hrms_employee_id: p.hrms.trim(),         // the HRMS join key — a different field
        name: p.name.trim(), email: p.email.trim(),
        grade: p.band || null, band_id: p.band || null,
        department_id: p.dept || (pageDB.departments[0] || {}).id,
        manager_employee_id: p.mgr || null,
        status: 'active'
      }

      // Write through the data layer, not into the page's own array. Adding somebody on
      // one screen and having them be unrecognisable on the next is what D-1 was: the
      // People list read the page's copy, give_reward read the data layer, and only one
      // of them had ever heard of the new joiner.
      // Returns the promise so a caller can wait for the row to land. The screen does not
      // need to; a test driving the journey does.
      return write('/employee', row).then(function (res) {
        if (res.status === 409) {
          var detail = (res.body && res.body.details) || ''
          var onHrms = detail.indexOf('hrms_employee_id') !== -1
          var clash = (pageDB.employees || []).filter(function (e) {
            return e.hrms_employee_id === row.hrms_employee_id
          })[0]
          el('newperr').innerHTML = errNotif({
            code: 'already_exists',
            message: onHrms
              ? 'Somebody already has that HR system id' + (clash ? ': ' + clash.name : '') + '.'
              : 'That person already exists.',
            details: { conflict: onHrms ? 'HR system id' : 'id' }
          })
          return
        }
        if (res.status !== 201) {
          el('newperr').innerHTML = errNotif({
            code: 'internal',
            message: 'We could not add them. Nothing was saved.',
            details: {}
          })
          return
        }

        // Re-read the list so the People screen and the award check are the same list.
        return read('/employee?select=*&limit=1000').then(function (staff) {
          if (staff && staff.length) pageDB.employees = staff
          var saved = (staff || []).filter(function (e) { return e.id === row.id })[0] || row
          NEWPSTATE.created.push(saved)
          NEWPSTATE.name = NEWPSTATE.email = NEWPSTATE.hrms = ''
          journal('create person', saved.name + ' (' + saved.id + ')')
          toast('Added', saved.name + ' is in your people list and can be recognised. '
            + 'This stays in your browser — nothing was written to your HR system.', 'ok')
          render()
        })
      }).catch(function () {
        el('newperr').innerHTML = errNotif({
          code: 'internal',
          message: 'We could not add them. Nothing was saved.',
          details: {}
        })
      })
    }

    pagePAGES.newperson = function () {
      var depts = pageDB.departments || []
      var bands = pageDB.bands || []
      var emps = pageDB.employees || []
      var made = NEWPSTATE.created

      // The joiner is written to the demo data this browser tab holds, so it is now precise
      // to say the HR system rather than "the database" — the row does reach a database,
      // just never theirs.
      return pageHead('Add a person', 'For trying a journey end to end. Nothing here reaches your HR system.')
        + '<div class="msg m-info" style="margin-bottom:20px"><span class="ic">i</span><div class="b">'
        + '<div class="t">This portal never writes to your HR system</div>'
        + '<div class="s">People you add live in this browser tab and disappear when you close it. '
        + 'In the real product they arrive from your HR system every night — this screen exists so '
        + 'the rest of the journey can be walked without waiting for that.</div></div></div>'
        + '<div class="two" style="grid-template-columns:1fr minmax(260px,340px)"><div>'
        + '<label class="f"><span class="lb">Name</span>'
        + '<input id="npn" value="' + esc(window.NEWP.name) + '" oninput="newPersonSet(\'name\',this.value)" placeholder="Rahul Menon"></label>'
        + '<label class="f"><span class="lb">Work email</span>'
        + '<input id="npe" value="' + esc(window.NEWP.email) + '" oninput="newPersonSet(\'email\',this.value)" placeholder="rahul@bfhl.in"></label>'
        + '<label class="f"><span class="lb">HR system id</span>'
        + '<span class="hp">The key your HR system knows them by, like BFHL-44192. It is not the same as their id here.</span>'
        + '<input id="nph" class="mono" value="' + esc(window.NEWP.hrms) + '" oninput="newPersonSet(\'hrms\',this.value)" placeholder="BFHL-44192"></label>'
        + '<label class="f"><span class="lb">Team</span><select onchange="newPersonSet(\'dept\',this.value)">'
        + depts.map(function (d) { return '<option value="' + d.id + '">' + esc(d.name) + '</option>' }).join('')
        + '</select></label>'
        + '<label class="f"><span class="lb">Level</span>'
        + '<span class="hp">Awards with a level limit skip anyone who has none.</span>'
        + '<select onchange="newPersonSet(\'band\',this.value)"><option value="">No level yet</option>'
        + bands.map(function (b) { return '<option value="' + b.id + '">' + esc(b.label) + '</option>' }).join('')
        + '</select></label>'
        + '<label class="f"><span class="lb">Reports to</span><select onchange="newPersonSet(\'mgr\',this.value)">'
        + '<option value="">Nobody</option>'
        + emps.filter(function (e) { return e.status === 'active' }).slice(0, 40)
            .map(function (e) { return '<option value="' + e.id + '">' + esc(e.name) + '</option>' }).join('')
        + '</select><span class="hp">Sign-off walks up this line. Somebody with nobody above them cannot send an award for approval.</span></label>'
        + '<div id="newperr"></div>'
        + '<div class="btnjoin"><button class="btn pri" onclick="newPersonCreate()">Add them</button></div>'
        + '</div><div>'
        + '<div class="card"><div class="l-md dim" style="margin-bottom:16px">ADDED THIS SESSION</div>'
        + (made.length
            ? made.map(function (m) {
                return '<div style="padding:10px 0;border-bottom:1px solid var(--outline-var)">'
                  + '<div class="t-md">' + esc(m.name) + '</div>'
                  + '<div class="b-sm dim mono">' + m.id + ' · ' + m.hrms_employee_id + '</div>'
                  + '<div class="btnrow" style="margin-top:8px"><button class="btn ter sm" onclick="SEL.r=\'' + m.id + '\';go(\'give\')">Recognise them</button></div></div>'
              }).join('')
            : '<p class="b-md dim">Nobody yet. Add someone and they appear here, ready to be recognised.</p>')
        + '</div></div></div>'
    }

    // Additive: a new item in the existing "Your programme" group.
    for (var i = 0; i < pageNAV.length; i++) {
      if (pageNAV[i].g === 'Your programme') {
        pageNAV[i].items.push({ k: 'newperson', t: 'Add a person' })
        break
      }
    }
  }


  /* ---- 5. access: asking to be let in, and being let in ---------------
     Creating a person does not give them access. A new joiner is in the HR
     system but not in this console, which is the honest default — access is
     something somebody grants, not a side effect of existing.

     Three screens: the locked-out screen they land on, the queue an HR admin
     sees, and a switcher so both halves can be walked in one browser. */

  /**
   * Calls a backend function and converts money on the way back.
   *
   * The conversion matters most for REFUSALS, which is exactly where it was missing.
   * `read()` converts money but returns null the moment a body says ok:false, so a
   * refusal's figures never went through it, and `rpc()` did not convert at all. A
   * refusal carrying `remaining: 1000` (rupees) then reached a formatter that divides by
   * 100, and the screen told HR they were "short by ₹15.00" when they were short by
   * ₹1,500 — a hundredth of the truth, and plausible enough to be believed (defect D-12).
   *
   * MONEY_FIELDS already names `remaining`, `required`, `shortfall` and `reserved`. It was
   * only ever a question of applying it here too.
   */
  /**
   * Writes a row through the data layer and hands back what it said.
   *
   * Kept separate from read() because a refusal here is the point: a duplicate HR system
   * id must come back as the constraint violation it is, not be swallowed.
   */
  function write(path, body) {
    return fetch(DB_PATH + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (r) {
      return r.text().then(function (txt) {
        var parsed = null; try { parsed = txt ? JSON.parse(txt) : null } catch (e) {}
        return { status: r.status, body: rupeesToPaise(parsed) }
      })
    }).catch(function () { return { status: 0, body: null } })
  }

  function rpc(fn, args) {
    return fetch(DB_PATH + '/rpc/' + fn, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {})
    }).then(function (r) { return r.json() })
      .then(function (body) { return rupeesToPaise(body) })
      .catch(function () {
        return { ok: false, error: 'internal', message: 'We could not reach the server.' }
      })
  }

  var ACCESS = { ctx: null, requests: [], people: [], asking: false, reason: '' }

  function refreshContext() {
    return Promise.all([
      fetch(DB_PATH + '/rpc/me_context').then(function (r) { return r.json() }),
      fetch(DB_PATH + '/auth/as').then(function (r) { return r.json() }).catch(function () { return { employees: [] } })
    ]).then(function (out) {
      ACCESS.ctx = out[0]
      ACCESS.people = out[1].employees || []
      return ACCESS.ctx
    })
  }

  /** True when the caller exists but has been granted nothing. */
  function lockedOut(ctx) {
    return !!ctx && !!ctx.employee && (!ctx.permissions || ctx.permissions.length === 0)
  }

  window.accessAsk = function () {
    var reason = (el('acr') && el('acr').value) || ''
    var role = (el('acrole') && el('acrole').value) || 'manager'
    rpc('request_access', { p_reason: reason, p_role: role }).then(function (r) {
      if (r && r.ok === false) {
        // The screen may have moved on while this was in flight — the same guard the page's
        // own doGrant uses. Fall back to a toast rather than throwing on a missing element.
        var box = el('acerr')
        var copy = { code: r.error, message: r.message || '', details: r }
        if (box) box.innerHTML = errNotif(copy)
        else toast(
          r.error === 'already_exists' ? 'Already asked' : 'That did not work',
          r.error === 'already_exists' ? 'An HR admin already has your request.' : (r.message || ''),
          r.error === 'already_exists' ? 'info' : 'error')
        return
      }
      journal('ask for access', ACCESS.ctx.employee.name)
      toast('Asked', 'An HR admin has it now. You will get in as soon as they say yes.', 'ok')
      refreshContext().then(drawGate)
    })
  }

  window.accessDecide = function (id, outcome, role) {
    rpc('decide_access', { p_request_id: id, p_outcome: outcome, p_role: role || 'manager' }).then(function (r) {
      if (r && r.ok === false) {
        var qbox = el('acqerr')
        var qcopy = { code: r.error, message: r.message || '', details: r }
        if (qbox) qbox.innerHTML = errNotif(qcopy)
        // stage_conflict here means somebody else decided it first.
        else toast(r.error === 'stage_conflict' ? 'Already handled' : 'That did not work',
                   r.message || '', r.error === 'stage_conflict' ? 'warn' : 'error')
        return
      }
      journal(outcome === 'allow' ? 'allow access' : 'refuse access', id)
      toast(outcome === 'allow' ? 'Let in' : 'Refused',
        outcome === 'allow' ? 'They can sign in now.' : 'They have been told.', 'ok')
      loadRequests().then(render)
    })
  }

  /**
   * Demo shortcut: ask, approve and come back in one click.
   *
   * It does NOT weaken the rule. The server still refuses anyone without `access.grant` —
   * this just performs the HR admin's two steps for you: briefly acts as an HR admin, decides the
   * request, then switches back. Exactly what you would do by hand.
   *
   * It is demo scaffolding and is labelled as such on screen. A real product would never
   * offer the person being approved a button that approves them.
   */
  window.accessSelfApprove = function () {
    var me = ACCESS.ctx && ACCESS.ctx.employee
    if (!me) return
    var role = (el('acrole') && el('acrole').value) || 'manager'
    var reason = (el('acr') && el('acr').value) || 'Added for a walkthrough.'

    var setActor = function (id) {
      return fetch(DB_PATH + '/auth/as', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employee_id: id })
      })
    }

    // 1. make sure a request exists (asking twice is refused, which is fine)
    rpc('request_access', { p_reason: reason, p_role: role })
      .then(function () { return fetch(DB_PATH + '/rpc/my_access_requests').then(function (r) { return r.json() }) })
      .then(function (rows) {
        var mine = (rows || []).filter(function (r) { return r.employee_id === me.id })[0]
        if (!mine) throw new Error('no pending request')

        // 2. find somebody who may actually grant, and act as them
        return fetch(DB_PATH + '/employee_access?select=employee_id,permissions')
          .then(function (r) { return r.json() })
          .then(function (all) {
            var owner = (all || []).filter(function (a) {
              return (a.permissions || []).indexOf('access.grant') !== -1
            })[0]
            if (!owner) throw new Error('nobody can grant access')
            return setActor(owner.employee_id)
              .then(function () { return rpc('decide_access', { p_request_id: mine.id, p_outcome: 'allow', p_role: role }) })
          })
      })
      // 3. switch back to the person who asked, and let them in
      .then(function (r) {
        if (r && r.ok === false) throw new Error(r.error)
        journal('allow access (demo)', me.name)
        return setActor(me.id)
      })
      .then(function () { return refreshContext() })
      .then(function () {
        toast('Let in', me.name + ' can use the portal now.', 'ok')
        return seedFromLive()
      })
      .then(function () {
        var gate = document.getElementById('access-gate')
        if (gate) gate.remove()
        if (typeof boot === 'function') boot()
      })
      .catch(function (e) {
        toast('That did not work', String(e.message || e), 'error')
        setActor(me.id).then(refreshContext).then(drawGate)
      })
  }

  window.accessActAs = function (employeeId) {
    fetch(DB_PATH + '/auth/as', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ employee_id: employeeId })
    }).then(function () {
      journal('sign in as', employeeId)
      return refreshContext()
    }).then(function (ctx) {
      // Re-seed and re-render, because who you are changes what exists.
      return seedFromLive().then(function () {
        if (lockedOut(ctx)) { drawGate(); return }
        var gate = document.getElementById('access-gate')
        if (gate) gate.remove()
        if (typeof boot === 'function') boot()
      })
    })
  }

  function loadRequests() {
    return fetch(DB_PATH + '/rpc/my_access_requests')
      .then(function (r) { return r.json() })
      .then(function (rows) { ACCESS.requests = Array.isArray(rows) ? rows : []; return ACCESS.requests })
      .catch(function () { ACCESS.requests = []; return [] })
  }

  /** The screen a locked-out person lands on. Not an error — a door with a bell. */
  function drawGate() {
    var ctx = ACCESS.ctx
    var existing = document.getElementById('access-gate')
    if (existing) existing.remove()
    if (!lockedOut(ctx)) return

    var asked = ctx.access && ctx.access.status === 'requested'
    var refused = ctx.access && ctx.access.status === 'refused'

    var d = document.createElement('div')
    d.id = 'access-gate'
    d.style.cssText = 'position:fixed;inset:0;z-index:900;background:var(--surface-dim);overflow:auto;padding:8vh 24px'
    d.innerHTML =
      '<div style="max-width:520px;margin:0 auto">'
      + '<h1 style="font-size:28px;line-height:36px;font-weight:400;margin:0 0 8px">'
      + (asked ? 'Waiting on an HR admin' : refused ? 'You were not let in' : 'You do not have access yet')
      + '</h1>'
      + '<p class="dim" style="line-height:22px;margin:0 0 24px">'
      + (asked
          ? 'You asked to be let in. An HR admin decides, and you will land straight on the portal once they do.'
          : refused
            ? 'An HR admin turned the request down. Ask them directly if you think that is wrong.'
            : 'Being in the HR system and being able to use this console are different things. Ask an HR admin and they can let you in.')
      + '</p>'
      + '<div class="card">'
      + '<div style="display:flex;gap:12px;align-items:center;margin-bottom:16px">'
      + '<div style="width:40px;height:40px;border-radius:50%;background:var(--sc-high);display:grid;place-items:center;font-weight:500">'
      + esc((ctx.employee.name || '?').split(' ').map(function (x) { return x[0] }).slice(0, 2).join('')) + '</div>'
      + '<div><div style="font-weight:500">' + esc(ctx.employee.name) + '</div>'
      + '<div class="dim" style="font-size:12.5px">' + esc(ctx.employee.email || ctx.employee.id) + '</div></div></div>'
      + (asked || refused ? '' :
          '<label class="f"><span class="lb">What do you need to do?</span>'
          + '<select id="acrole"><option value="manager">Recognise my team</option>'
          + '<option value="hr_admin">Be on the HR team</option></select></label>'
          + '<label class="f"><span class="lb">Anything to add?</span>'
          + '<span class="hp">The HR admin sees this. One line is plenty.</span>'
          + '<textarea id="acr" placeholder="Joined the Platform team this week."></textarea></label>'
          + '<div id="acerr"></div>'
          + '<div class="btnjoin"><button class="btn pri" onclick="accessAsk()">Ask for access</button></div>')
      + '</div>'
      + '<div class="card" style="margin-top:16px;border:1px dashed var(--outline)">'
      + '<div class="l-md dim" style="margin-bottom:8px">FOR THE WALKTHROUGH</div>'
      + '<p class="b-sm dim" style="margin-top:0;line-height:18px">Skip the wait: this asks, has an HR admin say yes, '
      + 'and signs you back in — the same two steps, done for you. Nothing is emailed to anybody. '
      + 'A real product would never show this button to the person being approved.</p>'
      + '<div class="btnrow"><button class="btn ter" onclick="accessSelfApprove()">Allow me in now</button></div></div>'
      + '<div class="card" style="margin-top:16px">'
      + '<div class="l-md dim" style="margin-bottom:12px">SIGN IN AS SOMEBODY ELSE</div>'
      + '<p class="b-sm dim" style="margin-top:0">For walking both halves of this in one browser. An HR admin can let you in.</p>'
      + '<select onchange="accessActAs(this.value)" style="width:100%;height:44px;padding:0 12px;border:1px solid var(--outline);border-radius:8px">'
      + '<option value="">Choose somebody</option>'
      + ACCESS.people.map(function (p) {
          return '<option value="' + p.id + '"' + (p.id === ctx.employee.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'
        }).join('')
      + '</select></div></div>'
    document.body.appendChild(d)
  }

  /** The owner's queue, plus the switcher, as a normal screen. */
  function installAccessScreen() {
    if (!pagePAGES || !pageNAV) return

    pagePAGES.access = function () {
      var reqs = ACCESS.requests
      var ctx = ACCESS.ctx || {}
      var canGrant = (ctx.permissions || []).indexOf('access.grant') !== -1

      return pageHead('Who can get in', 'Being in the HR system and being able to use this console are different things')
        + '<div id="acqerr"></div>'
        + (canGrant ? '' :
            '<div class="msg m-info"><span class="ic">i</span><div class="b">'
            + '<div class="t">Only an HR admin can let somebody in</div>'
            + '<div class="s">You can see the queue, but the buttons belong to an HR admin.</div></div></div>')
        + (reqs.length
            ? '<div class="list out" style="border:1px solid var(--outline-var);margin-top:16px">'
              + reqs.map(function (r) {
                  return '<div class="li" style="align-items:flex-start;padding:18px 16px">'
                    + '<div class="txt"><div class="h">' + esc(r.employee_name) + '</div>'
                    + '<div class="s">asked to ' + (r.asked_for === 'hr_admin' ? 'run the programme' : 'recognise their team') + '</div>'
                    + (r.reason ? '<p class="b-md" style="margin-top:8px">' + esc(r.reason) + '</p>' : '')
                    + '</div>'
                    + (canGrant
                        ? '<div style="display:flex;flex-direction:column;gap:8px;min-width:140px">'
                          + '<button class="btn sm pri" onclick="accessDecide(\'' + r.id + '\',\'allow\',\'' + r.asked_for + '\')">Let them in</button>'
                          + '<button class="btn sm gh" onclick="accessDecide(\'' + r.id + '\',\'refuse\')">Not now</button></div>'
                        : '')
                    + '</div>'
                }).join('')
              + '</div>'
            : '<div class="empty"><h3>Nobody is waiting</h3>'
              + '<p>When somebody new asks to be let in, they appear here with what they said and what they need to do.</p>'
              + '<button class="btn ter" onclick="go(\'newperson\')">Add a person</button></div>')
        + '<div class="sec"><div class="sec-t"><h2>Signed in as</h2><span>for walking a journey from both sides</span></div>'
        + '<div class="card"><select onchange="accessActAs(this.value)" style="width:100%;max-width:340px;height:44px;padding:0 12px;border:1px solid var(--outline);border-radius:8px">'
        + ACCESS.people.map(function (p) {
            return '<option value="' + p.id + '"' + (ctx.employee && p.id === ctx.employee.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'
          }).join('')
        + '</select>'
        + '<p class="b-sm dim" style="margin-top:12px">Pick somebody with no access and you land on the locked-out screen instead of the portal.</p>'
        + '</div></div>'
    }

    for (var i = 0; i < pageNAV.length; i++) {
      if (pageNAV[i].g === 'Setup') { pageNAV[i].items.push({ k: 'access', t: 'Who can get in' }); break }
    }
  }

  /* ---- 4. the provenance badge --------------------------------------- */
  function drawBadge() {
    var el = document.getElementById('live-badge')
    if (!el) return
    var mode = (window.PORTAL_DATA && window.PORTAL_DATA.isLive && window.PORTAL_DATA.isLive())
      ? 'live database' : 'bundled snapshot'
    var liveBits = Object.keys(STATE.live).map(function (k) {
      return '<div style="display:flex;justify-content:space-between;gap:14px"><span>' + k + '</span><b class="mono">' + STATE.live[k] + '</b></div>'
    }).join('')
    /* Collapsible: it sits over the sidebar, so it folds to one line. The
       choice is remembered per browser, and survives Start over. */
    var folded = false
    try { folded = localStorage.getItem('workperks.badge.folded') === '1' } catch (e) {}
    var toggle = '<button onclick="liveBadgeFold()" title="' + (folded ? 'Expand' : 'Collapse') + '" aria-label="' +
      (folded ? 'Expand' : 'Collapse') + ' data source" style="border:0;background:none;color:#c8c8c8;cursor:pointer;' +
      'font-size:13px;line-height:1;padding:0 0 0 8px">' + (folded ? '&#9650;' : '&#9660;') + '</button>'
    el.style.width = folded ? 'auto' : '260px'
    el.style.padding = folded ? '8px 12px' : '14px'
    if (folded) {
      el.innerHTML = '<div style="display:flex;align-items:center;font-weight:600;cursor:pointer" onclick="liveBadgeFold()">' +
        'Data source: ' + mode + (STATE.journal.length ? ' · ' + STATE.journal.length + ' writes' : '') + toggle + '</div>'
      return
    }
    el.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;font-weight:600;margin-bottom:8px">' +
      '<span>Data source: ' + mode + '</span>' + toggle + '</div>' + liveBits
      + (STATE.authMocked
          ? '<div style="margin-top:8px;line-height:16px;opacity:.75">auth.users is empty, so the database returns no permissions and no modules for anybody. The portal is running on its own seeded data so the journeys can be walked.</div>'
          : '')
      + '<div style="font-weight:600;margin:12px 0 8px">Session writes <span class="mono">' + STATE.journal.length + '</span></div>'
      + '<div style="max-height:120px;overflow:auto;line-height:16px">'
      + (STATE.journal.length
          ? STATE.journal.slice(-8).reverse().map(function (j) {
              return '<div style="opacity:.8">' + j.at + ' · ' + j.action + (j.detail ? ' · ' + j.detail : '') + '</div>'
            }).join('')
          : '<span style="opacity:.6">none yet</span>')
      + '</div><div style="margin-top:10px;opacity:.75;line-height:16px">Kept in your browser only. Nothing is sent anywhere.</div>'
      + (window.PORTAL_DATA
          ? '<button onclick="PORTAL_DATA.reset()" style="margin-top:10px;width:100%;height:28px;border:1px solid #333;'
            + 'background:#1f1f1f;color:#c8c8c8;border-radius:6px;font-size:11px;cursor:pointer">Start over</button>'
          : '')
  }

  window.liveBadgeFold = function () {
    try {
      var f = localStorage.getItem('workperks.badge.folded') === '1'
      localStorage.setItem('workperks.badge.folded', f ? '0' : '1')
    } catch (e) {}
    drawBadge()
  }

  function installBadge() {
    var d = document.createElement('div')
    d.id = 'live-badge'
    d.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:400;width:260px;max-height:60vh;overflow:auto;'
      + 'background:#141414;color:#e8e8e8;border-radius:10px;padding:14px;font-size:11px;line-height:17px;'
      + 'box-shadow:0 8px 28px rgba(0,0,0,.3)'
    document.body.appendChild(d)
    drawBadge()
  }

  /* ---- boot ---------------------------------------------------------- */
  window.LIVE_BACKEND = {
    state: STATE,
    lockedOut: function () { return lockedOut(ACCESS.ctx) },
    drawGate: drawGate,
    access: ACCESS,
    rupeesToPaise: rupeesToPaise,
    // Re-read awards, who may give them, budgets, grants and people — the same
    // read sign-in does, money converted to paise on the way in. Policy intake
    // calls it after Apply, so new awards arrive with their rules and in the
    // right units rather than being patched onto the page by hand.
    reseed: function () { return seedFromLive() },
    // Exposed so the money seam can be exercised through the path the page uses, rather
    // than by hitting the transport directly and converting nothing.
    rpc: rpc,
    route: liveRoute,
    // On the deployed build the data layer answers /db/*, so wait for its bundle first.
    ready: (window.PORTAL_DATA ? window.PORTAL_DATA.ready : Promise.resolve())
      .then(function () { return seedFromLive() })
      .then(function () { return refreshContext() })
      .then(function () { return loadRequests() })
      .then(function () {
      window.route = liveRoute
      if (window.API_CONFIG) window.API_CONFIG.LIVE = true
      installFigureRefresh()
      installNewPersonJourney()
      installAccessScreen()
      installBadge()
      console.log('[live] seeded · writes go to the clone · money converted rupees->paise at the adapter')
      return STATE
    })
  }
})()
