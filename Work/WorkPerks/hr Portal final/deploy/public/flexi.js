/* ============================================================================
   Flexi Pay — the screens.

   Two deliverables: a band on the dashboard, and a Flexi section in the nav.

   The band answers one question — what is at risk — by never collapsing the two
   ways this scheme fails. ALLOCATED (did they place it on a head?) and SPENT
   (did they use it?) go wrong independently, so they get a pane each.

   Flexi money is not recognition money. Different ledger, different tax
   treatment, different approval path. Nothing here is ever added to a
   recognition figure, and the section carries its own accent so an HR user can
   see at a glance which kind of money they are looking at.
   ========================================================================== */
(function () {
  'use strict'

  /* ---- MODULE GATE --------------------------------------------------------
     Entitlement is ABSENT, not disabled. A client without Flexi gets no nav
     group, no routes and no band — never a greyed-out item advertising
     something they cannot have. Checked before anything else is defined. */
  var ctx = (typeof DB !== 'undefined' && DB.ctx) || null
  if (!ctx || !ctx.modules || !ctx.modules.flexi) return

  if (!window.FLEXIPAY) return               // data layer absent; add nothing rather than half a feature

  /* PAGES, NAV, TAB and SEL are declared with let/const inside the page, which
     makes them script-scoped rather than properties of window. Classic scripts
     share that scope, so they are reached by bare identifier — the same way
     live-adapter.js reaches them. window.PAGES would be undefined. */
  var pagePAGES = typeof PAGES !== 'undefined' ? PAGES : null
  var pageNAV   = typeof NAV   !== 'undefined' ? NAV   : null
  if (!pagePAGES || !pageNAV) return

  var F = window.FLEXIPAY

  /* fmt and fmtShort are const in the page, so they are script-scoped too and
     window.fmtShort is undefined. Wrapped rather than aliased so the lookup
     happens at call time and this cannot break if load order ever changes.
     Paise in, formatted string out — the only place money becomes text. */
  var money = function (p) { return typeof fmtShort === 'function' ? fmtShort(p) : String(p) }
  var exact = function (p) { return typeof fmt === 'function' ? fmt(p) : String(p) }

  /* ---- accent -------------------------------------------------------------
     One variable override, applied by toggling a class on <body>. Recognition
     keeps the product's primary blue; Flexi runs teal. Not a second stylesheet
     and not a per-element colour — the whole section shifts together or the cue
     is worthless. */
  var css = document.createElement('style')
  css.textContent = [
    'body.flexi-route{--primary:#0b6b63;--primary-container:#cfe9e5;--on-primary-container:#00201d}',

    /* the dashboard band */
    '.fx-band{background:linear-gradient(180deg,#f2f8f7,#eef5f4);border:1px solid #d4e6e3;',
    '  border-radius:16px;padding:18px 20px 20px;margin-bottom:28px}',
    '.fx-bhd{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:16px}',
    '.fx-bt{font-size:15px;font-weight:600;color:#0b3b37;letter-spacing:-.01em}',
    '.fx-bsub{font-size:12px;color:#4a6b67;flex:1;min-width:120px}',
    '.fx-bbtn{border:1px solid #b9d9d4;background:#fff;color:#0b6b63;border-radius:999px;',
    '  padding:5px 13px;font-size:12px;font-weight:500;cursor:pointer;display:inline-flex;align-items:center;gap:6px;',
    '  font-family:inherit}',
    '.fx-bbtn:hover{background:#e9f4f2}',
    '.fx-bbtn .n{background:#0b6b63;color:#fff;border-radius:999px;min-width:17px;height:17px;',
    '  font-size:11px;line-height:17px;text-align:center;padding:0 5px;font-variant-numeric:tabular-nums}',
    '.fx-panes{display:grid;grid-template-columns:1fr 1fr;gap:14px}',
    '.fx-pane{background:#fff;border:1px solid #ddebe9;border-radius:12px;padding:16px 18px;',
    '  display:flex;flex-direction:column;min-height:172px}',
    '.fx-k{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#5f7d79;font-weight:600}',
    '.fx-v{font-size:30px;font-weight:600;color:#12201f;letter-spacing:-.02em;line-height:1.15;margin-top:8px;',
    '  font-variant-numeric:tabular-nums}',
    '.fx-vs{font-size:12px;color:#5f7d79;margin-top:2px}',
    '.fx-bar{height:8px;border-radius:4px;background:#e6eeed;display:flex;overflow:hidden;margin-top:14px}',
    '.fx-leg{display:flex;gap:14px;margin-top:9px;font-size:11.5px;color:#5f7d79;flex-wrap:wrap}',
    '.fx-leg i{width:8px;height:8px;border-radius:2px;display:inline-block;margin-right:5px;vertical-align:-1px}',
    '.fx-leg b{color:#12201f;font-weight:600;font-variant-numeric:tabular-nums}',
    /* pinned to the bottom so the two panes end level whatever the legend does */
    '.fx-strip{margin-top:auto;padding-top:13px;font-size:12px;line-height:1.45;display:flex;gap:7px;align-items:flex-start}',
    '.fx-strip .d{width:6px;height:6px;border-radius:50%;flex:none;margin-top:5px}',
    '.fx-strip.warn .d{background:#b9601a}  .fx-strip.warn{color:#8a4a14}',
    '.fx-strip.good .d{background:#146c2e}  .fx-strip.good{color:#2c5c3a}',
    '@media(max-width:860px){.fx-panes{grid-template-columns:1fr}}',

    /* section chrome */
    '.fx-note{background:var(--sc-low);border:1px solid var(--outline-var);border-radius:12px;',
    '  padding:12px 14px;font-size:12.5px;color:var(--on-surface-var);line-height:1.5;margin-bottom:16px}',
    '.fx-filters{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}',
    '.fx-chip{border:1px solid var(--outline-var);background:var(--surface);border-radius:999px;padding:6px 14px;',
    '  font-size:12.5px;cursor:pointer;color:var(--on-surface-var);font-family:inherit}',
    '.fx-chip.on{background:var(--primary-container);border-color:transparent;color:var(--on-primary-container);font-weight:600}',
    '.fx-grid-amt{width:100%;min-width:980px;border-collapse:collapse}',
    // Seven categories and a total: the grade column must not be squeezed to
    // one letter a line, and the heads wrap onto two lines rather than one long one.
    '.fx-grid-amt th:first-child,.fx-grid-amt td:first-child{white-space:nowrap;min-width:150px;text-align:left}',
    '.fx-grid-amt td:first-child .s{display:block;margin-top:2px}',
    '.fx-grid-amt thead th{white-space:normal;line-height:16px;vertical-align:bottom;min-width:92px}',
    '.fx-grid-amt td.r{white-space:nowrap}',
    '.fx-grid-amt td,.fx-grid-amt th{font-variant-numeric:tabular-nums}',
    '.fx-danger{border:1px solid #f0c9c5;background:#fdf3f2;border-radius:12px;padding:16px 18px}',
    /* The page carries a bare `.sm{position:absolute;top:16px;right:13px}` utility
       (one owner: the step-map collapse button). It collides with the `btn sm` size
       modifier, so any `.btn.sm` is yanked out of flow to the viewport corner. Flexi
       sizes its own small buttons instead of relying on that class. */
    '.fx-act{display:inline-flex;gap:6px;justify-content:flex-end}',
    '.fx-btn{height:32px;padding:0 14px;border-radius:16px;font-size:13px;font-weight:500;',
    '  border:1px solid transparent;cursor:pointer;font-family:inherit;white-space:nowrap}',
    '.fx-btn.pri{background:var(--primary);color:#fff}',
    '.fx-btn.gh{background:transparent;color:var(--primary);border-color:var(--outline-var)}',
    '.fx-btn.gh:hover{background:var(--sc)}'
  ].join('')
  document.head.appendChild(css)

  /* ---- routes -------------------------------------------------------------
     Defined in one place so the nav, the accent and the gate cannot disagree
     about what counts as a Flexi screen. */
  /* These five keys are shared verbatim with the Recognition-Flexi build, which is a
     separate implementation of the same screens (see FLEXI-DECISIONS.md, "Two builds").
     They diverged once — flexiallocations/flexibalances here against flexienrol/flexiwallets
     there — and a link or a deep link written against one build then died in the other.
     The visible titles still differ: this build says Balances where that one says Wallets. */
  /* flexiclaims is deliberately absent. Reimbursement is not something this
     product does: every catalogue row under the seven flexi benefits is buy,
     book or subscribe, and the database has no expense table, no proof column
     and no payout path. my_claims is voucher claims, which is a different
     thing wearing the same word. A screen for a flow neither backend supports
     tells HR about a capability that does not exist.
     The screen itself is still defined below — restore this entry and the nav
     line to bring it back if reimbursement ever becomes real. */
  var ROUTES = ['flexiplan', 'flexienrol', 'flexiusage', 'flexiwallets']
  var isFlexi = function (page) { return ROUTES.indexOf(page) !== -1 }

  /* ---- small shared bits ------------------------------------------------- */
  function headLabel(id) { var h = F.heads().filter(function (x) { return x.id === id })[0]; return h ? h.label : id }
  function headMech(id) { var h = F.heads().filter(function (x) { return x.id === id })[0]; return h ? h.mechanism : null }
  function emp(id) { return ((typeof DB !== 'undefined' && DB.employees) || []).filter(function (e) { return e.id === id })[0] }
  function bandOf(id) { return ((typeof DB !== 'undefined' && DB.bands) || []).filter(function (b) { return b.id === id })[0] }
  function ini(n) { return n ? n.split(' ').map(function (x) { return x[0] }).slice(0, 2).join('') : '?' }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] }) }
  function pc(part, whole) { return whole > 0 ? Math.round(part / whole * 100) : 0 }
  function statePill(s) {
    var c = F.STATE_COPY[s]
    return '<span class="pill p-' + c.tone + '">' + c.label + '</span>'
  }
  var ROUTE_COLOR = { purchase: '#0b6b63', voucher: '#4c9a91', reimburse: '#9dc7c1' }

  /* ======================================================================
     PART 1 — the dashboard band
     ====================================================================== */
  function bandHTML() {
    var t = F.totals()
    var plan = F.plan()
    var routes = F.spentByRoute()
    var through = F.throughYear()

    /* Empty state is "—", never "0%". A real zero and a not-yet-set-up scheme
       look identical as a percentage, and only one of them is a problem. */
    var nothingSet = t.entitlement <= 0

    var allocPct = pc(t.allocated, t.entitlement)

    /* --- left pane: allocated to heads --- */
    var aBig = nothingSet ? '&mdash;' : allocPct + '%'
    var aSub = nothingSet ? 'no amounts set' : 'of ' + money(t.entitlement)
    var aBar = nothingSet ? '' :
      '<div class="fx-bar">' +
        '<i style="width:' + allocPct + '%;background:#0b6b63"></i>' +
        '<i style="width:' + (100 - allocPct) + '%;background:#e0b487"></i>' +
      '</div>' +
      '<div class="fx-leg">' +
        '<span><i style="background:#0b6b63"></i>Placed on a head <b>' + money(t.allocated) + '</b></span>' +
        '<span><i style="background:#e0b487"></i>Not placed <b>' + money(t.unallocated) + '</b></span>' +
      '</div>'
    /* Both states exist. A strip that disappears when things are fine makes the
       good state look like the not-yet-loaded state. */
    var aStrip = t.unallocated > 0
      ? '<div class="fx-strip warn"><span class="d"></span><span>' + money(t.unallocated) +
        ' is taxable in March unless they allocate it</span></div>'
      : '<div class="fx-strip good"><span class="d"></span><span>Everyone has placed their whole allowance</span></div>'

    /* --- right pane: used this year --- */
    var noSpendYet = t.credited <= 0
    var uBig = noSpendYet ? '&mdash;' : money(t.spent)
    var uSub = noSpendYet ? 'nothing to spend yet' : through + '% through the year'
    var totalRouted = routes.purchase + routes.voucher + routes.reimburse
    var uBar = (noSpendYet || totalRouted <= 0) ? '' :
      '<div class="fx-bar">' +
        ['purchase', 'voucher', 'reimburse'].map(function (r) {
          return '<i style="width:' + pc(routes[r], totalRouted) + '%;background:' + ROUTE_COLOR[r] + '"></i>'
        }).join('') +
      '</div>' +
      '<div class="fx-leg">' +
        ['purchase', 'voucher', 'reimburse'].map(function (r) {
          return '<span><i style="background:' + ROUTE_COLOR[r] + '"></i>' + F.MECHANISM[r].label +
                 ' <b>' + money(routes[r]) + '</b></span>'
        }).join('') +
      '</div>'
    /* This strip counted claims waiting on HR. With reimbursement gone there
       are none and never will be, so the warning branch is unreachable and the
       "settled itself" branch is simply true: every route left — in the app, on
       a card — settles as it is used, with nothing to approve. */
    var uStrip = '<div class="fx-strip good"><span class="d"></span>' +
      '<span>Everything used settles as it is spent — nothing to approve</span></div>'

    return '<div class="fx-band">' +
      '<div class="fx-bhd">' +
        '<span class="fx-bt">Flexi Pay</span>' +
        '<span class="fx-bsub">' + esc(ctx.client.name) + ' &middot; ' + esc(plan.name) + '</span>' +
        '<button class="fx-bbtn" onclick="go(\'flexienrol\')">Allocations</button>' +
      '</div>' +
      '<div class="fx-panes">' +
        '<div class="fx-pane">' +
          '<div class="fx-k">Allocated to heads</div>' +
          '<div class="fx-v">' + aBig + '</div><div class="fx-vs">' + aSub + '</div>' +
          aBar + aStrip +
        '</div>' +
        '<div class="fx-pane">' +
          '<div class="fx-k">Used this year</div>' +
          '<div class="fx-v">' + uBig + '</div><div class="fx-vs">' + uSub + '</div>' +
          uBar + uStrip +
        '</div>' +
      '</div>' +
    '</div>'
  }

  /* Placed directly below the top row of stat cards and above the main content
     grid — allowances sit beside recognition, not underneath it. If the anchor
     ever moves or is renamed, append instead: a band in the wrong place beats
     no band at all. */
  function mountBand() {
    // On a slow connection the page can render before the plan has loaded;
    // the band waits for it rather than throwing on a missing plan.
    if (!F.plan()) return
    var main = document.getElementById('main')
    if (!main || document.querySelector('.fx-band')) return
    var wrap = document.createElement('div')
    wrap.innerHTML = bandHTML()
    var band = wrap.firstChild
    var anchor = main.querySelector('.home-grid')
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(band, anchor)
    else main.appendChild(band)
  }

  /* ======================================================================
     PART 2 — the Flexi section
     ====================================================================== */

  /* ---- The plan ---------------------------------------------------------- */
  pagePAGES.flexiplan = function () {
    var tab = (typeof TAB !== 'undefined' && TAB.fx) || 'amounts'
    var plan = F.plan()
    var heads = F.heads()
    var published = plan.status === 'published'

    var head = pageHead('The plan', 'What each grade gets, and what they can spend it on. ' + plan.fy + '.')

    /* Election is a redistribution within the band ceiling, never an increase
       (FLEXI-DECISIONS.md §3), so the two cases are worth naming on the plan itself. */
    var split = plan.allows_election ? 'people may re-split' : 'fixed split'

    var status = '<div class="fx-note"><b>' + esc(plan.name) + '</b> &middot; ' +
      (published ? 'published' : 'draft') + ' &middot; ' + esc(ctx.client.name) + ' &middot; ' + split +
      (published ? '. Published plans do not change mid-year — amounts here are what people were credited.' : '') +
      '</div>'

    var tabs = '<div class="fx-filters">' +
      [['amounts', 'Amounts'], ['heads', 'Heads']].map(function (t) {
        return '<button class="fx-chip ' + (tab === t[0] ? 'on' : '') + '" onclick="TAB.fx=\'' + t[0] + '\';render()">' + t[1] + '</button>'
      }).join('') + '</div>'

    var body
    if (tab === 'heads') {
      body = '<div class="tbl"><table>' +
        '<thead><tr><th style="width:30%">Head</th><th style="width:24%">How it is settled</th>' +
        '<th style="width:22%">When</th><th style="width:24%">Where it works</th></tr></thead><tbody>' +
        heads.map(function (h) {
          var m = F.MECHANISM[h.mechanism]
          return '<tr><td><b>' + esc(h.label) + '</b><span class="s">' + esc(m.how) + '</span></td>' +
            '<td>' + m.label + '</td><td>Settles ' + m.settles + '</td>' +
            '<td>' + (m.needsMerchant ? 'Needs a merchant nearby' : 'Works anywhere') + '</td></tr>'
        }).join('') + '</tbody></table></div>'
    } else {
      var bands = ((typeof DB !== 'undefined' && DB.bands) || []).slice().sort(function (a, b) { return a.rank - b.rank })
      body = '<div class="tbl" style="overflow-x:auto"><table class="fx-grid-amt">' +
        '<thead><tr><th style="text-align:left">Grade</th>' +
        heads.map(function (h) { return '<th class="r">' + esc(h.label) + '</th>' }).join('') +
        '<th class="r">Total</th></tr></thead><tbody>' +
        bands.map(function (b) {
          var has = F.gradeHasAmounts(b.id)
          if (!has) {
            return '<tr><td><b>' + esc(b.label) + '</b></td><td class="r" colspan="' + (heads.length + 1) +
              '"><span class="s">no amounts set</span></td></tr>'
          }
          var total = heads.reduce(function (n, h) { return n + F.amountFor(b.id, h.id) }, 0)
          return '<tr><td><b>' + esc(b.label) + '</b><span class="s">' + esc(b.code) + '</span></td>' +
            heads.map(function (h) { var v = F.amountFor(b.id, h.id); return '<td class="r mono">' + (v ? money(v) : '&mdash;') + '</td>' }).join('') +
            '<td class="r mono"><b>' + money(total) + '</b></td></tr>'
        }).join('') + '</tbody></table></div>'
    }

    /* One irreversible button, with a preflight that refuses and says why.
       No settings sprawl: publishing is the only state change on this screen. */
    var problems = F.preflight()
    var publishBox
    if (published) {
      publishBox = '<div class="fx-note" style="margin-top:20px">This plan is published. ' +
        'Publishing happens once — amounts cannot be edited afterwards, because people have already been credited against them.</div>'
    } else if (problems.length) {
      publishBox = '<div class="fx-danger" style="margin-top:20px"><div style="font-weight:600;margin-bottom:8px">' +
        'Not ready to publish</div><ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.7">' +
        problems.map(function (p) { return '<li>' + esc(p.text) + '</li>' }).join('') +
        '</ul><button class="btn pri" style="margin-top:14px" disabled>Publish the plan</button></div>'
    } else {
      publishBox = '<div class="fx-danger" style="margin-top:20px"><div style="font-weight:600;margin-bottom:6px">' +
        'Publishing cannot be undone</div><p style="font-size:13px;margin:0 0 12px">Everyone gets credited and the amounts freeze for the year.</p>' +
        '<button class="btn pri" onclick="flexiPublish()">Publish the plan</button></div>'
    }

    return head + status + tabs + body + publishBox
  }

  window.flexiPublish = function () {
    return F.publish().then(function (r) {
      if (!r || r.ok === false) {
        var first = (r && r.problems && r.problems[0] && r.problems[0].text) || (r && r.message) || 'It could not be published.'
        toast('Not published', first, 'error')
      } else {
        toast('Published', r.credited + ' people have been credited for the year.', 'ok')
      }
      render()
    })
  }

  /* ---- Allocations ------------------------------------------------------- */
  pagePAGES.flexienrol = function () {
    /* On a plan with allows_election false, nobody can choose anything: everybody
       is funded at their band's grid row and that is the whole story. The four
       states below are all reachable only through an election, so showing them
       would offer a filter that can only ever return everyone or nobody, and
       the explanation underneath would describe a decision no one can make.
       FLEXI-DECISIONS.md section 3 — election is the opt-in complication. */
    var electable = !!F.plan().allows_election

    var filter = (typeof SEL !== 'undefined' && SEL.fxstate) || 'all'
    var list = F.eligible()
    var counts = { all: list.length, new: 0, partial: 0, opted: 0, skipped: 0 }
    list.forEach(function (e) { counts[F.stateOf(e)]++ })
    var shown = (!electable || filter === 'all')
      ? list
      : list.filter(function (e) { return F.stateOf(e) === filter })

    var chips = !electable ? '' : '<div class="fx-filters">' +
      [['all', 'Everyone'], ['new', F.STATE_COPY.new.label], ['partial', F.STATE_COPY.partial.label],
       ['opted', F.STATE_COPY.opted.label], ['skipped', F.STATE_COPY.skipped.label]].map(function (f) {
        return '<button class="fx-chip ' + (filter === f[0] ? 'on' : '') + '" onclick="SEL.fxstate=\'' + f[0] + '\';render()">' +
          f[1] + ' <b>' + counts[f[0]] + '</b></button>'
      }).join('') + '</div>'

    /* The distinction the whole feature turns on, said in words on the screen
       where it decides what somebody is owed. Only true when people can choose;
       on a fixed-split plan it would describe a state nobody can be in. */
    var explain = electable
      ? '<div class="fx-note"><b>Not chosen yet</b> and <b>Not opted in</b> are not the same thing. ' +
        'Somebody who has not chosen gets the default split and keeps their allowance. ' +
        'Somebody who opted out has nothing placed, and all of it is taxable in March.</div>'
      : '<div class="fx-note">This is a <b>fixed split</b>. Everybody is funded at their grade\'s ' +
        'amounts and nobody can move money between components, so none of it is left unplaced ' +
        'and none of it becomes taxable for want of a choice. ' +
        'Turn on re-splitting on a future plan if you want people to decide their own.</div>'

    var rows = shown.map(function (e) {
      var st = F.stateOf(e)
      var ent = F.entitlement(e), alloc = F.allocated(e), un = F.unallocated(e)
      var b = bandOf(e.band_id)
      return '<tr><td><b>' + esc(e.name) + '</b><span class="s">' + esc((b && b.label) || '—') + '</span></td>' +
        '<td>' + statePill(st) + '</td>' +
        '<td class="r mono">' + money(ent) + '</td>' +
        '<td class="r mono">' + money(alloc) + '</td>' +
        '<td class="r mono">' + (un > 0 ? '<b style="color:#8a4a14">' + money(un) + '</b>' : '&mdash;') + '</td></tr>'
    }).join('')

    var ungraded = F.ungraded()
    var ungradedNote = ungraded.length
      ? '<div class="fx-note" style="margin-top:16px"><b>' + ungraded.length + ' ' +
        (ungraded.length === 1 ? 'person has' : 'people have') + ' no grade set</b> — ' +
        esc(ungraded.map(function (e) { return e.name }).join(', ')) +
        '. There is no amounts row to read for them, so they get nothing at all. This is not the same as opting out.</div>'
      : ''

    /* Same screen, two truthful headings. "who has not" presumes a choice. */
    return pageHead('Allocations', electable
      ? 'Who has placed their allowance, and who has not.'
      : 'What each person is funded at, from their grade\'s amounts.') + explain + chips +
      '<div class="tbl"><table><thead><tr>' +
      '<th style="width:26%">Person</th><th style="width:20%">State</th>' +
      '<th class="r" style="width:18%">Allowance</th><th class="r" style="width:18%">Placed</th>' +
      '<th class="r" style="width:18%">Not placed</th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="5"><span class="s">Nobody is in this state.</span></td></tr>') +
      '</tbody></table></div>' + ungradedNote
  }

  /* ---- Usage ------------------------------------------------------------- */
  pagePAGES.flexiusage = function () {
    var routes = F.spentByRoute()
    var byHead = F.spentByHead()
    var t = F.totals()
    var total = routes.purchase + routes.voucher + routes.reimburse

    var cards = '<div class="grid g3" style="margin-bottom:20px">' +
      ['purchase', 'voucher', 'reimburse'].map(function (r) {
        var m = F.MECHANISM[r]
        return '<div class="metric"><div class="k">' + m.label.toUpperCase() + '</div>' +
          '<div class="v mono" style="font-size:24px">' + money(routes[r]) + '</div>' +
          '<div class="c">Settles ' + m.settles + ' &middot; ' + (m.needsMerchant ? 'needs a merchant nearby' : 'works anywhere') + '</div></div>'
      }).join('') + '</div>'

    var unknownCity = F.cityUnknown()
    var coverageNote = unknownCity
      ? '<div class="fx-note"><b>Coverage is unknown for ' + unknownCity + ' of ' + t.people + ' people.</b> ' +
        'Paying in the app or on a card needs a merchant near them, and no city is recorded on the people list yet. ' +
        'Claiming it back works anywhere, so nobody is stuck — but until city is set, we cannot say whether the other two routes are usable.</div>'
      : ''

    var headRows = F.heads().map(function (h) {
      var m = F.MECHANISM[h.mechanism]
      var used = byHead[h.id] || 0
      return '<tr><td><b>' + esc(h.label) + '</b></td><td>' + m.label + '</td>' +
        '<td class="r mono">' + (used ? money(used) : '&mdash;') + '</td>' +
        '<td class="r">' + (total ? pc(used, total) + '%' : '&mdash;') + '</td></tr>'
    }).join('')

    return pageHead('Usage', 'What has actually been used, and how it settled.') + coverageNote + cards +
      '<div class="sec">' + sec('By head') +
      '<div class="tbl"><table><thead><tr><th style="width:40%">Head</th><th style="width:24%">Route</th>' +
      '<th class="r" style="width:20%">Used</th><th class="r" style="width:16%">Share</th></tr></thead><tbody>' +
      headRows + '</tbody></table></div></div>'
  }

  /* ---- Claims ------------------------------------------------------------ */
  pagePAGES.flexiclaims = function () {
    var waiting = F.claimsWaiting()
    var decided = F.store.claims.filter(function (c) { return c.status !== 'waiting' })

    function row(c, isWaiting) {
      var e = emp(c.employee_id)
      var days = Math.round((Date.now() - new Date(c.ts)) / 864e5)
      return '<tr><td><b>' + esc(e ? e.name : c.employee_id) + '</b>' +
        '<span class="s">' + esc(headLabel(c.head_id)) + '</span></td>' +
        '<td class="r mono">' + exact(c.amount) + '</td>' +
        '<td>' + (isWaiting ? days + ' day' + (days === 1 ? '' : 's') : (c.status === 'approved' ? pill('Approved', 'green') : pill('Turned down', 'gray'))) + '</td>' +
        '<td class="r">' + (isWaiting
          ? '<span class="fx-act">' +
            '<button class="fx-btn pri" onclick="flexiDecide(\'' + c.id + '\',\'approve\')">Approve</button>' +
            '<button class="fx-btn gh" onclick="flexiDecide(\'' + c.id + '\',\'reject\')">Turn down</button></span>'
          /* bug 2: this said "settled in payroll" for every decided claim, including
             rejected ones — telling HR that money moved when none did. */
          : '<span class="s">' + (c.status === 'approved' ? 'settles in payroll' : 'no money moved') + '</span>') +
        '</td></tr>'
    }

    var head = pageHead('Claims', 'Money people have already spent and want back. Settles through payroll.')
    var note = '<div class="fx-note">Approving a claim writes it to the ledger and it settles in the next payroll run. ' +
      'Nothing approves itself.</div>'

    var waitingTbl = waiting.length
      ? '<div class="tbl"><table><thead><tr><th style="width:38%">Who and what for</th>' +
        '<th class="r" style="width:18%">Amount</th><th style="width:18%">Waiting</th>' +
        '<th class="r" style="width:26%"></th></tr></thead><tbody>' +
        waiting.map(function (c) { return row(c, true) }).join('') + '</tbody></table></div>'
      : '<div class="msg m-info"><span class="ic">i</span><div class="b"><div class="t">Nothing waiting</div>' +
        '<div class="s">Every claim has been decided.</div></div></div>'

    var decidedTbl = decided.length
      ? '<div class="sec">' + sec('Already decided') +
        '<div class="tbl"><table><thead><tr><th style="width:38%">Who and what for</th>' +
        '<th class="r" style="width:18%">Amount</th><th style="width:18%">Outcome</th>' +
        '<th class="r" style="width:26%"></th></tr></thead><tbody>' +
        decided.map(function (c) { return row(c, false) }).join('') + '</tbody></table></div></div>'
      : ''

    return head + note + waitingTbl + decidedTbl
  }

  window.flexiDecide = function (id, outcome) {
    return F.decideClaim(id, outcome).then(function (r) {
      if (!r || r.ok === false) {
        var code = r && r.error
        toast(code === 'stage_conflict' ? 'Already handled' : 'Not approved',
          code === 'stage_conflict' ? 'A colleague got there first.'
            : code === 'insufficient_balance' ? 'They do not have that much left.'
            : (r && r.message) || 'It could not be decided.', 'error')
      } else if (r.status === 'approved') {
        toast('Approved', 'It settles in the next payroll run.', 'ok')
      } else {
        toast('Turned down', 'No money moved.', 'ok')
      }
      render()
    })
  }

  /* ---- Balances ---------------------------------------------------------- */
  pagePAGES.flexiwallets = function () {
    var list = F.eligible()
    var rows = list.map(function (e) {
      var cr = F.credited(e.id), sp = F.spent(e.id), bal = F.balance(e.id)
      return '<tr><td><div style="display:flex;align-items:center;gap:10px">' +
        '<span class="av" style="width:26px;height:26px;font-size:11px">' + ini(e.name) + '</span>' +
        '<span><b>' + esc(e.name) + '</b></span></div></td>' +
        '<td class="r mono">' + money(cr) + '</td>' +
        '<td class="r mono">' + (sp ? money(sp) : '&mdash;') + '</td>' +
        '<td class="r mono"><b>' + money(bal) + '</b></td>' +
        '<td class="r">' + statePill(F.stateOf(e)) + '</td></tr>'
    }).join('')

    var t = F.totals()
    return pageHead('Balances', 'What each person was credited, what they have used, and what is left.') +
      '<div class="fx-note">Every figure here is added up from the ledger when the screen opens. ' +
      'Nothing is stored as a running total, so what you see is what the ledger says.</div>' +
      '<div class="tbl"><table><thead><tr><th style="width:30%">Person</th>' +
      '<th class="r" style="width:17%">Credited</th><th class="r" style="width:17%">Used</th>' +
      '<th class="r" style="width:17%">Left</th><th class="r" style="width:19%">Allocation</th></tr></thead><tbody>' +
      rows + '</tbody></table>' +
      '<div style="padding:14px 20px;border-top:1px solid var(--outline-var);display:flex;gap:24px;font-size:12.5px;color:var(--on-surface-var)">' +
      '<span>Credited <b style="color:var(--on-surface)">' + money(t.credited) + '</b></span>' +
      '<span>Used <b style="color:var(--on-surface)">' + money(t.spent) + '</b></span>' +
      '<span>Left <b style="color:var(--on-surface)">' + money(t.credited - t.spent) + '</b></span>' +
      '</div></div>'
  }

  /* ---- nav ----------------------------------------------------------------
     Its own group, so Flexi money never reads as part of the recognition
     programme. Claims carries the waiting count, matching how the recognition
     queue already badges itself. */
  /* ---- nav ----------------------------------------------------------------
     The page already carried a "Flexi" group, but it was a placeholder holding
     two screens that are not Flexi Pay: "Plans" pointed at the subscription
     screen (which also sits in Settings as "Company and plan", so it was a
     duplicate), and "Reports" pointed at the recognition monthly numbers.

     Pushing a second group would have put two FLEXI headings in the sidebar, so
     this fills the existing one instead:

       - the duplicate "Plans" entry is dropped; the screen is still reachable
         from Settings, so nothing is orphaned
       - "The monthly numbers" moves to Rewards, where it belongs — it counts
         awards, not allowances, and leaving it under Flexi is exactly the
         which-kind-of-money-is-this confusion the section is meant to prevent

     Both are reversible and neither deletes a screen. */
  var MINE = [
    { k: 'flexiplan', t: 'The plan', ic: 'layers', perm: 'hr.config.read', sub: [
      { k: 'flexiplan', t: 'Amounts', tab: ['fx', 'amounts'] },
      { k: 'flexiplan', t: 'Heads', tab: ['fx', 'heads'] }
    ] },
    { k: 'flexienrol', t: 'Allocations', ic: 'users' },
    { k: 'flexiusage', t: 'Usage', ic: 'bars' },
    { k: 'flexiwallets', t: 'Balances', ic: 'wallet' }
  ]

  var existing = pageNAV.filter(function (g) { return g.g === 'Flexi' })[0]
  if (existing) {
    var strays = existing.items.filter(function (i) { return i.k === 'monthreport' })
    var rewards = pageNAV.filter(function (g) { return g.g === 'Rewards' })[0]
    strays.forEach(function (i) {
      if (!rewards) return
      var already = rewards.items.some(function (x) { return x.k === i.k })
      // Rewards already has a "Reports". Carry the screen's own title across so
      // the group does not end up with two identically-named entries.
      if (!already) rewards.items.push(Object.assign({}, i, { t: 'The monthly numbers' }))
    })
    existing.items = MINE
  } else {
    pageNAV.push({ g: 'Flexi', items: MINE })
  }

  /* ---- wiring -------------------------------------------------------------
     One wrap of render(): set the accent for the current route, and mount the
     band when Home has just been drawn. Wrapped rather than edited into the
     page so nothing in the existing render path is rewritten. */
  /* The gate is checked again on every render, not only at install. Identity and
     client can change mid-session, and a client without Flexi must lose the band
     the moment they do — an entitlement that only applies at page load is not an
     entitlement. */
  function entitled() {
    var c = (typeof DB !== 'undefined' && DB.ctx) || null
    return !!(c && c.modules && c.modules.flexi)
  }

  var crediting = false
  var origRender = window.render
  window.render = function () {
    var out = origRender.apply(this, arguments)
    var on = entitled()
    // The people list can arrive after boot, and joiners appear mid-year. Credit
    // anyone eligible who has not been credited yet. It writes nothing when
    // nobody is missing, and only redraws when it actually credited somebody —
    // otherwise this would render in a loop.
    if (on && F.ready() && !crediting) {
      crediting = true
      F.creditMissing().then(function (r) {
        crediting = false
        if (r && r.credited) render()
      }).catch(function () { crediting = false })
    }
    document.body.classList.toggle('flexi-route', on && isFlexi(typeof PAGE !== 'undefined' ? PAGE : null))
    if (!on) {
      var stale = document.querySelector('.fx-band')
      if (stale) stale.remove()
      return out
    }
    if (typeof PAGE !== 'undefined' && PAGE === 'home') mountBand()
    return out
  }

  /* The default sub-tab, so the nav highlight has something to match on. */
  if (typeof TAB !== 'undefined' && !TAB.fx) TAB.fx = 'amounts'

  /* The rows live in the data layer, so the first paint has to wait for them.
     Until they arrive the screens render their empty state — "—" and "no amounts
     set" — which is the honest thing to show while a fetch is in flight and the
     same thing they would show for a client with no plan. */
  /* The data layer loads its snapshot asynchronously, so wait for it the same way
     live-adapter.js does. Hydrating before it resolves reads a null BASE. */
  var dataReady = (window.PORTAL_DATA && window.PORTAL_DATA.ready) || Promise.resolve()
  dataReady
    .then(function () { return F.hydrate() })
    .then(function () {
      // Only redraw if the app is actually up. In the standalone build the rows
      // arrive instantly, before anybody has signed in, and render() then walks
      // into a null CTX — which killed the load.
      if (typeof CTX !== 'undefined' && CTX && typeof render === 'function') render()
    })
    .catch(function (e) { console.log('[flexi] could not load:', e && e.message) })
})()
