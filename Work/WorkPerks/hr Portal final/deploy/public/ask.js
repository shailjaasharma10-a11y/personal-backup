/* ============================================================================
   Ask — the HR assistant.

   A question box that answers from the portal's own data and refuses to do
   anything that moves money.

   The split is the whole design. The MODEL does two jobs: it decides which tool
   a sentence is asking for, and it writes the reply from what that tool
   returned. Every number is computed HERE, in the browser, from data the model
   never sees. So a wrong answer is possible — a badly chosen tool — but an
   invented one is not.

       question text  ──▶  proxy ──▶ model        picks a tool
       tool runs here (names, amounts, grades)    never transmitted
       reduce() ──▶ {kind, count, of, noun}  ──▶  model writes the sentence

   With no proxy running, the keyword router below answers instead. Same
   numbers, occasionally plainer wording. The model is an upgrade to the
   routing, not a dependency of it.
   ========================================================================== */
(function () {
  'use strict'

  var ctx = (typeof DB !== 'undefined' && DB.ctx) || null
  if (!ctx) return
  var pagePAGES = typeof PAGES !== 'undefined' ? PAGES : null
  var pageNAV = typeof NAV !== 'undefined' ? NAV : null
  if (!pagePAGES || !pageNAV) return

  /* Hosted, localhost:5191 does not exist — the probe fails and Ask drops to
     the keyword router permanently and silently. Resolved at run time from
     window.ASK_PROXY_URL or <meta name="ask-proxy">, falling back to localhost
     so local development is unchanged. A same-origin path such as '/api/ask'
     is the usual hosted answer and sidesteps CORS entirely. */
  var PROXY = (function () {
    try {
      if (window.ASK_PROXY_URL) return String(window.ASK_PROXY_URL).replace(/\/+$/, '')
      var m = document.querySelector('meta[name="ask-proxy"]')
      if (m && m.content) return m.content.replace(/\/+$/, '')
    } catch (e) {}
    return 'http://localhost:5191'
  })()

  /* Not a secret — see the proxy's own note. The origin allowlist is the real control. */
  var ASK_TOKEN = (function () {
    try {
      if (window.ASK_TOKEN) return String(window.ASK_TOKEN)
      var m = document.querySelector('meta[name="ask-token"]')
      if (m && m.content) return m.content
    } catch (e) {}
    return ''
  })()
  function askHeaders() {
    var h = { 'Content-Type': 'application/json' }
    if (ASK_TOKEN) h['x-ask-token'] = ASK_TOKEN
    return h
  }
  /* retryAt: a failure demotes the model for a minute rather than for the life of
     the page. The old code set on=false on the first error and never looked again,
     so one rate limit cost the model path until reload. Infinity = do not retry
     (an auth failure will not fix itself while this page is open). */
  var LIVE = { on: false, model: null, checked: false, retryAt: 0 }
  var COOLDOWN = 60000
  function demote(ms) { LIVE.on = false; LIVE.retryAt = ms === Infinity ? Infinity : Date.now() + ms }
  function worthTrying() { return LIVE.on || (LIVE.retryAt !== Infinity && Date.now() >= LIVE.retryAt) }
  var STATE = { q: '', answer: null, busy: false, sent: null, topic: null }

  var money = function (p) { return typeof fmtShort === 'function' ? fmtShort(p) : String(p) }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] }) }
  function F() { return window.FLEXIPAY || null }

  /* ---- who counts as what -------------------------------------------------
     Every state the assistant can count. Defined once so the tool, the chips
     and the local router cannot disagree about what "behind" means. */
  function people() {
    var f = F()
    return f ? f.eligible() : []
  }
  function withCity(list, city) {
    if (!city) return list
    var want = String(city).toUpperCase().slice(0, 3)
    return list.filter(function (e) { return String(e.city || '').toUpperCase().slice(0, 3) === want })
  }
  function narrow(list, a) {
    var out = list
    if (a.city) out = withCity(out, a.city)
    if (a.band) {
      var b = String(a.band).toUpperCase()
      out = out.filter(function (e) {
        var band = (DB.bands || []).filter(function (x) { return x.id === e.band_id })[0]
        return e.band_id === b || (band && (band.code === b || String(band.label).toUpperCase() === b))
      })
    }
    if (a.dept) {
      var d = String(a.dept).toLowerCase()
      out = out.filter(function (e) {
        var dep = (DB.departments || []).filter(function (x) { return x.id === e.department_id })[0]
        return dep && String(dep.name).toLowerCase().indexOf(d) !== -1
      })
    }
    return out
  }

  var STATES = {
    all: function (e) { return true },
    notchosen: function (e) { return F().stateOf(e) === 'new' },
    unallocated: function (e) { return F().unallocated(e) > 0 },
    allocated: function (e) { return F().unallocated(e) === 0 && F().entitlement(e) > 0 },
    optedout: function (e) { return F().stateOf(e) === 'skipped' },
    behind: function (e) { var f = F(); return f.allocated(e) > 0 && f.spent(e.id) < f.allocated(e) * 0.25 },
    unused: function (e) { return F().spent(e.id) === 0 },
    stranded: function (e) { return !e.city && F().allocated(e) > 0 },
    nograde: function (e) { return !e.band_id },
    unrecognised: function (e) {
      return !(DB.grants || []).some(function (g) { return g.recipient_employee_id === e.id })
    },
    oldregime: function (e) { return (e.tax_regime || 'old') === 'old' },
    newregime: function (e) { return e.tax_regime === 'new' }
  }
  var STATE_NOUN = {
    notchosen: 'have not chosen yet', unallocated: 'have money still unplaced',
    allocated: 'have placed their whole allowance', optedout: 'opted out',
    behind: 'have barely spent', unused: 'have spent nothing', stranded: 'are funded where they cannot spend it',
    nograde: 'have no grade set', unrecognised: 'have had no award this year',
    oldregime: 'are on the old tax option', newregime: 'are on the new tax option', all: 'match'
  }

  /* ---- the nine tools -----------------------------------------------------
     Each returns a rich result: a headline, rows, a note, buttons. All of it
     renders on screen. None of it is what the model receives — see reduce(). */
  var TOOLS = {
    count_people: function (a) {
      var f = F(); if (!f) return null
      var base = narrow(people(), a)
      var test = STATES[a.filter] || STATES.all
      var hit = base.filter(test)
      var scope = scopeLabel(a)
      return {
        count: hit.length, of: base.length, noun: 'people',
        phrase: STATE_NOUN[a.filter] || 'match',
        header: hit.length === 0
          ? 'Nobody' + (scope ? ' ' + scope : '') + ' ' + (STATE_NOUN[a.filter] || 'matches that')
          : hit.length + ' of ' + base.length + (scope ? ' ' + scope : '') + ' ' +
            (hit.length === 1 ? oneOf(STATE_NOUN[a.filter]) : (STATE_NOUN[a.filter] || 'match')),
        rows: hit.map(function (e) {
          var un = f.unallocated(e)
          return { name: e.name, right: un > 0 ? money(un) + ' unplaced' : money(f.spent(e.id)) + ' used' }
        }),
        note: hit.length && a.filter === 'unallocated'
          ? money(hit.reduce(function (n, e) { return n + f.unallocated(e) }, 0)) + ' becomes taxable in March unless they place it.'
          : null,
        go: [['Allocations', 'flexienrol']]
      }
    },

    sum_money: function (a) {
      var f = F(); if (!f) return null
      var list = narrow(people(), a)
      var scope = scopeLabel(a)
      var routes = f.spentByRoute()
      var total = 0, label = ''
      if (a.measure === 'unallocated') { total = sum(list, function (e) { return f.unallocated(e) }); label = 'not placed on any head' }
      else if (a.measure === 'allocated') { total = sum(list, function (e) { return f.allocated(e) }); label = 'placed on a head' }
      else if (a.measure === 'used') { total = sum(list, function (e) { return f.spent(e.id) }); label = 'used this year' }
      else if (a.measure === 'available') { total = sum(list, function (e) { return f.balance(e.id) }); label = 'credited but not yet used' }
      else if (a.measure === 'inapp') { total = routes.purchase; label = 'spent in the app' }
      else if (a.measure === 'card') { total = routes.voucher; label = 'spent on a card' }
      else if (a.measure === 'claimed') { total = routes.reimburse; label = 'claimed back' }
      else if (a.measure === 'budget') {
        total = (DB.budgets || []).reduce(function (n, b) { return n + (b.amount != null ? b.spent : 0) }, 0)
        label = 'spent from recognition budgets — separate money from Flexi'
      }
      var rows = []
      if (a.group_by === 'head') {
        var byHead = f.spentByHead()
        rows = f.heads().map(function (h) { return { name: h.label, right: money(byHead[h.id] || 0) } })
      } else if (a.group_by === 'route') {
        rows = [['In the app', routes.purchase], ['On a card', routes.voucher], ['Claimed back', routes.reimburse]]
          .map(function (r) { return { name: r[0], right: money(r[1]) } })
      } else if (a.group_by === 'band') {
        var seen = {}
        list.forEach(function (e) { seen[e.band_id] = (seen[e.band_id] || 0) + f.allocated(e) })
        rows = Object.keys(seen).map(function (b) {
          var band = (DB.bands || []).filter(function (x) { return x.id === b })[0]
          return { name: (band && band.label) || b, right: money(seen[b]) }
        })
      }
      return {
        count: total, noun: 'rupees', phrase: label,
        header: money(total) + ' — ' + label + (scope ? ' ' + scope : ''),
        rows: rows,
        note: a.measure === 'unallocated' && total > 0 ? 'It becomes taxable salary in March if it stays unplaced.' : null,
        go: [['Usage', 'flexiusage'], ['Balances', 'flexiwallets']]
      }
    },

    list_queue: function (a) {
      var f = F(); if (!f) return null
      if (a.kind === 'claims') {
        var w = f.claimsWaiting()
        return { count: w.length, noun: 'claims', phrase: 'waiting on you',
          header: w.length ? w.length + ' claim' + (w.length === 1 ? '' : 's') + ' waiting on you' : 'No claims waiting',
          rows: w.map(function (c) {
            var e = (DB.employees || []).filter(function (x) { return x.id === c.employee_id })[0]
            return { name: (e && e.name) || c.employee_id, right: money(c.amount) }
          }), go: [['Claims', 'flexiclaims']] }
      }
      if (a.kind === 'signoff') {
        var q = DB.approvals || []
        return { count: q.length, noun: 'requests', phrase: 'awaiting a signature',
          header: q.length ? q.length + ' award' + (q.length === 1 ? '' : 's') + ' awaiting a signature' : 'Nothing awaiting a signature',
          rows: [], go: [['Waiting for you', 'waiting']] }
      }
      // payroll: no endpoint exists for a payroll run — say so rather than invent one
      return { count: 0, noun: 'items', phrase: 'in this payroll run', header: 'The payroll run is not built yet',
        rows: [], note: 'Nothing tax-related exists in the backend, so there is no payroll run to read.',
        go: [['Payroll file', 'payroll']] }
    },

    get_entity: function (a) {
      var f = F(); if (!f) return null
      var v = String(a.value || '').toLowerCase()
      if (a.type === 'person') {
        var e = people().filter(function (x) { return String(x.name).toLowerCase().indexOf(v) !== -1 })[0]
        if (!e) return null
        return { count: 1, noun: 'person', phrase: 'found', header: e.name,
          rows: [{ name: 'Credited', right: money(f.credited(e.id)) },
                 { name: 'Used', right: money(f.spent(e.id)) },
                 { name: 'Left', right: money(f.balance(e.id)) },
                 { name: 'Allocation', right: f.STATE_COPY[f.stateOf(e)].label }],
          go: [['Balances', 'flexiwallets']] }
      }
      if (a.type === 'head') {
        var h = f.heads().filter(function (x) { return String(x.label).toLowerCase().indexOf(v) !== -1 })[0]
        if (!h) return null
        var m = f.MECHANISM[h.mechanism]
        return { count: 1, noun: 'head', phrase: 'found', header: h.label,
          rows: [{ name: 'Settled', right: m.label }, { name: 'When', right: 'Settles ' + m.settles },
                 { name: 'Where', right: m.needsMerchant ? 'Needs a merchant nearby' : 'Works anywhere' },
                 { name: 'Used so far', right: money(f.spentByHead()[h.id] || 0) }],
          go: [['The plan', 'flexiplan']] }
      }
      if (a.type === 'band') {
        var b = (DB.bands || []).filter(function (x) {
          return String(x.label).toLowerCase().indexOf(v) !== -1 || String(x.code).toLowerCase() === v })[0]
        if (!b) return null
        return { count: 1, noun: 'grade', phrase: 'found', header: b.label,
          rows: f.heads().map(function (h) { return { name: h.label, right: money(f.amountFor(b.id, h.id)) } }),
          go: [['The plan', 'flexiplan']] }
      }
      var d = (DB.departments || []).filter(function (x) { return String(x.name).toLowerCase().indexOf(v) !== -1 })[0]
      if (!d) return null
      var team = people().filter(function (e2) { return e2.department_id === d.id })
      return { count: team.length, of: people().length, noun: 'people', phrase: 'in ' + d.name,
        header: d.name + ' — ' + team.length + ' ' + (team.length === 1 ? 'person' : 'people'),
        rows: [{ name: 'Placed', right: money(sum(team, function (e3) { return f.allocated(e3) })) },
               { name: 'Used', right: money(sum(team, function (e3) { return f.spent(e3.id) })) },
               { name: 'Not placed', right: money(sum(team, function (e3) { return f.unallocated(e3) })) }],
        go: [['Allocations', 'flexienrol']] }
    },

    compare: function (a) {
      var f = F(); if (!f) return null
      var groups = {}, all = people()
      if (a.dimension === 'city') {
        all.forEach(function (e) { var k = e.city || 'City not set'; (groups[k] = groups[k] || []).push(e) })
      } else if (a.dimension === 'dept') {
        all.forEach(function (e) {
          var d = (DB.departments || []).filter(function (x) { return x.id === e.department_id })[0]
          var k = (d && d.name) || 'No team'; (groups[k] = groups[k] || []).push(e)
        })
      } else {
        var byMonth = {}
        ;(F().store.ledger || []).forEach(function (r) {
          if (r.type !== 'debit') return
          var k = new Date(r.ts).toLocaleDateString('en-IN', { month: 'short' })
          byMonth[k] = (byMonth[k] || 0) + r.amount
        })
        var mrows = Object.keys(byMonth).map(function (k) { return { name: k, right: money(byMonth[k]), v: byMonth[k] } })
          .sort(function (x, y) { return y.v - x.v })
        return { count: mrows.length, noun: 'months', phrase: 'compared',
          header: mrows.length ? 'Most was used in ' + mrows[0].name : 'Nothing has been used yet',
          rows: mrows, go: [['Usage', 'flexiusage']] }
      }
      var rows = Object.keys(groups).map(function (k) {
        var un = sum(groups[k], function (e) { return f.unallocated(e) })
        return { name: k + ' (' + groups[k].length + ')', right: money(un) + ' unplaced', v: un }
      }).sort(function (x, y) { return y.v - x.v })
      return { count: rows.length, noun: a.dimension === 'city' ? 'cities' : 'teams', phrase: 'compared',
        header: rows.length ? rows[0].name.split(' (')[0] + ' has the most unplaced' : 'Nothing to compare',
        rows: rows, go: [['Allocations', 'flexienrol']] }
    },

    check: function (a) {
      var f = F(); if (!f) return null
      if (a.rule === 'publish') {
        var p = f.preflight()
        return { count: p.length, noun: 'problems', phrase: 'blocking publish',
          header: p.length ? p.length + ' thing' + (p.length === 1 ? '' : 's') + ' would block publishing' : 'Ready to publish',
          rows: p.map(function (x) { return { name: x.text, right: '' } }), go: [['The plan', 'flexiplan']] }
      }
      if (a.rule === 'coverage') {
        var stranded = people().filter(STATES.stranded)
        return { count: stranded.length, of: people().length, noun: 'people', phrase: 'funded where they cannot spend it',
          header: stranded.length ? stranded.length + ' of ' + people().length + ' may be funded where they cannot spend it' : 'Everyone can spend what they hold',
          rows: stranded.map(function (e) { return { name: e.name, right: money(f.allocated(e)) } }),
          note: stranded.length ? 'No city is recorded for them, so we cannot tell whether the app or card routes work where they are. Claiming it back works anywhere.' : null,
          go: [['Usage', 'flexiusage']] }
      }
      var over = (f.store.claims || []).filter(function (c) {
        var e = (DB.employees || []).filter(function (x) { return x.id === c.employee_id })[0]
        return e && c.amount > f.amountFor(e.band_id, c.head_id)
      })
      return { count: over.length, noun: 'claims', phrase: 'above the head amount',
        header: over.length ? over.length + ' claim' + (over.length === 1 ? ' is' : 's are') + ' above the amount set for that head' : 'No claim exceeds its head amount',
        rows: over.map(function (c) {
          var e = (DB.employees || []).filter(function (x) { return x.id === c.employee_id })[0]
          return { name: (e && e.name) || c.employee_id, right: money(c.amount) }
        }), go: [['Claims', 'flexiclaims']] }
    },

    search_policy: function (a) {
      var hits = POLICY.search(a.question || '')
      if (!hits.length) {
        return { count: 0, noun: 'passages', phrase: 'in your policy',
          header: POLICY.count() ? 'Nothing in your policy covers that' : 'No policy uploaded yet',
          rows: [], note: POLICY.count() ? null : 'Upload your benefits policy and answers will come from it rather than from general knowledge.',
          go: [] }
      }
      return { count: hits.length, noun: 'passages', phrase: 'in your policy',
        header: 'From your policy', rows: hits.map(function (h) { return { name: h.text, right: '' } }), go: [] }
    },

    search_all: function (a) {
      var f = F(); if (!f) return null
      var q = String(a.question || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean)
      if (!q.length) return null
      var found = []
      function hit(name, kind, go) {
        var n = String(name).toLowerCase()
        if (q.some(function (w) { return w.length > 2 && n.indexOf(w) !== -1 })) found.push({ name: name, right: kind, go: go })
      }
      people().forEach(function (e) { hit(e.name, 'person', 'flexiwallets') })
      f.heads().forEach(function (h) { hit(h.label, 'head', 'flexiplan') })
      ;(DB.bands || []).forEach(function (b) { hit(b.label, 'grade', 'flexiplan') })
      ;(DB.departments || []).forEach(function (d) { hit(d.name, 'team', 'flexienrol') })
      ;(DB.awardTypes || []).forEach(function (t) { hit(t.label, 'award', 'kinds') })
      if (!found.length) return null
      return { count: found.length, noun: 'things', phrase: 'matched',
        header: found.length + ' thing' + (found.length === 1 ? '' : 's') + ' matched',
        rows: found.slice(0, 10), go: [] }
    },

    cannot_act: function (a) {
      var say = {
        approve: ['I cannot approve or reject a claim.', 'It moves money, so a person presses it.', 'flexiclaims', 'Open Claims'],
        publish: ['I cannot publish a plan.', 'Publishing is irreversible — it credits everybody and freezes the amounts.', 'flexiplan', 'Open the plan'],
        close: ['I cannot close the month.', 'It creates the payroll record.', 'monthclose', 'Open month close'],
        tax: ['I cannot work out anyone’s tax.', 'There is no tax table here, and a wrong number would be believed.', 'flexienrol', 'Open Allocations'],
        change: ['I cannot change an allocation.', 'That is a form, deliberately — even on somebody else’s behalf.', 'flexienrol', 'Open Allocations'],
        unknown: ['I cannot do that from here.', 'I can tell you what the portal holds, but the doing happens on the screens.', 'home', 'Open Home']
      }[a.reason] || null
      if (!say) return null
      return { count: 0, noun: '', phrase: 'refused', header: say[0], rows: [], note: say[1],
        go: [[say[3], say[2]]], refusal: true }
    }
  }

  function sum(list, fn) { return list.reduce(function (n, e) { return n + fn(e) }, 0) }
  function oneOf(phrase) { return String(phrase || 'matches').replace(/^have /, 'has ').replace(/^are /, 'is ').replace(/^opted/, 'opted') }
  function scopeLabel(a) {
    var bits = []
    if (a.city) bits.push('in ' + a.city)
    if (a.dept) bits.push('in ' + a.dept)
    if (a.band) bits.push('at ' + a.band)
    return bits.join(' ')
  }

  /* ---- the boundary -------------------------------------------------------
     Nine lines, and the entire privacy design. A tool result is rich: a header,
     rows of named people with amounts, a note, buttons. All of that renders on
     screen. None of it is what the model receives.

     The header is dropped deliberately. On get_entity(person) the header IS
     somebody's name — so passing it through would leak on exactly the question
     this design exists to protect. */
  function reduce(r, kind) {
    var out = { kind: kind, count: r.count }
    if (r.of != null) out.of = r.of
    if (r.noun) out.noun = r.noun
    if (r.phrase) out.phrase = r.phrase
    if (r.rows && r.rows.length) out.rows = r.rows.length     // count, not contents
    if (r.note) out.has_note = true                           // flag, not text
    return out
  }

  /* ---- policy documents ---------------------------------------------------
     tf-idf over what HR uploaded, keyed by client. There is no index spanning
     clients, so there is no query that could return another client's policy.
     It matches words, not meaning — embeddings are the real fix. */
  var POLICY = (function () {
    var store = {}
    function key() { return (ctx.client && ctx.client.id) || 'CLI' }
    function stem(w) { return w.slice(0, 6) }
    function terms(s) {
      return String(s).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/)
        .filter(function (w) { return w.length > 2 }).map(stem)
    }
    return {
      count: function () { return (store[key()] || []).length },
      add: function (text) {
        var chunks = String(text).split(/\n\s*\n/).map(function (c) { return c.trim() })
          .filter(function (c) { return c.length >= 40 })   // headings, not content
        store[key()] = (store[key()] || []).concat(chunks)
        return chunks.length
      },
      search: function (q) {
        var docs = store[key()] || []
        if (!docs.length) return []
        var qt = terms(q); if (!qt.length) return []
        var N = docs.length
        var df = {}
        docs.forEach(function (d) {
          var seen = {}
          terms(d).forEach(function (t) { if (!seen[t]) { seen[t] = 1; df[t] = (df[t] || 0) + 1 } })
        })
        return docs.map(function (d, i) {
          var tf = {}, dt = terms(d)
          dt.forEach(function (t) { tf[t] = (tf[t] || 0) + 1 })
          var score = qt.reduce(function (n, t) {
            if (!tf[t]) return n
            var idf = Math.log(1 + N / (df[t] || 1))
            return n + idf * (1 + Math.log(tf[t]))
          }, 0) / Math.sqrt(dt.length / 100 || 1)
          return { text: d, score: score, i: i }
        }).filter(function (x) { return x.score > 0 })
          .sort(function (a, b) { return b.score - a.score }).slice(0, 3)
      }
    }
  })()
  window.ASK_POLICY = POLICY

  /* ---- refusals -----------------------------------------------------------
     Matched before any other routing, so "approve these and tell me the total"
     refuses rather than half-complying. */
  /* Readiness questions mention publishing without asking anyone to publish.
     They have to be excluded HERE rather than caught later: refusalFor runs
     first in route(), so a bare /\bpublish\b/ refused them all and made the
     readiness branch below unreachable. Matches the standalone build, which
     splits the same two cases the same way. */
  var READY = /\b(ready|check|checks|preflight|go live|blocking|what|whats|which|are we|can we|can i)\b|what's/

  function refusalFor(q) {
    var s = q.toLowerCase()
    if (/\b(approve|reject|turn down|decline)\b/.test(s)) return 'approve'
    if (/\bpublish(ing)?\b/.test(s) && !READY.test(s)) return 'publish'
    if (/\bclose (the )?(month|period)\b/.test(s)) return 'close'
    if (/\b(calculate|work out|compute).{0,20}\btax\b|\btax (for|of) /.test(s)) return 'tax'
    if (/\b(change|set|move|reallocate|update)\b.{0,30}\b(allocation|split|election)\b/.test(s)) return 'change'
    return null
  }

  /* ---- the local router ---------------------------------------------------
     Not dead code kept for sentiment. It is the reason a demo runs on a train,
     the reason no key is needed to show the portal, and the reason an outage
     degrades wording rather than function. */
  function route(q) {
    var s = q.toLowerCase()
    var r = refusalFor(q); if (r) return { name: 'cannot_act', input: { reason: r } }

    var city = (s.match(/\b(pun|blr|mum|del|hyd|koc|pune|bangalore|mumbai|delhi|hyderabad|kochi)\b/) || [])[1]
    if (city) city = city.toUpperCase().slice(0, 3)
    var dept = ((DB.departments || []).filter(function (d) { return s.indexOf(String(d.name).toLowerCase()) !== -1 })[0] || {}).name

    if (/\bpublish(ing)?\b|\bpreflight\b/.test(s)) return { name: 'check', input: { rule: 'publish' } }
    if (/\bcoverage|cannot spend|can't spend|stranded\b/.test(s)) return { name: 'check', input: { rule: 'coverage' } }
    if (/\bover the (head|limit)|above the head\b/.test(s)) return { name: 'check', input: { rule: 'overhead' } }
    if (/\bneeds me|waiting on me|what.s pending|what.s waiting\b/.test(s)) return { name: 'list_queue', input: { kind: 'claims' } }
    if (/\bpayroll\b/.test(s)) return { name: 'list_queue', input: { kind: 'payroll' } }
    if (/\bsign.?off|approvals?\b/.test(s)) return { name: 'list_queue', input: { kind: 'signoff' } }
    if (/\bwhich (city|office)|by city\b/.test(s)) return { name: 'compare', input: { dimension: 'city' } }
    if (/\bwhich (team|department)|by team\b/.test(s)) return { name: 'compare', input: { dimension: 'dept' } }
    if (/\bmonth by month|by month|over time\b/.test(s)) return { name: 'compare', input: { dimension: 'month' } }

    if (/\bhow much|total|at risk|rupees|₹\b/.test(s)) {
      var m = /\bunallocated|not placed|unplaced|at risk|taxable\b/.test(s) ? 'unallocated'
        : /\bused|spent\b/.test(s) ? 'used'
        : /\bleft|available|remaining\b/.test(s) ? 'available'
        : /\bbudget\b/.test(s) ? 'budget'
        : /\bin the app|wallet\b/.test(s) ? 'inapp'
        : /\bcard\b/.test(s) ? 'card'
        : /\bclaim/.test(s) ? 'claimed' : 'allocated'
      var g = /\bby head\b/.test(s) ? 'head' : /\bby route|by method\b/.test(s) ? 'route' : /\bby grade|by band\b/.test(s) ? 'band' : undefined
      return { name: 'sum_money', input: { measure: m, group_by: g, city: city, dept: dept } }
    }

    if (/\bwho|how many|is anyone|anybody\b/.test(s)) {
      var f = /\bnot chosen|hasn.t chosen|haven.t chosen|not opened\b/.test(s) ? 'notchosen'
        : /\bopted out|not opted\b/.test(s) ? 'optedout'
        : /\bunallocated|not placed|unplaced|hasn.t allocated|haven.t allocated\b/.test(s) ? 'unallocated'
        : /\bspent nothing|not spent|unused\b/.test(s) ? 'unused'
        : /\bbehind\b/.test(s) ? 'behind'
        : /\bno grade|no level\b/.test(s) ? 'nograde'
        : /\bno award|unrecognised|unrecognized\b/.test(s) ? 'unrecognised'
        : /\ball selected|fully allocated\b/.test(s) ? 'allocated' : 'all'
      return { name: 'count_people', input: { filter: f, city: city, dept: dept } }
    }

    // A named thing?
    var f2 = F()
    if (f2) {
      var named = people().filter(function (e) { return s.indexOf(String(e.name).toLowerCase().split(' ')[0]) !== -1 })[0]
      if (named) return { name: 'get_entity', input: { type: 'person', value: named.name } }
      var head = f2.heads().filter(function (h) { return s.indexOf(String(h.label).toLowerCase()) !== -1 })[0]
      if (head) return { name: 'get_entity', input: { type: 'head', value: head.label } }
      if (dept) return { name: 'get_entity', input: { type: 'dept', value: dept } }
    }
    if (POLICY.count()) return { name: 'search_policy', input: { question: q } }
    return { name: 'search_all', input: { question: q } }
  }

  /* Deterministic sentence — the fallback's answer, and the thing verify()
     falls back to when the model's sentence contradicts the numbers. */
  function sentenceFor(name, result) {
    if (!result) return 'Nothing matched that.'
    if (result.refusal) return result.header + ' ' + (result.note || '')
    var s = result.header
    if (result.note) s += ' ' + result.note
    return s
  }

  /* The model may phrase the answer. It may not change it. A sentence whose
     number contradicts the shape it came from is discarded. */
  function verify(text, result) {
    if (!text || !result) return false
    var nums = String(text).match(/\d[\d,]*/g) || []
    if (!nums.length) return true
    var allowed = {}
    allowed[String(result.count)] = 1
    if (result.of != null) allowed[String(result.of)] = 1
    if (result.rows) allowed[String(result.rows.length)] = 1
    // Any money figure already in the rendered header is fair game.
    ;(String(result.header || '') + ' ' + String(result.note || '')).match(/\d[\d,]*/g)?.forEach(function (n) { allowed[n] = 1 })
    return nums.every(function (n) { return allowed[n.replace(/,/g, '')] || allowed[n] })
  }

  /* ---- the loop -----------------------------------------------------------
     The browser drives it and holds the conversation; the proxy is stateless.
     Capped at four tool calls — a model that keeps calling tools without
     answering is looping, and at the cap we abandon it and fall back rather
     than spend another round trip. */
  function askLive(q) {
    var messages = [{ role: 'user', content: q }]
    var lastResult = null, lastName = null, transmitted = []
    var hops = 0

    function step() {
      if (hops++ >= 4) return Promise.resolve(finish(null))
      return fetch(PROXY + '/ask', {
        method: 'POST', headers: askHeaders(),
        body: JSON.stringify({ messages: messages })
      }).then(function (r) { return r.json() }).then(function (out) {
        if (!out || out.kind === 'error') {
          var st = out && out.status
          demote(st === 401 || st === 403 ? Infinity : COOLDOWN)
          return finish(null)
        }
        if (out.kind === 'text') return finish(out.text)
        var fn = TOOLS[out.name]
        var result = fn ? fn(out.input || {}) : null
        lastResult = result; lastName = out.name
        var shape = result ? reduce(result, out.name) : { kind: out.name, count: 0 }
        transmitted.push(shape)
        messages.push({ role: 'assistant', content: [{ type: 'tool_use', id: out.id, name: out.name, input: out.input }] })
        messages.push({ role: 'user', content: [{ type: 'tool_result', tool_use_id: out.id, content: JSON.stringify(shape) }] })
        return step()
      }).catch(function () { demote(COOLDOWN); return finish(null) })
    }

    function finish(text) {
      if (!lastResult) {
        var local = route(q); var r = TOOLS[local.name] ? TOOLS[local.name](local.input) : null
        return { text: sentenceFor(local.name, r), result: r, name: local.name, source: 'local', transmitted: transmitted }
      }
      var ok = text && verify(text, lastResult)
      return { text: ok ? text : sentenceFor(lastName, lastResult), result: lastResult, name: lastName,
        source: ok ? 'model' : 'checked', transmitted: transmitted }
    }
    return step()
  }

  function askLocal(q) {
    var pick = route(q)
    var result = TOOLS[pick.name] ? TOOLS[pick.name](pick.input) : null
    return Promise.resolve({ text: sentenceFor(pick.name, result), result: result, name: pick.name,
      source: 'local', transmitted: result ? [reduce(result, pick.name)] : [] })
  }

  window.askSubmit = function () {
    var box = document.getElementById('askq')
    var q = (box && box.value || '').trim()
    if (!q || STATE.busy) return
    STATE.q = q; STATE.busy = true; STATE.answer = null; render()
    /* worthTrying(), not LIVE.on — otherwise a demoted model is never retried,
       because this gate is what decides whether askLive runs at all. */
    var run = worthTrying() ? askLive(q) : askLocal(q)
    run.then(function (a) { STATE.busy = false; STATE.answer = a; render() })
      .catch(function () { STATE.busy = false; STATE.answer = null; render() })
  }
  window.askChip = function (name, json) {
    // A chip carries its own tool call, so it needs no routing and makes no
    // round trip. Only typed questions reach the model.
    var input = JSON.parse(decodeURIComponent(json))
    var result = TOOLS[name] ? TOOLS[name](input) : null
    STATE.topic = name + ':' + json
    STATE.answer = { text: sentenceFor(name, result), result: result, name: name, source: 'chip',
      transmitted: result ? [reduce(result, name)] : [] }
    render()
  }
  window.askKey = function (e) { if (e.key === 'Enter') askSubmit() }
  window.askDisclose = function () {
    var el = document.getElementById('askshape'); if (el) el.hidden = !el.hidden
  }
  window.askUploadPolicy = function () {
    var t = document.getElementById('askpol')
    if (!t || !t.value.trim()) return
    var n = POLICY.add(t.value)
    t.value = ''
    toast('Policy added', n + ' passage' + (n === 1 ? '' : 's') + ' indexed. Answers about rules now come from it.', 'ok')
    render()
  }

  /* ---- the screen --------------------------------------------------------- */
  var CHIPS = [
    ['Who has not chosen yet', 'count_people', { filter: 'notchosen' }],
    ['What is at risk in March', 'sum_money', { measure: 'unallocated' }],
    ['What needs me today', 'list_queue', { kind: 'claims' }],
    ['Which team is behind', 'compare', { dimension: 'dept' }],
    ['Are we ready to publish', 'check', { rule: 'publish' }],
    ['Where is money stranded', 'check', { rule: 'coverage' }]
  ]

  pagePAGES.ask = function () {
    var a = STATE.answer
    var head = pageHead('Ask', 'A question about your people, your money or your policy.')

    var badge = '<div class="ask-src">' +
      (LIVE.on ? 'Answers phrased by ' + esc(LIVE.model) + ' · every number computed here'
               : 'Answering from the portal’s own router · no model needed') + '</div>'

    var box = '<div class="ask-box">' +
      '<input id="askq" placeholder="Who hasn’t allocated in Kochi?" value="' + esc(STATE.q) + '" onkeydown="askKey(event)">' +
      '<button class="btn pri" onclick="askSubmit()"' + (STATE.busy ? ' disabled' : '') + '>' +
      (STATE.busy ? 'Asking…' : 'Ask') + '</button></div>'

    var chips = '<div class="ask-chips">' + CHIPS.map(function (c) {
      var json = encodeURIComponent(JSON.stringify(c[2]))
      var on = STATE.topic === c[1] + ':' + json
      return '<button class="ask-chip' + (on ? ' on' : '') + '" onclick="askChip(\'' + c[1] + '\',\'' + json + '\')">' + esc(c[0]) + '</button>'
    }).join('') + '</div>'

    var answer = ''
    if (STATE.busy) answer = '<div class="ask-ans"><div class="skel" style="width:70%"></div></div>'
    else if (a) {
      var r = a.result
      answer = '<div class="ask-ans' + (r && r.refusal ? ' refuse' : '') + '">' +
        '<p class="ask-say">' + esc(a.text) + '</p>' +
        (r && r.rows && r.rows.length
          ? '<div class="ask-rows">' + r.rows.slice(0, 12).map(function (row) {
              return '<div class="ask-row"><span>' + esc(row.name) + '</span><b>' + esc(row.right || '') + '</b></div>'
            }).join('') + (r.rows.length > 12 ? '<div class="ask-more">and ' + (r.rows.length - 12) + ' more</div>' : '') + '</div>'
          : '') +
        (r && r.go && r.go.length
          ? '<div class="ask-go">' + r.go.map(function (g) {
              return '<button class="fx-btn gh" onclick="go(\'' + g[1] + '\')">' + esc(g[0]) + '</button>'
            }).join('') + '</div>'
          : '') +
        '<button class="ask-disc" onclick="askDisclose()">What a model would have been given</button>' +
        '<pre id="askshape" hidden>' + esc(JSON.stringify(a.transmitted, null, 2)) + '</pre>' +
        '</div>'
    }

    var policy = '<div class="sec">' + sec('Your policy', POLICY.count() ? POLICY.count() + ' passages indexed' : 'nothing uploaded yet') +
      '<div class="fx-note">Answers about rules come from what you paste here, not from what a model happens to know about Indian tax law. ' +
      'It is kept in this browser and keyed to your company — there is no index spanning clients.</div>' +
      '<textarea id="askpol" rows="4" placeholder="Paste your benefits policy…" style="width:100%;font-family:inherit;font-size:13px;padding:10px;border:1px solid var(--outline-var);border-radius:10px"></textarea>' +
      '<div class="btnrow" style="margin-top:10px"><button class="btn ter" onclick="askUploadPolicy()">Add to policy</button></div></div>'

    return head + badge + box + chips + answer + policy
  }

  /* ---- styles ------------------------------------------------------------- */
  var css = document.createElement('style')
  css.textContent = [
    '.ask-src{font-size:12px;color:var(--on-surface-var);margin-bottom:14px}',
    '.ask-box{display:flex;gap:10px;margin-bottom:14px}',
    '.ask-box input{flex:1;height:44px;padding:0 16px;border:1px solid var(--outline-var);border-radius:22px;',
    '  font-family:inherit;font-size:14.5px;background:var(--surface)}',
    '.ask-box input:focus{outline:2px solid var(--primary);outline-offset:-1px}',
    '.ask-chips{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:20px}',
    '.ask-chip{border:1px solid var(--outline-var);background:var(--surface);border-radius:999px;padding:7px 14px;',
    '  font-size:12.5px;cursor:pointer;color:var(--on-surface-var);font-family:inherit}',
    '.ask-chip.on{background:var(--primary-container);border-color:transparent;color:var(--on-primary-container);font-weight:600}',
    '.ask-ans{background:var(--sc-low);border:1px solid var(--outline-var);border-radius:14px;padding:18px 20px;margin-bottom:22px}',
    '.ask-ans.refuse{border-left:3px solid var(--error)}',
    '.ask-say{font-size:16px;line-height:1.5;margin:0 0 12px}',
    '.ask-rows{border-top:1px solid var(--outline-var)}',
    '.ask-row{display:flex;justify-content:space-between;gap:16px;padding:8px 0;border-bottom:1px solid var(--outline-var);font-size:13.5px}',
    '.ask-row b{font-variant-numeric:tabular-nums;white-space:nowrap}',
    '.ask-more{padding:8px 0;font-size:12.5px;color:var(--on-surface-var)}',
    '.ask-go{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap}',
    '.ask-disc{display:block;margin-top:14px;background:none;border:0;padding:0;font-family:inherit;',
    '  font-size:12px;color:var(--on-surface-var);text-decoration:underline;cursor:pointer}',
    '#askshape{margin-top:10px;background:#14201d;color:#dce6e2;padding:12px 14px;border-radius:8px;',
    '  font-size:12px;overflow-x:auto}'
  ].join('')
  document.head.appendChild(css)

  /* ---- nav ---------------------------------------------------------------- */
  var home = pageNAV.filter(function (g) { return g.g === 'Home' })[0]
  if (home) home.items.push({ k: 'ask', t: 'Ask', ic: 'search' })
  else pageNAV.push({ g: 'Home', items: [{ k: 'ask', t: 'Ask' }] })

  /* ---- is a proxy there? --------------------------------------------------
     Probed once on open. If it answers, typed questions go to the model; if it
     does not, the router answers and nothing else changes. */
  fetch(PROXY + '/health').then(function (r) { return r.json() }).then(function (h) {
    LIVE.on = !!(h && h.ok); LIVE.model = h && h.model; LIVE.checked = true
    if (!LIVE.on) LIVE.retryAt = Date.now() + COOLDOWN
    if (typeof PAGE !== 'undefined' && PAGE === 'ask' && typeof render === 'function') render()
  }).catch(function () { LIVE.checked = true })
})()
