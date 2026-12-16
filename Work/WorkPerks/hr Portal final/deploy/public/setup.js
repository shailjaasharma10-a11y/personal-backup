/* ============================================================================
   First run — the three files that turn an empty portal into a company.

       1. the employee sheet        who works here
       2. the recognition policy    what may be given, and from whose budget
       3. the flexi band grid       what each grade is funded

   Order matters and the screen enforces it by reading, not by locking: a
   policy that names a department budget is meaningless before anybody is in
   that department, and a band grid funds bands nobody is on. Each step shows
   what is actually in the portal now, so "done" is a fact rather than a
   checkbox somebody ticked.

   Same line as policy intake: reading a file is instant, writing is a
   decision. The sheet is parsed, mapped and checked on screen, and not one
   row is written until Import is pressed.
   ========================================================================== */
(function () {
  'use strict'

  if (typeof DB === 'undefined' || typeof PAGES === 'undefined' || typeof NAV === 'undefined') return

  var S = { name: '', ready: [], bad: [], same: [], busy: false, err: '', done: null, replace: false }
  var MARK = 'workperks.setup.v1'

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] }) }

  function marks() {
    try { return JSON.parse(localStorage.getItem(MARK) || '{}') } catch (e) { return {} }
  }
  function mark(k, v) {
    try { var m = marks(); m[k] = v; localStorage.setItem(MARK, JSON.stringify(m)) } catch (e) {}
  }

  /* ---- reading the sheet --------------------------------------------------
     A hand-rolled CSV reader, for the same reason the PDF reader is hand-
     rolled: the portal loads nothing from a CDN. This handles what an HRMS
     export actually contains — quoted fields, commas and doubled quotes
     inside them, CRLF line endings, and a trailing newline. It does not
     handle a quoted field containing a newline, and says so rather than
     mangling the row. */
  function parseCsv(text) {
    var rows = [], row = [], field = '', quoted = false, i = 0
    text = String(text).replace(/^﻿/, '')        // Excel writes a BOM
    while (i < text.length) {
      var c = text.charAt(i)
      if (quoted) {
        if (c === '"') {
          if (text.charAt(i + 1) === '"') { field += '"'; i += 2; continue }
          quoted = false; i++; continue
        }
        field += c; i++; continue
      }
      if (c === '"') { quoted = true; i++; continue }
      if (c === ',') { row.push(field); field = ''; i++; continue }
      if (c === '\r') { i++; continue }
      if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; i++; continue }
      field += c; i++
    }
    if (field.length || row.length) { row.push(field); rows.push(row) }
    return rows.filter(function (r) { return r.some(function (x) { return String(x).trim() }) })
  }

  /* Column names vary by HRMS. These are the ones this portal needs, each with
     the spellings seen in the wild; anything else in the file is ignored. */
  var COLS = {
    employee_id: ['employee_id', 'employee id', 'emp id', 'empid', 'staff id'],
    name: ['employee_name', 'name', 'full name', 'employee name'],
    email: ['work_email', 'email', 'work email', 'official email', 'email id'],
    department: ['department', 'dept', 'department name'],
    band: ['band', 'grade', 'band code', 'level'],
    manager: ['manager_email', 'manager email', 'reports to', 'manager'],
    doj: ['date_of_joining', 'doj', 'joining date', 'date of joining'],
    status: ['employment_status', 'status', 'employment status'],
    location: ['location', 'city', 'work location'],
    regime: ['tax_regime', 'regime', 'tax regime']
  }

  function headerMap(header) {
    var map = {}, seen = header.map(function (h) { return String(h).trim().toLowerCase() })
    Object.keys(COLS).forEach(function (key) {
      COLS[key].some(function (name) {
        var at = seen.indexOf(name)
        if (at !== -1) { map[key] = at; return true }
        return false
      })
    })
    return map
  }

  function byName(list, value) {
    var v = String(value || '').trim().toLowerCase()
    return list.filter(function (x) { return String(x.name).toLowerCase() === v })[0] || null
  }
  function byCode(list, value) {
    var v = String(value || '').trim().toUpperCase()
    return list.filter(function (x) { return String(x.code).toUpperCase() === v })[0] || null
  }

  /* Statuses this portal can render. Anything else would show as "undefined"
     on the People screen, so an unknown one is a rejected row, not a guess. */
  var STATUS = { active: 1, on_leave: 1, notice: 1, exited: 1 }
  var STATUS_ALIAS = { serving_notice: 'notice', 'serving notice': 'notice', resigned: 'notice',
    left: 'exited', inactive: 'exited', terminated: 'exited', leave: 'on_leave',
    'on leave': 'on_leave', working: 'active' }

  function prepare(text) {
    var rows = parseCsv(text)
    if (rows.length < 2) return { ready: [], bad: [], err: 'That file has a header and no rows.' }

    var map = headerMap(rows[0])
    var missing = ['name', 'email', 'department', 'band'].filter(function (k) { return !(k in map) })
    if (missing.length) {
      return { ready: [], bad: [], err: 'The sheet is missing a column for ' + missing.join(', ') +
        '. The header row read: ' + rows[0].join(', ') }
    }

    var taken = {}
    ;(table('employee') || []).forEach(function (e) {
      taken[e.id] = 1
      if (e.hrms_employee_id) taken['h:' + e.hrms_employee_id] = 1
      if (e.email) taken['e:' + String(e.email).toLowerCase()] = 1
    })

    var ready = [], bad = [], same = [], sheetEmail = {}, sheetHrms = {}
    /* The sheet is the company. A department or band it names that the portal
       does not have is created — not a reason to refuse the person. Refusing
       them is what made this importer work only on a sheet shaped like the
       demo's. */
    var newDepts = {}, newBands = {}
    var codeOf = function (s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) }
    var bandRank = (DB.bands || []).reduce(function (m, b) { return Math.max(m, Number(b.rank) || 0) }, 0)
    rows.slice(1).forEach(function (r, n) {
      var line = n + 2                                    // what the spreadsheet calls this row
      var get = function (k) { return k in map ? String(r[map[k]] == null ? '' : r[map[k]]).trim() : '' }
      var name = get('name'), email = get('email').toLowerCase()
      var reject = function (why) { bad.push({ line: line, name: name || email || '(blank)', why: why }) }

      if (!name) return reject('No name.')
      if (!email || email.indexOf('@') === -1) return reject('No usable email address.')
      if (sheetEmail[email]) return reject('This email is already on row ' + sheetEmail[email] + ' of this sheet.')
      /* Already here — the two HR accounts that had to exist before anybody
         could sign in and upload this sheet are the usual case. That is not a
         broken row, so it is skipped and counted separately from a rejection. */
      if (taken['e:' + email]) { same.push({ line: line, name: name || email }); sheetEmail[email] = line; return }

      if (!get('department')) return reject('No department.')
      if (!get('band')) return reject('No band or grade.')
      var dept = byName(DB.departments || [], get('department'))
      if (!dept) {
        var dk = get('department').toLowerCase()
        dept = newDepts[dk] || (newDepts[dk] = { id: 'DEP-' + (codeOf(get('department')) || 'X' + line),
          name: get('department'), code: codeOf(get('department')), parent_id: null, employee_count: 0, is_new: true })
      }

      var band = byCode(DB.bands || [], get('band'))
      if (!band) {
        var bk = get('band').toUpperCase()
        band = newBands[bk] || (newBands[bk] = { id: 'BND-' + (codeOf(get('band')) || 'X' + line),
          code: get('band').toUpperCase(), label: get('band'), rank: (bandRank += 10), is_new: true })
      }

      var hrms = get('employee_id') || ('BFHL-' + String(100000 + line))
      if (sheetHrms[hrms]) return reject('Employee id ' + hrms + ' is already on row ' + sheetHrms[hrms] + '.')
      if (taken['h:' + hrms]) return reject('Employee id ' + hrms + ' already exists in the portal.')

      var status = get('status').toLowerCase() || 'active'
      status = STATUS_ALIAS[status] || status
      if (!STATUS[status]) return reject('"' + get('status') + '" is not a status this portal knows.')

      /* The internal id is derived from the HR id so a re-import of the same
         sheet updates the same people instead of duplicating the company. */
      var id = 'EMP-' + String(hrms).replace(/[^0-9A-Za-z]/g, '').slice(-6).toUpperCase()
      var bump = 1
      while (taken[id]) { id = 'EMP-' + String(hrms).replace(/[^0-9A-Za-z]/g, '').slice(-6).toUpperCase() + '-' + (++bump) }
      taken[id] = 1

      sheetEmail[email] = line
      sheetHrms[hrms] = line

      ready.push({
        id: id, hrms_employee_id: hrms, name: name, email: email,
        grade: band.code, band_id: band.id, department_id: dept.id,
        manager_employee_id: null, status: status, vf_customer_id: null,
        date_of_joining: get('doj') || null,
        location: get('location') || null,
        // Flexi reads `city` to say whether in-app and card spend is usable where they are.
        city: get('location') || null,
        tax_regime: get('regime') || null,
        _manager_email: get('manager').toLowerCase()          // resolved below
      })
    })

    /* Reporting lines, second pass. A manager can appear anywhere in the file,
       including below the person reporting to them, so this cannot be done in
       one. A manager who is in neither the sheet nor the portal leaves the
       line empty rather than pointing at nobody. */
    var index = {}
    ;(table('employee') || []).forEach(function (e) { if (e.email) index[String(e.email).toLowerCase()] = e.id })
    ready.forEach(function (row) { index[row.email] = row.id })

    var orphans = 0
    ready.forEach(function (row) {
      if (row._manager_email) {
        row.manager_employee_id = index[row._manager_email] || null
        if (!row.manager_employee_id) orphans++
      }
      delete row._manager_email
    })

    var nd = Object.keys(newDepts).map(function (k) { return newDepts[k] })
    var nb = Object.keys(newBands).map(function (k) { return newBands[k] })
    return { ready: ready, bad: bad, same: same, orphans: orphans, err: '', newDepts: nd, newBands: nb }
  }

  /* The data layer is the only thing that reads relations by their schema
     name; this file goes through the same alias PostgREST exposes. */
  function table(rel) {
    if (rel === 'employee') return (DB.employees || [])
    return []
  }

  /* ---- writing -----------------------------------------------------------
     One call for the whole sheet. Half an imported company is worse than none:
     awards get checked against a list missing its second half and nothing on
     screen says so. */
  function importRows() {
    return fetch('/db/rest/v1/rpc/import_employees', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        p_rows: S.ready, p_replace: !!S.replace,
        p_new_departments: S.newDepts || [], p_new_bands: S.newBands || [],
        p_me_email: (DB.ctx && DB.ctx.user && DB.ctx.user.email) || ''
      })
    }).then(function (r) { return r.json().catch(function () { return null }) })
      .then(function (out) {
        var res = Array.isArray(out) ? out[0] : out
        // Explicit ok:true. A transport failure arrives as PostgREST's error
        // envelope with no `ok` at all, and testing for ok:false reads that as
        // success and reports nothing written.
        if (!res || res.ok !== true) {
          throw new Error((res && (res.message || res.msg)) || 'The sheet could not be imported.')
        }
        return res
      })
  }

  window.setupFile = function (input) {
    var file = input && input.files && input.files[0]
    if (!file) return
    S.name = file.name; S.busy = true; S.err = ''; S.ready = []; S.bad = []; S.same = []; S.done = null
    render()
    var reader = new FileReader()
    reader.onload = function () {
      var out = prepare(String(reader.result))
      S.busy = false; S.err = out.err
      S.ready = out.ready; S.bad = out.bad; S.same = out.same || []; S.orphans = out.orphans || 0
      S.newDepts = out.newDepts || []; S.newBands = out.newBands || []
      render()
    }
    reader.onerror = function () { S.busy = false; S.err = 'That file could not be read.'; render() }
    reader.readAsText(file)
  }

  window.setupReplace = function (on) { S.replace = !!on; render() }

  window.setupImport = function () {
    if (!S.ready.length || S.busy) return
    S.busy = true; S.err = ''; render()
    importRows().then(function (res) {
      // Re-read, so the People screen and the list awards are checked against
      // are the same list. (Defect D-1 was exactly these two drifting apart.)
      return fetch('/db/rest/v1/employee?select=*&limit=2000')
        .then(function (r) { return r.json() })
        .then(function (staff) {
          if (Array.isArray(staff) && staff.length) DB.employees = staff
          // Departments and bands the sheet created, onto the page's lists too.
          var more = window.LIVE_BACKEND && LIVE_BACKEND.reseed ? LIVE_BACKEND.reseed().catch(function () {}) : Promise.resolve()
          return more.then(function () { return window.FLEXIPAY ? FLEXIPAY.hydrate() : null }).then(function () { return res })
        })
    }).then(function (res) {
      S.busy = false; S.done = res
      mark('employees', { at: Date.now(), file: S.name, total: res.total })
      if (typeof toast === 'function') {
        toast('Imported', res.created + ' people added' +
          (res.updated ? ', ' + res.updated + ' updated' : '') +
          (res.removed ? ', ' + res.removed + ' replaced' : '') +
          '. This stays in your browser — nothing was written to your HR system.', 'ok')
      }
      render()
    }).catch(function (e) {
      S.busy = false
      S.err = (e && e.message) || 'The sheet could not be imported.'
      render()
    })
  }

  /* ---- what the portal actually holds now --------------------------------- */
  /* Read from the store, not only from DB. The page rebuilds DB.awardTypes
     from my_grantable on every load, and that list carries no provenance —
     so after a refresh step two looked undone, and the dashboard gate below
     would have locked the admin out of a company she had finished setting up. */
  var STORE = { awards: 0, budgets: 0 }, synced = false
  // The data layer answers /db/* only once its bundle has loaded.
  var dataReady = (window.PORTAL_DATA && window.PORTAL_DATA.ready) || Promise.resolve()
  function syncPolicy() {
    return dataReady.then(function () { return Promise.all([
      fetch('/db/rest/v1/award_type?select=*').then(function (r) { return r.json() }).catch(function () { return [] }),
      fetch('/db/rest/v1/reward_budget?select=*').then(function (r) { return r.json() }).catch(function () { return [] })
    ]).then(function (out) {
      var pol = function (rows) {
        return (Array.isArray(rows) ? rows : []).filter(function (r) { return r.source === 'policy' }).length
      }
      var next = { awards: pol(out[0]), budgets: pol(out[1]) }
      var changed = next.awards !== STORE.awards || next.budgets !== STORE.budgets
      STORE = next; synced = true
      return changed
    }) })
  }

  function policyState() {
    var awards = Math.max(STORE.awards,
      (DB.awardTypes || []).filter(function (t) { return t.source === 'policy' }).length)
    var budgets = Math.max(STORE.budgets,
      (DB.budgets || []).filter(function (b) { return b.source === 'policy' }).length)
    return { awards: awards, budgets: budgets, done: awards > 0 }
  }

  function gridState() {
    var f = window.FLEXIPAY
    if (!f || !f.store) return { cells: 0, done: false }
    var cells = (f.store.allocations || []).filter(function (a) { return a.source === 'policy' }).length
    return { cells: cells, done: cells > 0 }
  }

  /* Who to ask. Read from the accounts that exist, so renaming the HR admin
     in one place does not leave a stale name on this screen. */
  function adminName() {
    try {
      if (typeof ACCOUNTS !== 'undefined') {
        for (var k in ACCOUNTS) {
          if (ACCOUNTS[k] && ACCOUNTS[k].role === 'hr_owner') return ACCOUNTS[k].name
        }
      }
    } catch (e) {}
    return 'Your HR admin'
  }

  function peopleState() {
    var m = marks().employees
    return { count: (DB.employees || []).length, done: !!m, file: m && m.file }
  }

  /* ---- step four (optional): awards already given -------------------------
     A company rarely starts on day one of the quarter. This reads what has
     been given since the quarter began and checks every row against the
     policy that was just applied and the people just imported — the same
     rules a manager giving an award today would meet. Refused rows are shown
     with the rule that refused them; nothing is written until Import. */
  var A = { name: '', ready: [], bad: [], busy: false, err: '', done: null }

  function hashId(str) {
    var h = 5381
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0
    return 'GRT-Q' + h.toString(36).toUpperCase()
  }
  function rs(n) { return typeof fmt === 'function' ? fmt(Math.round(Number(n) * 100)) : 'Rs ' + n }

  function prepareAwards(text) {
    var dataReady = (window.PORTAL_DATA && window.PORTAL_DATA.ready) || Promise.resolve()
    return dataReady.then(function () {
      return Promise.all([
        fetch('/db/rest/v1/award_type?select=*').then(function (r) { return r.json() }),
        fetch('/db/rest/v1/reward_budget?select=*').then(function (r) { return r.json() }),
        fetch('/db/rest/v1/policy_rule?select=*').then(function (r) { return r.json() }),
        fetch('/db/rest/v1/reward_grant?select=id').then(function (r) { return r.json() })
      ])
    }).then(function (out) {
      var awards = (out[0] || []).filter(function (a) { return a.source === 'policy' })
      var budgets = (out[1] || []).filter(function (b) { return b.source === 'policy' })
      var threshold = ((out[2] || []).filter(function (r) { return r.kind === 'threshold' })[0] || {}).amount
      var existing = {}
      ;(out[3] || []).forEach(function (g) { existing[g.id] = 1 })
      if (!awards.length) return { err: 'Apply the recognition policy first — every award is checked against it.' }

      var rows = parseCsv(text)
      if (rows.length < 2) return { err: 'That file has no awards in it.' }
      var hdr = rows[0].map(function (h) { return String(h).trim().toLowerCase() })
      var col = function (names) {
        for (var i = 0; i < names.length; i++) { var k = hdr.indexOf(names[i]); if (k !== -1) return k }
        return -1
      }
      var C = { date: col(['award_date', 'date']), award: col(['award', 'award_type']),
        to: col(['recipient_email', 'recipient']), by: col(['given_by_email', 'given_by', 'giver_email']),
        amount: col(['amount', 'value']), status: col(['status']), cite: col(['citation', 'reason']) }
      if (C.award < 0 || C.to < 0 || C.by < 0) return { err: 'The file needs award, recipient_email and given_by_email columns.' }

      var people = {}
      ;(DB.employees || []).forEach(function (e) { if (e.email) people[String(e.email).toLowerCase()] = e })
      // The portal's own clock, so 'this quarter' agrees with the dashboard.
      var now = typeof DEMO_TODAY !== 'undefined' ? DEMO_TODAY : new Date()
      var q0 = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1)
      var committed = {}
      budgets.forEach(function (b) { committed[b.id] = Number(b.spent || 0) + Number(b.reserved || 0) })

      var ready = [], bad = []
      rows.slice(1).forEach(function (r, i) {
        var get = function (k) { return C[k] < 0 ? '' : String(r[C[k]] == null ? '' : r[C[k]]).trim() }
        var line = i + 2
        var name = get('award') + ' → ' + get('to')
        var no = function (why) { bad.push({ line: line, name: name, why: why }) }
        var award = awards.filter(function (a) { return a.label.toLowerCase() === get('award').toLowerCase() })[0]
        if (!award) return no('"' + get('award') + '" is not an award in the policy.')
        var to = people[get('to').toLowerCase()], by = people[get('by').toLowerCase()]
        if (!to) return no(get('to') + ' is not in the people list.')
        if (!by) return no('The giver, ' + get('by') + ', is not in the people list.')
        name = award.label + ' → ' + to.name
        var amount = get('amount') ? Number(get('amount').replace(/[^0-9.]/g, '')) : Number(award.value_amount)
        if (amount !== Number(award.value_amount)) return no('The policy says a ' + award.label + ' is ' + rs(award.value_amount) + ', not ' + rs(amount) + '.')
        if (to.id === by.id) return no(to.name + ' gave it to themselves. The policy forbids a self-award.')
        if (to.status === 'exited') return no(to.name + ' has left. The policy bars awarding a leaver.')
        if (to.status === 'notice') return no(to.name + ' is serving notice. The policy bars awarding them.')
        var d = get('date') ? new Date(get('date')) : now
        if (isNaN(d) || d < q0 || d > now) return no('Dated ' + (get('date') || '?') + ', outside this quarter.')
        var budget = budgets.filter(function (b) { return b.scope_id === to.department_id })[0]
        if (!budget) return no('The policy sets no budget for ' + to.name + '\'s department.')
        var status = get('status').toLowerCase().replace(/\s+/g, '_') ||
          (threshold != null && amount > threshold ? 'pending_approval' : 'issued')
        if (status === 'waiting' || status === 'pending') status = 'pending_approval'
        if (status !== 'issued' && status !== 'pending_approval') return no('"' + get('status') + '" is not a status this portal knows.')
        var id = hashId([get('date'), award.id, to.id, by.id, get('cite')].join('|'))
        if (existing[id]) return no('Already imported.')
        if (committed[budget.id] + amount > Number(budget.amount)) return no('Would take its department over the quarter\'s budget.')
        committed[budget.id] += amount
        existing[id] = 1
        ready.push({ id: id, award_type_id: award.id, recipient_employee_id: to.id, granted_by: by.id,
          amount: amount, status: status, citation: get('cite'), budget_id: budget.id,
          issued_at: d.toISOString(), summary: award.label + ' ' + rs(amount) + ' to ' + to.name,
          _dept: to.department_id, _label: award.label })
      })
      return { ready: ready, bad: bad }
    })
  }

  window.setupAwardsFile = function (input) {
    var file = input && input.files && input.files[0]
    if (!file) return
    A.name = file.name; A.busy = true; A.err = ''; A.ready = []; A.bad = []; A.done = null
    render()
    var reader = new FileReader()
    reader.onload = function () {
      prepareAwards(String(reader.result)).then(function (out) {
        A.busy = false; A.err = out.err || ''; A.ready = out.ready || []; A.bad = out.bad || []
        render()
      }).catch(function () { A.busy = false; A.err = 'That file could not be read.'; render() })
    }
    reader.onerror = function () { A.busy = false; A.err = 'That file could not be read.'; render() }
    reader.readAsText(file)
  }

  window.setupAwardsImport = function () {
    if (!A.ready.length) return
    A.busy = true; render()
    var rows = A.ready.map(function (r) {
      var o = {}; Object.keys(r).forEach(function (k) { if (k.charAt(0) !== '_') o[k] = r[k] }); return o
    })
    fetch('/db/rest/v1/rpc/import_grants', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ p_rows: rows })
    }).then(function (r) { return r.json() }).then(function (out) {
      var res = Array.isArray(out) ? out[0] : out
      if (!res || res.ok !== true) throw new Error((res && res.message) || 'The awards could not be imported.')
      mark('awards', { at: Date.now(), file: A.name, created: res.created, waiting: res.waiting })
      A.done = res; A.done.refused = A.bad.length; A.ready = []; A.bad = []; A.busy = false
      var refresh = window.refreshFigures
      return Promise.resolve(typeof refresh === 'function' ? refresh() : null).then(function () {
        if (window.POLICY_DATA) window.POLICY_DATA.refresh()
        toast('Imported', res.created + ' awards added' + (res.waiting ? ', ' + res.waiting + ' waiting for HR sign-off' : '') + '.', 'ok')
        render()
      })
    }).catch(function (e) { A.busy = false; A.err = (e && e.message) || 'The awards could not be imported.'; render() })
  }

  function awardsCard(policyIn) {
    var m = marks().awards
    var sub = m ? m.created + ' imported' : 'optional'
    var body = '<div class="s" style="margin-bottom:12px;color:var(--on-surface-var)">What has been given since the ' +
      'quarter began, if the programme is already running. Each row is checked against the policy above — ' +
      'the award, its value, who may receive it and whose budget pays. Skip this if you are starting fresh.</div>'
    if (!policyIn) return '<div class="sec">' + sec('4 · Awards given so far', sub) + body +
      '<div class="s">Apply the recognition policy first.</div></div>'
    body += '<div class="btnrow" style="align-items:center"><label class="btn ' + (m ? 'ter' : 'pri') + '" style="cursor:pointer">' +
      'Choose the awards file<input type="file" id="awardsfile" accept=".csv,text/csv" style="display:none" ' +
      'onchange="setupAwardsFile(this)"></label><span class="s">A CSV of awards given this quarter' +
      (A.name ? ' · <b>' + esc(A.name) + '</b>' : '') + '</span></div>'
    if (A.busy) body += '<div class="s" style="margin-top:12px">Checking every row against the policy…</div>'
    if (A.err) body += '<div class="msg m-err" style="margin-top:12px"><span class="ic">!</span><div class="b"><div class="s">' + esc(A.err) + '</div></div></div>'
    if (!A.ready.length && A.bad.length && A.bad.every(function (b) { return b.why === 'Already imported.' })) {
      body += '<div class="msg m-info" style="margin-top:12px"><span class="ic">i</span><div class="b"><div class="s">' +
        'Every award in this file is already in the portal. Nothing new to import.</div></div></div>'
    } else if (A.ready.length || A.bad.length) {
      var total = A.ready.reduce(function (s, r) { return s + r.amount }, 0)
      var waiting = A.ready.filter(function (r) { return r.status === 'pending_approval' }).length
      var ppl = {}; A.ready.forEach(function (r) { ppl[r.recipient_employee_id] = 1 })
      var byAward = {}; A.ready.forEach(function (r) { byAward[r._label] = (byAward[r._label] || 0) + 1 })
      body += '<div class="tbl" style="margin-top:14px"><table><tbody>' +
        '<tr><td>Ready to import</td><td class="s"><b>' + A.ready.length + '</b> awards · ' + rs(total) + ' · ' +
        Object.keys(ppl).length + ' people recognised</td></tr>' +
        '<tr><td>By award</td><td class="s">' + Object.keys(byAward).map(function (k) { return k + ' ' + byAward[k] }).join(' · ') + '</td></tr>' +
        (waiting ? '<tr><td>Waiting for HR</td><td class="s">' + waiting + ' above the policy\'s sign-off threshold, not yet signed</td></tr>' : '') +
        (A.bad.filter(function (b) { return b.why !== 'Already imported.' }).length ? '<tr><td><b>Refused</b></td><td class="r mono">' +
          A.bad.filter(function (b) { return b.why !== 'Already imported.' }).length + '</td></tr>' : '') +
        '</tbody></table></div>'
      var shownA = A.bad.filter(function (b) { return b.why !== 'Already imported.' })
      if (shownA.length) body += '<div class="tbl" style="margin-top:10px"><table><tbody>' + shownA.map(function (b) {
        return '<tr><td style="width:70px" class="s">Row ' + b.line + '</td><td><b>' + esc(b.name) + '</b></td><td class="s">' + esc(b.why) + '</td></tr>'
      }).join('') + '</tbody></table></div>'
      var dupA = A.bad.filter(function (b) { return b.why === 'Already imported.' }).length
      body += A.ready.length
        ? '<div class="btnrow" style="margin-top:14px"><button class="btn pri" onclick="setupAwardsImport()"' +
          (A.busy ? ' disabled' : '') + '>Import ' + A.ready.length + ' awards</button></div>'
        : '<div class="s" style="margin-top:12px">Nothing new to import' + (dupA ? ' — ' + dupA + ' already in the portal' : '') + '.</div>'
    } else if (A.done || m) {
      var d = A.done || m
      body += '<div class="msg m-ok" style="margin-top:12px"><span class="ic">&check;</span><div class="b"><div class="t">' +
        d.created + ' awards imported</div><div class="s">' + (d.refused ? d.refused + ' refused by the policy and left out. ' : '') +
        (d.waiting ? d.waiting + ' are waiting for HR sign-off on the dashboard. ' : '') +
        'Budgets and coverage now count them.</div></div></div>'
    }
    return '<div class="sec">' + sec('4 · Awards given so far', sub) + body + '</div>'
  }

  /* A tick for every step that is actually done, in any order. The page's
     steps() ticks by position — everything before the current step — so a
     policy applied before the employee sheet never got its tick. */
  function strip(list, doneFlags) {
    var cur = doneFlags.indexOf(false)
    return '<div class="flowsteps">' + list.map(function (t, i) {
      var d = doneFlags[i]
      return '<div class="fs ' + (d ? 'done su-done' : i === cur ? 'on' : '') + '"><div class="k">Step ' + (i + 1) +
        (d ? ' <span class="su-tick">&check;</span>' : '') + '</div><div class="t">' + t + '</div></div>'
    }).join('') + '</div>'
  }
  var suCss = document.createElement('style')
  suCss.textContent = '.fs.su-done{opacity:1;border-top-color:var(--ok,#146c2e)}' +
    '.su-tick{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;' +
    'background:var(--ok,#146c2e);color:#fff;font-size:10px;margin-left:4px;vertical-align:1px}' +
    '.su-cta{margin-top:24px;padding:20px 22px;border-radius:16px;background:var(--primary-container,#d3e3fd);' +
    'display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap}' +
    '.su-cta .t{font-size:16px;font-weight:500}.su-cta .s{font-size:13px;color:var(--on-surface-var);margin-top:2px}' +
    '.su-apply{position:sticky;top:72px;z-index:5;margin:0 0 18px;padding:14px 18px;border-radius:12px;' +
    'background:#fff4e0;border:1px solid #f0c36d;display:flex;gap:14px;align-items:center;justify-content:space-between}' +
    '.su-apply.ok{background:#e6f4ea;border-color:#8fcf9f}'
  document.head.appendChild(suCss)

  /* What Policy intake has READ but not yet written. Choosing a file only
     reads it; nothing counts until Apply — and the screen did not say so, so
     an uploaded policy looked like it had silently failed. */
  function pendingDoc() {
    var I = window.POLICY_INTAKE && window.POLICY_INTAKE.state
    if (!I || !I.found || I.applied) return null
    var grid = (I.found.grid || []).length
    return { kind: grid ? 'grid' : 'policy', name: I.name }
  }

  function completed() { return !!marks().completed }

  /* Two documents, one intake screen. Opening it from a card starts it clean
     for THAT document — otherwise the band grid card landed on the recognition
     policy's results, marked Applied, and looked like it was already done or
     stuck. `keep` is for "Review and apply": the file read is the one wanted. */
  var INTAKE_FOR = null
  window.setupOpenIntake = function (kind, keep) {
    INTAKE_FOR = kind
    var I = window.POLICY_INTAKE && window.POLICY_INTAKE.state
    if (I && !keep) { I.name = ''; I.text = ''; I.found = null; I.applied = null; I.err = ''; I.busy = false }
    go('policy')
  }
  function intakeKind(I) { return I && I.found ? ((I.found.grid || []).length ? 'grid' : 'policy') : null }
  window.setupComplete = function () {
    if (!filesDone()) return
    mark('completed', { at: Date.now(), by: (DB.ctx && DB.ctx.user && DB.ctx.user.name) || '' })
    toast('Setup complete', 'The dashboard is reading your own numbers now.', 'ok')
    go('home')
  }

  /* ---- step five (optional): flexi spend so far ---------------------------
     The grid says benefits are bought through the storefront and settle as
     they are spent — no reimbursement, no expense form — so this is spend,
     in the app or on the benefits card. Each row is checked against the band
     grid just applied: the category has to be one of its seven, the person
     has to be on the plan, and nobody goes past their band's amount for a
     category. */
  var X = { name: '', ready: [], bad: [], busy: false, err: '', done: null }
  var ROUTES = { app: 'app', 'in the app': 'app', purchase: 'app', storefront: 'app',
    card: 'card', 'on a card': 'card', voucher: 'card', 'benefits card': 'card' }

  function prepareFlexi(text) {
    var F = window.FLEXIPAY
    if (!F || !F.store || !(F.store.allocations || []).some(function (a) { return a.source === 'policy' })) {
      return { err: 'Apply the band grid first — every row is checked against it.' }
    }
    var rows = parseCsv(text)
    if (rows.length < 2) return { err: 'That file has no spend in it.' }
    var hdr = rows[0].map(function (h) { return String(h).trim().toLowerCase() })
    var col = function (names) { for (var i = 0; i < names.length; i++) { var k = hdr.indexOf(names[i]); if (k !== -1) return k } return -1 }
    var C = { date: col(['txn_date', 'date']), who: col(['employee_email', 'email']), cat: col(['category', 'head']),
      route: col(['route', 'channel']), shop: col(['merchant', 'description']), amount: col(['amount', 'value']) }
    if (C.who < 0 || C.cat < 0 || C.amount < 0) return { err: 'The file needs employee_email, category and amount columns.' }
    var people = {}
    ;(DB.employees || []).forEach(function (e) { if (e.email) people[String(e.email).toLowerCase()] = e })
    var heads = {}
    F.heads().forEach(function (h) { heads[String(h.label).toLowerCase()] = h })
    var now = typeof DEMO_TODAY !== 'undefined' ? DEMO_TODAY : new Date()
    var fyStart = new Date(now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1, 3, 1)
    // What each person has already spent per category (earlier imports), in paise.
    var used = {}
    ;(F.store.ledger || []).forEach(function (l) {
      if (l.type === 'debit' && l.source === 'import') used[l.employee_id + '|' + l.head_id] = (used[l.employee_id + '|' + l.head_id] || 0) + l.amount
    })
    var seen = {}
    ;(F.store.ledger || []).forEach(function (l) { if (l.source === 'import') seen[l.ref_id] = 1 })

    var ready = [], bad = []
    rows.slice(1).forEach(function (r, i) {
      var get = function (k) { return C[k] < 0 ? '' : String(r[C[k]] == null ? '' : r[C[k]]).trim() }
      var line = i + 2, name = get('who')
      var no = function (why) { bad.push({ line: line, name: name + ' · ' + get('cat'), why: why }) }
      var e = people[get('who').toLowerCase()]
      if (!e) return no(get('who') + ' is not in the people list.')
      name = e.name
      if (e.status === 'exited') return no(e.name + ' has left, so is not on the plan.')
      if (e.status === 'notice') return no(e.name + ' is serving notice. The grid does not fund anyone serving notice.')
      var h = heads[get('cat').toLowerCase()]
      if (!h) return no('"' + get('cat') + '" is not one of the seven categories in the band grid.')
      var cap = F.amountFor(e.band_id, h.id)
      if (!cap) return no(e.name + '\'s band has no amount for ' + h.label + '.')
      var route = ROUTES[get('route').toLowerCase()] || (get('route') ? null : 'app')
      if (!route) return no('"' + get('route') + '" is not how the plan is spent — it is in the app or on the card. There is no reimbursement.')
      var rupees = Number(get('amount').replace(/[^0-9.]/g, ''))
      if (!(rupees > 0)) return no('No amount.')
      var d = get('date') ? new Date(get('date')) : now
      if (isNaN(d) || d < fyStart || d > now) return no('Dated ' + (get('date') || '?') + ', outside this financial year so far.')
      var id = 'FXU-' + hashId([line, get('date'), e.id, h.id, get('shop'), rupees].join('|')).slice(5)
      if (seen[id]) return no('Already imported.')
      var key = e.id + '|' + h.id
      var after = (used[key] || 0) + Math.round(rupees * 100)
      if (after > cap) return no('Would take ' + e.name + ' past ' + (typeof fmt === 'function' ? fmt(cap) : cap) +
        ', the band\'s amount for ' + h.label + '.')
      used[key] = after
      ready.push({ id: id, employee_id: e.id, head_id: h.id, amount: rupees, route: route, merchant: get('shop'),
        ts: d.toISOString(), _head: h.label })
    })
    return { ready: ready, bad: bad }
  }

  window.setupFlexiFile = function (input) {
    var file = input && input.files && input.files[0]
    if (!file) return
    X.name = file.name; X.busy = true; X.err = ''; X.ready = []; X.bad = []; X.done = null
    render()
    var reader = new FileReader()
    reader.onload = function () {
      var out = prepareFlexi(String(reader.result))
      X.busy = false; X.err = out.err || ''; X.ready = out.ready || []; X.bad = out.bad || []
      render()
    }
    reader.onerror = function () { X.busy = false; X.err = 'That file could not be read.'; render() }
    reader.readAsText(file)
  }

  window.setupFlexiImport = function () {
    if (!X.ready.length) return
    X.busy = true; render()
    var rows = X.ready.map(function (r) { var o = {}; Object.keys(r).forEach(function (k) { if (k.charAt(0) !== '_') o[k] = r[k] }); return o })
    fetch('/db/rest/v1/rpc/import_flexi_usage', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_rows: rows }) })
      .then(function (r) { return r.json() }).then(function (out) {
        var res = Array.isArray(out) ? out[0] : out
        if (!res || res.ok !== true) throw new Error((res && res.message) || 'The spend could not be imported.')
        var total = X.ready.reduce(function (s, r) { return s + r.amount }, 0)
        mark('flexi', { at: Date.now(), file: X.name, created: res.created, total: total })
        X.done = { created: res.created, total: total, refused: X.bad.length }
        X.ready = []; X.bad = []; X.busy = false
        return (window.FLEXIPAY ? window.FLEXIPAY.hydrate() : Promise.resolve()).then(function () {
          toast('Imported', res.created + ' purchases added. Every allowance was re-credited from the band grid.', 'ok')
          render()
        })
      }).catch(function (e) { X.busy = false; X.err = (e && e.message) || 'The spend could not be imported.'; render() })
  }

  function flexiCard(gridIn) {
    var m = marks().flexi
    var sub = m ? m.created + ' purchases imported' : 'optional'
    var body = '<div class="s" style="margin-bottom:12px;color:var(--on-surface-var)">What people have spent from their ' +
      'allowance so far this year, in the app or on the benefits card. Each row is checked against the band grid above. ' +
      'There is no reimbursement — the grid says so — so there is nothing here to approve.</div>'
    if (!gridIn) return '<div class="sec">' + sec('5 · Flexi spend so far', sub) + body +
      '<div class="s">Apply the band grid first.</div></div>'
    body += '<div class="btnrow" style="align-items:center"><label class="btn ' + (m ? 'ter' : 'pri') + '" style="cursor:pointer">' +
      'Choose the spend file<input type="file" id="flexifile" accept=".csv,text/csv" style="display:none" ' +
      'onchange="setupFlexiFile(this)"></label><span class="s">A CSV of flexi spend this year' +
      (X.name ? ' · <b>' + esc(X.name) + '</b>' : '') + '</span></div>'
    if (X.busy) body += '<div class="s" style="margin-top:12px">Checking every row against the band grid…</div>'
    if (X.err) body += '<div class="msg m-err" style="margin-top:12px"><span class="ic">!</span><div class="b"><div class="s">' + esc(X.err) + '</div></div></div>'
    var fresh = X.bad.filter(function (b) { return b.why !== 'Already imported.' })
    if (!X.ready.length && X.bad.length && !fresh.length) {
      body += '<div class="msg m-info" style="margin-top:12px"><span class="ic">i</span><div class="b"><div class="s">' +
        'Every purchase in this file is already in the portal. Nothing new to import.</div></div></div>'
    } else if (X.ready.length || fresh.length) {
      var total = X.ready.reduce(function (s, r) { return s + r.amount }, 0)
      var ppl = {}; X.ready.forEach(function (r) { ppl[r.employee_id] = 1 })
      var app = X.ready.filter(function (r) { return r.route === 'app' }).reduce(function (s, r) { return s + r.amount }, 0)
      var byHead = {}; X.ready.forEach(function (r) { byHead[r._head] = (byHead[r._head] || 0) + r.amount })
      body += '<div class="tbl" style="margin-top:14px"><table><tbody>' +
        '<tr><td>Ready to import</td><td class="s"><b>' + X.ready.length + '</b> purchases · ' + rs(total) + ' · ' +
        Object.keys(ppl).length + ' people</td></tr>' +
        '<tr><td>How it was spent</td><td class="s">In the app ' + rs(app) + ' · On a card ' + rs(total - app) + '</td></tr>' +
        '<tr><td>By category</td><td class="s">' + Object.keys(byHead).sort(function (a, b) { return byHead[b] - byHead[a] })
          .map(function (k) { return k + ' ' + rs(byHead[k]) }).join(' · ') + '</td></tr>' +
        (fresh.length ? '<tr><td><b>Refused</b></td><td class="r mono">' + fresh.length + '</td></tr>' : '') +
        '</tbody></table></div>'
      if (fresh.length) body += '<div class="tbl" style="margin-top:10px"><table><tbody>' + fresh.map(function (b) {
        return '<tr><td style="width:70px" class="s">Row ' + b.line + '</td><td><b>' + esc(b.name) + '</b></td><td class="s">' + esc(b.why) + '</td></tr>'
      }).join('') + '</tbody></table></div>'
      var dupF = X.bad.length - fresh.length
      body += X.ready.length
        ? '<div class="btnrow" style="margin-top:14px"><button class="btn pri" onclick="setupFlexiImport()"' +
          (X.busy ? ' disabled' : '') + '>Import ' + X.ready.length + ' purchases</button></div>'
        : '<div class="s" style="margin-top:12px">Nothing new to import' + (dupF ? ' — ' + dupF + ' already in the portal' : '') + '.</div>'
    } else if (X.done || m) {
      var d = X.done || m
      body += '<div class="msg m-ok" style="margin-top:12px"><span class="ic">&check;</span><div class="b"><div class="t">' +
        d.created + ' purchases imported · ' + rs(d.total || 0) + '</div><div class="s">' +
        (d.refused ? d.refused + ' refused by the band grid and left out. ' : '') +
        'The Flexi Pay figures on the dashboard now read from this.</div></div></div>'
    }
    return '<div class="sec">' + sec('5 · Flexi spend so far', sub) + body + '</div>'
  }

  /* ---- the screen --------------------------------------------------------- */
  PAGES.setup = function () {
    var people = peopleState(), pol = policyState(), grid = gridState()
    var at = !people.done ? 0 : !pol.done ? 1 : !grid.done ? 2 : 3

    /* Setting the company up is an HR admin action, not an HR one. The band
       grid decides what every band is paid and the policy sets the signing
       threshold — the same class of thing as going live, which the portal
       already reserves. The HR team still sees the screen, read only, so
       "has this been done" is answerable without asking anybody. */
    if ((typeof CTX !== 'undefined' && CTX ? (CTX.permissions || []) : []).indexOf('hr.owner') === -1) {
      return pageHead('Set up ' + esc((DB.ctx && DB.ctx.client && DB.ctx.client.name) || 'your company'),
          'Three files, and the portal is your company rather than a demo') +
        strip(['Your people', 'The recognition policy', 'The flexi band grid'], [people.done, pol.done, grid.done]) +
        '<div class="msg m-info" style="margin-top:18px"><span class="ic">i</span><div class="b">' +
        '<div class="t">' + (at === 3 ? 'Everything is loaded — waiting for ' + esc(adminName()) + ' to complete setup'
          : 'Only an HR admin can set the company up') + '</div><div class="s">' +
        esc(adminName()) + ' is the HR admin here. ' + (at === 3
          ? 'The dashboard opens for you as soon as setup is complete.'
          : 'You can see what has been loaded, and the dashboard opens once setup is complete.') +
        '</div></div></div>' +
        '<div class="sec">' + sec('What is loaded', at === 3 ? 'all three' : at + ' of 3') +
        '<div class="tbl"><table><tbody>' +
        '<tr><td><b>Your people</b></td><td class="s">' + (people.done
          ? people.count + ' on the list' + (people.file ? ', from ' + esc(people.file) : '')
          : 'nothing imported yet') + '</td></tr>' +
        '<tr><td><b>The recognition policy</b></td><td class="s">' + (pol.done
          ? pol.awards + ' awards and ' + pol.budgets + ' budgets came from the policy document'
          : 'not read yet') + '</td></tr>' +
        '<tr><td><b>The flexi band grid</b></td><td class="s">' + (grid.done
          ? grid.cells + ' cells set from the allowance document'
          : 'not read yet') + '</td></tr>' +
        '</tbody></table></div></div>'
    }

    var head = pageHead('Set up ' + esc((DB.ctx && DB.ctx.client && DB.ctx.client.name) || 'your company'),
      'Three files, and the portal is your company rather than a demo')

    var stepStrip = strip(['Your people', 'The recognition policy', 'The flexi band grid'], [people.done, pol.done, grid.done])

    var note = '<div class="fx-note"><b>Nothing here reaches your HR system.</b> ' +
      'Everything you upload is read in this browser and kept in this browser. ' +
      'Each file is shown to you in full before a single row is written.</div>'

    /* --- step one: the sheet --- */
    var pick = '<div class="pol-drop">' +
      '<input type="file" id="setupfile" accept=".csv,text/csv,text/plain" onchange="setupFile(this)" hidden>' +
      '<button class="btn pri" onclick="document.getElementById(\'setupfile\').click()">Choose the employee sheet</button>' +
      '<span class="pol-hint">A CSV export from your HRMS' +
      (S.name ? ' · <b>' + esc(S.name) + '</b>' : '') + '</span></div>'

    var one = ''
    if (S.busy) one = '<div class="card"><div class="skel" style="width:55%"></div></div>'
    else if (S.err) one = '<div class="msg m-warn"><span class="ic">!</span><div class="b">' +
      '<div class="t">That sheet could not be read</div><div class="s">' + esc(S.err) + '</div></div></div>'
    else if (S.done) {
      one = '<div class="msg m-ok"><span class="ic">&check;</span><div class="b"><div class="t">' +
        S.done.created + ' people imported</div><div class="s">' +
        (S.done.updated ? S.done.updated + ' already here were updated. ' : '') +
        (S.done.removed ? S.done.removed + ' from before were replaced. ' : '') +
        'Your people list holds ' + S.done.total + '. They are on the People screen now.</div></div></div>' +
        ''
    } else if (S.ready.length || S.bad.length || (S.same || []).length) {
      var byDept = {}, byBand = {}
      S.ready.forEach(function (r) {
        var d = (DB.departments || []).concat(S.newDepts || []).filter(function (x) { return x.id === r.department_id })[0]
        byDept[d ? d.name : r.department_id] = (byDept[d ? d.name : r.department_id] || 0) + 1
        byBand[r.grade] = (byBand[r.grade] || 0) + 1
      })
      var spread = Object.keys(byDept).sort().map(function (k) {
        return esc(k) + ' ' + byDept[k] }).join(' · ')
      var grades = Object.keys(byBand).sort().map(function (k) {
        return esc(k) + ' ' + byBand[k] }).join(' · ')

      one = '<div class="tbl"><table><tbody>' +
        '<tr><td><b>Ready to import</b></td><td class="r mono">' + S.ready.length + '</td></tr>' +
        '<tr><td>By department</td><td class="s">' + spread + '</td></tr>' +
        '<tr><td>By band</td><td class="s">' + grades + '</td></tr>' +
        ((S.newDepts || []).length ? '<tr><td>New departments</td><td class="s">' + S.newDepts.map(function (d) { return esc(d.name) }).join(', ') +
          ' — not in the portal yet, so they are created with the import</td></tr>' : '') +
        ((S.newBands || []).length ? '<tr><td>New bands</td><td class="s">' + S.newBands.map(function (b) { return esc(b.code) }).join(', ') +
          ' — created with the import. Set their order under Org structure › Bands.</td></tr>' : '') +
        (S.orphans ? '<tr><td>Reporting line not found</td><td class="s">' + S.orphans +
          ' name a manager who is not in this sheet or the portal. They are imported without one.</td></tr>' : '') +
        ((S.same || []).length ? '<tr><td>Already in the portal</td><td class="s">' + S.same.length +
          ' — ' + S.same.map(function (x) { return esc(x.name) }).join(', ') +
          '. Skipped, not changed.</td></tr>' : '') +
        (S.bad.length ? '<tr><td><b>Rejected</b></td><td class="r mono">' + S.bad.length + '</td></tr>' : '') +
        '</tbody></table></div>'

      if (S.bad.length) {
        one += '<div class="sec">' + sec('Rows not imported', S.bad.length + ' of ' +
          (S.bad.length + S.ready.length)) + '<div class="tbl"><table><tbody>' +
          S.bad.slice(0, 12).map(function (b) {
            return '<tr><td style="width:70px" class="s">Row ' + b.line + '</td><td><b>' + esc(b.name) +
              '</b></td><td class="s">' + esc(b.why) + '</td></tr>'
          }).join('') + '</tbody></table></div>' +
          (S.bad.length > 12 ? '<div class="s" style="margin-top:8px">and ' + (S.bad.length - 12) + ' more.</div>' : '') +
          '<div class="fx-note" style="margin-top:12px">A rejected row is not a half-imported person. ' +
          'Fix it in the sheet and upload again — importing the same file twice updates the people it ' +
          'already brought in rather than duplicating them.</div></div>'
      }

      one += '<label class="s" style="display:flex;gap:8px;align-items:center;margin-top:14px;cursor:pointer">' +
        '<input type="checkbox"' + (S.replace ? ' checked' : '') +
        ' onchange="setupReplace(this.checked)"> Replace the ' + (DB.employees || []).length +
        ' people already here, rather than adding to them</label>' +
        '<div class="btnrow" style="margin-top:14px">' +
        '<button class="btn pri" onclick="setupImport()"' + (S.ready.length ? '' : ' disabled') + '>Import ' +
        S.ready.length + ' people</button></div>'
    } else if (people.done) {
      one = '<div class="msg m-ok"><span class="ic">&check;</span><div class="b"><div class="t">People are in</div>' +
        '<div class="s">' + people.count + ' on the list' + (people.file ? ', from ' + esc(people.file) : '') +
        '. Upload another sheet to add more.</div></div></div>'
    }

    var card1 = '<div class="sec">' + sec('1 · Your people', people.done ? people.count + ' on the list' : 'nothing imported yet') +
      '<div class="s" style="margin-bottom:12px;color:var(--on-surface-var)">Who works here, what band they are on, ' +
      'and who they report to. Everything else is checked against this list, so it comes first.</div>' +
      pick + one + '</div>'

    /* --- steps two and three: both are documents, both go through intake --- */
    var pend = pendingDoc()
    function docCard(n, title, sub, blurb, state, hint, kind) {
      var waiting = !state.done && pend && pend.kind === kind
      if (waiting) {
        return '<div class="sec">' + sec(n + ' · ' + title, 'read, not applied') +
          '<div class="s" style="margin-bottom:12px;color:var(--on-surface-var)">' + blurb + '</div>' +
          '<div class="msg m-warn"><span class="ic">!</span><div class="b"><div class="t">Read — press Apply to save it</div>' +
          '<div class="s">' + esc(pend.name || 'The document') + ' has been read, but nothing is saved until you ' +
          'check what was found and press Apply on Policy intake.</div></div></div>' +
          '<div class="btnrow" style="margin-top:12px"><button class="btn pri" onclick="setupOpenIntake(\'' + kind + '\', true)">Review and apply</button></div></div>'
      }
      return '<div class="sec">' + sec(n + ' · ' + title, sub) +
        '<div class="s" style="margin-bottom:12px;color:var(--on-surface-var)">' + blurb + '</div>' +
        (state.done
          ? '<div class="msg m-ok"><span class="ic">&check;</span><div class="b"><div class="t">Applied</div>' +
            '<div class="s">' + hint + '</div></div></div>'
          : '<div class="msg m-info"><span class="ic">i</span><div class="b"><div class="t">Not read yet</div>' +
            '<div class="s">' + hint + '</div></div></div>') +
        '<div class="btnrow" style="margin-top:12px">' +
        '<button class="btn ' + (state.done ? 'ter' : 'pri') + '" onclick="setupOpenIntake(\'' + kind + '\')">' +
        (state.done ? 'Upload again' : 'Upload it') + '</button></div></div>'
    }

    var card2 = docCard(2, 'The recognition policy',
      pol.done ? pol.awards + ' awards, ' + pol.budgets + ' budgets' : 'not read yet',
      'The awards your company gives, what each is worth, which budget pays, and who has to sign.',
      pol,
      pol.done
        ? pol.awards + ' awards and ' + pol.budgets + ' budgets came from the policy document.'
        : 'Drop the recognition policy into Policy intake. Every number it proposes is shown with the ' +
          'sentence it came from before anything is written.', 'policy')

    var card3 = docCard(3, 'The flexi band grid',
      grid.done ? grid.cells + ' grid cells set by policy' : 'not read yet',
      'What each band is funded, split across the benefit categories. A separate document because it is ' +
      'a table, not prose — and it is read as one.',
      grid,
      grid.done
        ? grid.cells + ' cells of the band grid were set from the allowance document.'
        : 'Drop the band-wise allowance document into the same screen. Each band is checked against the ' +
          'total the document states for it, and a band that does not add up is refused.', 'grid')

    /* Nothing opens until the admin says so. All three files being in is
       necessary, not sufficient: this is the moment the portal stops being
       set up and starts being used, and the HR team is let in with it. */
    var left = 3 - [people.done, pol.done, grid.done].filter(Boolean).length
    var all = completed()
      ? '<div class="su-cta" style="background:#e6f4ea"><div><div class="t">Setup is complete</div>' +
        '<div class="s">The dashboard and the rest of the portal read from these files.</div></div>' +
        '<button class="btn pri" onclick="go(\'home\')">Open the dashboard</button></div>'
      : '<div class="su-cta"><div><div class="t">' + (at === 3 ? 'Everything is in' : left + ' step' + (left === 1 ? '' : 's') + ' to go') + '</div>' +
        '<div class="s">' + (at === 3 ? 'Complete setup to open the dashboard for you and the HR team. Steps 4 and 5 are optional.'
          : 'The dashboard opens once your people, the recognition policy and the band grid are in.') + '</div></div>' +
        '<button class="btn pri" onclick="setupComplete()"' + (at === 3 ? '' : ' disabled') + '>Complete setup and open dashboard</button></div>'

    return head + stepStrip + note + card1 + card2 + card3 + awardsCard(pol.done) + flexiCard(grid.done) + all
  }

  /* NAV: first item under Setup, because it is where a new company starts. */
  // There is no 'Setup' group in this build, so it goes at the top of Home,
  // beside Policy intake — otherwise it is unreachable once you navigate away.
  var group = NAV.filter(function (s) { return s.g === 'Setup' })[0] ||
    NAV.filter(function (s) { return s.g === 'Home' })[0]
  if (group) group.items.splice(group.g === 'Home' ? 1 : 0, 0,
    { k: 'setup', t: 'Set up your company', ic: 'building', perm: 'hr.config.read' })

  /* The dashboard waits for setup. All three steps, read from what the
     portal holds — not a flag somebody set. */
  function filesDone() {
    return peopleState().done && policyState().done && gridState().done
  }
  // The dashboard opens once the files are in AND the admin has completed setup.
  function done() { return filesDone() && !!marks().completed }
  window.SETUP = { done: done, sync: syncPolicy }

  var origGo = window.go
  if (typeof origGo === 'function') {
    /* Until setup is complete the portal is two screens: setup, and the
       intake the policy documents are read on. Every other destination —
       the dashboard, Awards, Budgets, People — lands back on setup. */
    var OPEN_DURING_SETUP = { setup: 1, policy: 1 }
    window.go = function (page) {
      if (!OPEN_DURING_SETUP[page] && synced && !done()) {
        var args = Array.prototype.slice.call(arguments); args[0] = 'setup'
        return origGo.apply(this, args)
      }
      return origGo.apply(this, arguments)
    }
  }
  // Belt and braces for any path that renders Home without calling go().
  var origHome = PAGES.home
  if (typeof origHome === 'function') {
    PAGES.home = function () {
      // Undecided until the store has been read once — deciding early sent a
      // finished company back to setup on every sign-in.
      if (!synced) {
        syncPolicy().then(function () { if (PAGE === 'home') render() })
        return ''
      }
      if (!done()) {
        setTimeout(function () { if (PAGE === 'home') go('setup') }, 0)
        return PAGES.setup()
      }
      return origHome.apply(this, arguments)
    }
  }
  // Policy intake writes asynchronously; re-read the store after each render
  // so step two ticks over without a reload.
  /* No sidebar until setup is done. The portal is built from the three files,
     so before they are in there is nothing behind any of its links — just
     setup, and the intake screen the policy documents are read on. Hidden
     until the store has been read, too, so a finished company sees at most a
     moment without it rather than a moment of links that should not be there. */
  var shellCss = document.createElement('style')
  shellCss.textContent =
    'body.setupmode .nav,body.setupmode .navtog{display:none!important}' +
    'body.setupmode .main{margin-left:0!important}' +
    'body.setupmode .appbar{left:0!important}' +
    '.setup-back{display:inline-flex;align-items:center;gap:6px;margin:0 0 18px;padding:0;border:0;background:none;' +
    'color:var(--primary);font:inherit;font-size:14px;cursor:pointer}'
  document.head.appendChild(shellCss)
  function expectBar(main) {
    var old = main.querySelector('.su-expect'); if (old) old.remove()
    if (!INTAKE_FOR || done()) return
    var I = window.POLICY_INTAKE && window.POLICY_INTAKE.state
    var want = INTAKE_FOR === 'grid'
      ? { n: 3, t: 'The flexi band grid', f: 'the band-wise allowance document (BFHL-Flexi-Allowance-Bands)' }
      : { n: 2, t: 'The recognition policy', f: 'the recognition and rewards policy (BFHL-Recognition-Policy)' }
    var got = intakeKind(I)
    var el = document.createElement('div')
    el.className = 'su-expect'
    el.style.cssText = 'margin:0 0 14px;font-size:14px'
    el.innerHTML = '<div style="font-size:12px;color:var(--on-surface-var);letter-spacing:.3px">STEP ' + want.n + '</div>' +
      '<div style="font-size:18px;font-weight:500;margin:2px 0 4px">' + want.t + '</div>' +
      '<div class="s" style="color:var(--on-surface-var)">Choose ' + want.f + '.</div>' +
      (got && got !== INTAKE_FOR ? '<div class="msg m-warn" style="margin-top:10px"><span class="ic">!</span><div class="b"><div class="s">' +
        'This file reads as the ' + (got === 'grid' ? 'flexi band grid' : 'recognition policy') + ', not ' + want.t.toLowerCase() +
        '. Applying it fills step ' + (got === 'grid' ? 3 : 2) + ' instead — or choose the other file.</div></div></div>' : '')
    var back = main.querySelector('.setup-back')
    if (back && back.parentNode) back.parentNode.insertBefore(el, back.nextSibling)
    else main.insertBefore(el, main.firstChild)
  }

  function applyBar(main) {
    var I = window.POLICY_INTAKE && window.POLICY_INTAKE.state
    var old = main.querySelector('.su-apply'); if (old) old.remove()
    if (!I || (!I.found && !I.applied)) return
    var bar = document.createElement('div')
    if (I.applied) {
      var a = I.applied
      bar.className = 'su-apply ok'
      bar.innerHTML = '<div><b>&check; Applied.</b> ' + [a.awards ? a.awards + ' awards' : '', a.budgets ? a.budgets + ' budgets' : '',
        a.cells ? a.cells + ' grid cells' : '', a.rules ? a.rules + ' rules' : ''].filter(Boolean).join(', ') +
        ' saved.</div>' + (!done() ? '<button class="btn pri" onclick="go(\'setup\')">Back to setup</button>' : '')
    } else {
      var f = I.found, n = function (k) { return (f[k] || []).filter(function (x) { return x.on !== false }).length }
      var grid = (f.grid || []).filter(function (b) { return b.on && b.ok }).length
      bar.className = 'su-apply'
      bar.innerHTML = '<div><b>Not saved yet.</b> Found ' + (grid ? grid + ' bands' : n('awards') + ' awards, ' + n('budgets') +
        ' budgets and ' + (f.rules || []).length + ' rules') + '. Check them below, then apply.</div>' +
        '<button class="btn pri" onclick="policyApply()"' + (I.busy ? ' disabled' : '') + '>' + (I.busy ? 'Applying…' : 'Apply') + '</button>'
    }
    var head = main.querySelector('.fx-note')
    if (head && head.parentNode) head.parentNode.insertBefore(bar, head.nextSibling)
    else main.insertBefore(bar, main.firstChild)
  }

  function shell() {
    var locked = !synced || !done()
    document.body.classList.toggle('setupmode', locked)
    if (typeof PAGE !== 'undefined' && PAGE === 'policy') {
      var pm = document.getElementById('main'); if (pm) { applyBar(pm); expectBar(pm) }
    }
    if (locked && typeof PAGE !== 'undefined' && PAGE === 'policy') {
      var main = document.getElementById('main')
      if (main && !main.querySelector('.setup-back')) {
        var b = document.createElement('button')
        b.className = 'setup-back'
        b.innerHTML = '&larr; Back to setup'
        b.onclick = function () { go('setup') }
        main.insertBefore(b, main.firstChild)
      }
    }
  }

  var origRender = window.render
  if (typeof origRender === 'function') {
    window.render = function () {
      var out = origRender.apply(this, arguments)
      shell()
      if (typeof PAGE !== 'undefined' && (PAGE === 'setup' || PAGE === 'policy')) {
        syncPolicy().then(function (changed) { if (changed && PAGE === 'setup') origRender(); shell() })
      }
      return out
    }
  }
  syncPolicy()

  /* Land here on first sign-in. Not a redirect on every render — once the
     sheet is in, Home is the right place to be, and being thrown back at a
     setup screen you have finished is how a demo looks broken. */
  var origBoot = window.boot
  if (typeof origBoot === 'function') {
    window.boot = function () {
      // boot() is async: it awaits me_context() before PAGE and CTX mean
      // anything. Reading them synchronously here tested the state of the
      // previous session, so the redirect fired on the wrong runs.
      var out = origBoot.apply(this, arguments)
      Promise.resolve(out).then(function () {
        try {
          // Everyone lands here until the three files are in: the dashboard
          // is built from them, so before that it has nothing true to show.
          // The HR team gets the same screen, read only, naming who to ask.
          syncPolicy().then(function () {
            if (!done() && typeof PAGE !== 'undefined' && PAGE !== 'setup' && PAGE !== 'policy' &&
                typeof CTX !== 'undefined' && CTX) go('setup')
          })
        } catch (e) {}
      }).catch(function () {})
      return out
    }
  }
})()
