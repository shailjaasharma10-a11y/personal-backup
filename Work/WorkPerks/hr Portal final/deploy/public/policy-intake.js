/* ============================================================================
   Policy intake — HR drops in the policy document, and the recognition
   programme it describes appears immediately.

   The reading is live: text comes out of the PDF, the rules are pulled from it,
   and what was found is on screen before anything is committed. What is NOT
   live is the writing. Nothing in this file changes an award, a budget or a
   rule until a person presses Apply.

   That is a deliberate line. A parser reading "₹2,500" out of a sentence it
   half-understood, and silently becoming the amount every manager can award,
   is the worst failure this product could have — it would be wrong, invisible,
   and about money. So the parse is instant and the write is a decision.

   Every proposal shows the sentence it came from. If HR cannot see why a number
   was proposed, they cannot sensibly approve it.
   ========================================================================== */
(function () {
  'use strict'

  var ctx = (typeof DB !== 'undefined' && DB.ctx) || null
  if (!ctx) return
  var pagePAGES = typeof PAGES !== 'undefined' ? PAGES : null
  var pageNAV = typeof NAV !== 'undefined' ? NAV : null
  if (!pagePAGES || !pageNAV) return

  var S = { name: '', text: '', found: null, busy: false, err: '', applied: null, pages: 0 }
  /* Amounts here are RUPEES — that is how the document writes them and how the
     data layer stores them. The page's formatter takes PAISE, so the conversion
     happens at the display edge and nowhere else. Handing it rupees renders a
     hundredth of the truth: ₹2,500 becomes ₹25, which looks like a small award
     rather than a broken one. */
  var money = function (rupees) {
    return typeof fmtShort === 'function' ? fmtShort(Math.round(Number(rupees) * 100)) : String(rupees)
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] }) }

  /* ---- reading a PDF ------------------------------------------------------
     No library: the portal loads nothing from a CDN, and a policy document is
     not worth a dependency. A PDF is a container of streams; the text sits in
     content streams between BT/ET markers, drawn by Tj and TJ. Most real
     documents compress those streams with Flate, which the browser can undo
     with DecompressionStream.

     This handles the ordinary case — a text PDF exported from Word or Google
     Docs, which is what an HR policy is. It does not do OCR, so a scanned
     document produces nothing, and the screen says so rather than pretending. */
  function inflate(bytes) {
    if (typeof DecompressionStream === 'undefined') return Promise.resolve(null)
    return Promise.resolve().then(function () {
      var ds = new DecompressionStream('deflate')
      var stream = new Blob([bytes]).stream().pipeThrough(ds)
      return new Response(stream).arrayBuffer()
    }).then(function (buf) { return new Uint8Array(buf) })
      .catch(function () {
        // Some writers emit raw deflate without the zlib wrapper.
        try {
          var ds2 = new DecompressionStream('deflate-raw')
          var s2 = new Blob([bytes]).stream().pipeThrough(ds2)
          return new Response(s2).arrayBuffer().then(function (b) { return new Uint8Array(b) })
        } catch (e) { return null }
      })
  }

  function latin(bytes) {
    var out = ''
    for (var i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes[i])
    return out
  }

  /* Pull the drawn strings out of one content stream.

     PDF has no notion of a line of text — it has a cursor that gets moved. So
     the positioning operators are what separate one line from the next, and an
     extractor that only collects the (…) literals runs the whole page together:
     "…POLICY 2026-27" and "3.1 The Spot Award" become "2026-273.1", which takes
     the section number, the year and the sentence boundary with it. T*, Td, TD,
     ' and " each start a new line, so each emits one. */
  function textFromStream(str) {
    var lines = [], line = ''
    var tok = /\((?:\\.|[^\\()])*\)|T\*|\bTd\b|\bTD\b|'|"/g
    var blocks = str.split(/\bBT\b/).slice(1)
    blocks.forEach(function (b) {
      var body = b.split(/\bET\b/)[0]
      var m
      tok.lastIndex = 0
      while ((m = tok.exec(body))) {
        var t = m[0]
        if (t.charAt(0) === '(') {
          line += t.slice(1, -1)
            .replace(/\\([nrtbf])/g, function (_, c) { return { n: '\n', r: '\n', t: ' ', b: '', f: '\n' }[c] })
            .replace(/\\([0-7]{1,3})/g, function (_, o) { return String.fromCharCode(parseInt(o, 8)) })
            .replace(/\\(.)/g, '$1')
        } else {
          if (line.trim()) lines.push(line.trim())
          line = ''
        }
      }
      if (line.trim()) lines.push(line.trim())
      line = ''
    })
    return lines.join('\n')
  }

  function readPdf(buf) {
    var bytes = new Uint8Array(buf)
    var raw = latin(bytes)
    var streams = [], m
    var re = /stream\r?\n?([\s\S]*?)endstream/g
    while ((m = re.exec(raw))) streams.push(m[1])
    S.pages = (raw.match(/\/Type\s*\/Page[^s]/g) || []).length || 1

    return Promise.all(streams.map(function (s) {
      if (/[A-Za-z0-9 ()\[\]<>\/]{40}/.test(s) && /\bBT\b/.test(s)) return Promise.resolve(s)  // already plain
      var arr = new Uint8Array(s.length)
      for (var i = 0; i < s.length; i++) arr[i] = s.charCodeAt(i) & 0xff
      return inflate(arr).then(function (out) { return out ? latin(out) : '' })
    })).then(function (parts) {
      return parts.map(textFromStream).filter(Boolean).join('\n')
    })
  }

  /* ---- reading the rules out of the text ----------------------------------
     Conservative on purpose. It proposes only what it can point at: a label, an
     amount, and the sentence both came from. Anything it is unsure of is left
     for a person, because a missed rule costs HR a minute and a wrong one costs
     them money. */
  function rupees(s) {
    var n = Number(String(s).replace(/[₹,\s]/g, ''))
    if (!isFinite(n)) return null
    if (/lakh|lac/i.test(s)) n = n * 100000
    return Math.round(n)
  }
  var AMT = '(?:₹|rs\\.?|inr)\\s*([\\d,]+(?:\\.\\d+)?)\\s*(lakh|lac)?'

  /* Splitting on a full stop breaks "Rs. 2,500" in half and takes the amount
     with it — and does the same to "3.1" and to any decimal. Abbreviations and
     numbers are masked first, then restored, so a sentence keeps its money. */
  var ABBR = /\b(Rs|INR|No|Sr|Mr|Mrs|Ms|Dr|Inc|Ltd|Pvt|approx|etc|vs|i\.e|e\.g)\.\s*/gi
  function sentences(text) {
    var t = String(text).replace(/\s+/g, ' ')
      .replace(ABBR, function (_, w) { return w + '\u0001 ' })
      .replace(/(\d)\.(\d)/g, '$1\u0002$2')
    return t.split(/(?<=[.;:])\s+|\n+/)
      .map(function (x) { return x.replace(/\u0001/g, '.').replace(/\u0002/g, '.').trim() })
      .filter(function (x) { return x.length > 12 })
  }

  function extract(text) {
    var out = { awards: [], budgets: [], rules: [], heads: [] }
    var seen = {}

    sentences(text).forEach(function (sent) {
      var low = sent.toLowerCase()

      // An award: a name followed by an amount, or an amount followed by a name.
      var am = new RegExp(AMT, 'i').exec(sent)
      if (am) {
        var amount = rupees(am[1] + (am[2] || ''))
        if (amount && amount > 0) {
          // Approval threshold — "above ₹5,000 needs approval"
          if (/\b(above|over|exceed|more than|greater than)\b/.test(low) &&
              /\b(approv|sign.?off|authoris|authoriz)/.test(low)) {
            out.rules.push({ kind: 'threshold', amount: amount, text: sent })
            return
          }
          // A budget — "Engineering has a quarterly budget of ₹6,00,000"
          if (/\bbudget\b/.test(low)) {
            var dept = (DB.departments || []).filter(function (d) {
              return low.indexOf(String(d.name).toLowerCase()) !== -1 })[0]
            out.budgets.push({ dept: dept ? dept.name : null, dept_id: dept ? dept.id : null,
              amount: amount, text: sent })
            return
          }
          // A benefit head — matches a head this plan already has
          var f = window.FLEXIPAY
          if (f) {
            var head = f.heads().filter(function (h) { return low.indexOf(String(h.label).toLowerCase()) !== -1 })[0]
            if (head) { out.heads.push({ head_id: head.id, label: head.label, amount: amount, text: sent }); return }
          }
          // Otherwise: an award, if the sentence names one
          var label = namedAward(sent)
          if (label && !seen['a:' + label.toLowerCase()]) {
            seen['a:' + label.toLowerCase()] = 1
            out.awards.push({ label: label, amount: amount,
              // "carries no approval requirement" is the opposite of needing one.
              requires_approval: /\b(approv|sign.?off)/.test(low) &&
                !/\b(no|not|without|never)\b[^.]{0,30}\b(approv|sign.?off)/.test(low), text: sent })
          }
        }
      }

      // A rule with no amount attached
      // Policies phrase a prohibition several ways — "cannot", "must not", and
      // just as often "No employee may". Matching only the first missed the
      // commonest wording in the document this was tested against.
      if (/\bcannot\b|\bnot be\b|\bmust not\b|\bmay not\b|\bno (employee|one|person|manager)\b/.test(low)
          && /\b(self|themselves|himself|herself|their own|own)\b/.test(low)) {
        out.rules.push({ kind: 'no_self_award', text: sent })
      }
      if (/\bproof\b|\breceipt\b|\bbill\b/.test(low) && /\b(31 january|31st january|january 31)\b/i.test(sent)) {
        out.rules.push({ kind: 'proof_deadline', text: sent })
      }
      if (/\bnot\b/.test(low) && /\b(left|exit|resign|leaver)\b/.test(low)) {
        out.rules.push({ kind: 'no_leaver_award', text: sent })
      }
    })
    return out
  }

  /* Award names are title-cased phrases sitting next to the amount. Kept tight:
     a loose match here invents awards out of ordinary prose. */
  function namedAward(sent) {
    var m = sent.match(/\b((?:[A-Z][a-z]+|of|the|of the)(?:\s+(?:[A-Z][a-z]+|of|the))*\s*(?:Award|Bonus|Voucher|Recognition))\b/)
    // "The Spot Award" is the sentence's grammar, not the award's name.
    if (m) return m[1].trim().replace(/^The\s+/i, '')
    m = sent.match(/\b(Spot|Star|Kudos|Employee of the Month|Long Service|Referral)\b/i)
    return m ? m[1] : null
  }

  /* ---- reading a band grid -----------------------------------------------
     A recognition policy is prose. A band grid is a table, and the two need
     different eyes. sentences() is no use here: it splits on ':' and throws
     away anything under twelve characters, which is exactly what a grid row
     is — "Rs 18,000" goes in the bin. So the grid is read line by line.

     The shape expected is the shape People Ops publishes:

         BAND M1 - MANAGER I
         Mobile handset: Rs 24,000
         ...
         Total for band M1: Rs 83,400

     The total line is not decoration, it is a checksum. If the rows do not add
     up to the figure the document itself states, the band is refused rather
     than applied. A grid wrong by one row pays the wrong amount to everybody
     on that band, every month, and says nothing while it does it. */
  function bandByCode(code) {
    return ((typeof DB !== 'undefined' && DB.bands) || []).filter(function (b) {
      return String(b.code).toUpperCase() === String(code).toUpperCase()
    })[0] || null
  }

  /* Longest label wins. "Work cafes & day passes" and "Work cafes" would both
     match a line naming the first, and the shorter one would quietly take it. */
  function headByLabel(line) {
    var f = window.FLEXIPAY
    var heads = (f && f.heads ? f.heads() : []) || []
    var low = line.toLowerCase(), hit = null
    heads.forEach(function (h) {
      var l = String(h.label).toLowerCase()
      if (l && low.indexOf(l) !== -1 && (!hit || l.length > String(hit.label).length)) hit = h
    })
    return hit
  }

  function parseBandGrid(text) {
    var out = [], cur = null
    String(text).split(/\n+/).forEach(function (raw) {
      var line = raw.trim()
      if (!line) return

      var bm = line.match(/^BAND\s+([A-Za-z]\d)\b\s*[-–—:]?\s*(.*)$/i)
      if (bm) {
        var band = bandByCode(bm[1])
        cur = { code: bm[1].toUpperCase(), band_id: band ? band.id : null,
                label: band ? band.label : (bm[2] || '').trim(),
                cells: [], stated: null, text: line }
        out.push(cur)
        return
      }
      if (!cur) return

      var am = new RegExp(AMT, 'i').exec(line)
      var tm = line.match(/^total\s+for\s+band\b/i)
      if (tm) {
        // The total closes the block. Anything after it belongs to no band.
        if (am) cur.stated = rupees(am[1] + (am[2] || ''))
        cur = null
        return
      }
      if (!am) return
      var head = headByLabel(line)
      if (!head) return
      var amount = rupees(am[1] + (am[2] || ''))
      if (!amount || amount <= 0) return
      if (cur.cells.filter(function (c) { return c.head_id === head.id })[0]) return
      cur.cells.push({ head_id: head.id, label: head.label, amount: amount, text: line })
    })

    out.forEach(function (b) {
      b.sum = b.cells.reduce(function (n, c) { return n + c.amount }, 0)
      b.why = !b.band_id
        ? 'This company has no band with the code ' + b.code + ', so there is nobody to pay.'
        : !b.cells.length
          ? 'No line in this block named a benefit category the plan has.'
          : (b.stated != null && b.stated !== b.sum)
            ? 'The rows add up to ' + money(b.sum) + ', but the document states ' + money(b.stated) +
              '. One of the two is wrong, so neither is applied.'
            : ''
      b.ok = !b.why
      b.on = b.ok
    })
    return out.filter(function (b) { return b.cells.length || b.stated != null })
  }

  /* ---- applying ----------------------------------------------------------
     ONE call, not nine. This used to POST each award, POST each budget and
     PATCH each grid cell directly against the tables. Two things were wrong
     with that, and both are fixed by going through apply_policy():

       1. It could not work hosted. The deployed proxy forwards GET and a named
          list of functions; a POST to a relation is refused. So intake worked
          locally and would have failed silently in production.

       2. It could not write locked rows. Policy is the source of truth now, and
          004 refuses HR edits to policy-set amounts — including, without this,
          the policy's own re-apply. apply_policy() holds the exemption.

     It is also one transaction. Nine separate writes could half-succeed and
     leave amounts from two different documents side by side, with nothing on
     screen to say which was which. */
  function apply(found) {
    var code = function (label) {
      return label.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6)
    }

    var payload = {
      awards: found.awards.filter(function (a) { return a.on }).map(function (a) {
        return { id: 'AWD-' + code(a.label), code: code(a.label), label: a.label,
                 value_kind: 'money', value_amount: a.amount }
      }),
      budgets: found.budgets.filter(function (b) { return b.on && (b.dept_id || b.is_new) }).map(function (b) {
        if (!b.dept_id) b.dept_id = 'DEP-' + codeOf(b.dept)
        return { id: 'BDG-' + b.dept_id.replace('DEP-', '') + '-POL', scope: 'department',
                 scope_id: b.dept_id, amount: b.amount,
                 period: 'quarterly', period_key: '2026-Q3' }
      }),
      heads: found.heads.filter(function (h) { return h.on }).map(function (h) {
        return { head_id: h.head_id, amount: h.amount }
      }),
      /* A head amount and a grid cell are different claims. `heads` says "this
         category is worth X to everybody"; `grid` says "this category is worth
         X to this band". Only a band grid can say the second, so it travels as
         its own list rather than being flattened into the first. */
      grid: (found.grid || []).filter(function (b) { return b.on && b.ok })
        .reduce(function (cells, b) {
          b.cells.forEach(function (c) {
            cells.push({ band_id: b.band_id, head_id: c.head_id, amount: c.amount, code: b.code, label: c.label })
          })
          return cells
        }, []),
      /* Rules were read out of the document and then dropped on the floor —
         parsed, shown, and never written anywhere. They travel now, sentence
         included: the sentence is the audit trail for why a threshold exists. */
      rules: found.rules.map(function (r) {
        return { kind: r.kind, amount: r.amount == null ? null : r.amount, text: r.text }
      })
    }

    // What the portal does not have yet, created by the same call so nothing half-lands.
    payload.new_departments = found.budgets.filter(function (b) { return b.on && b.is_new }).map(function (b) {
      return { id: b.dept_id, name: b.dept, code: codeOf(b.dept) } })
    payload.new_bands = (found.grid || []).filter(function (b) { return b.on && b.ok && b.is_new }).map(function (b) {
      return { id: 'BND-' + b.code, code: b.code, label: b.label } })
    var newHeads = {}
    ;(found.grid || []).forEach(function (b) { if (b.on && b.ok) b.cells.forEach(function (c) {
      if (c.is_new) newHeads['HED-' + codeOf(c.label)] = c.label }) })
    payload.new_heads = Object.keys(newHeads).map(function (id) { return { id: id, label: newHeads[id] } })
    payload.grid.forEach(function (c) {
      if (!c.band_id) c.band_id = 'BND-' + c.code
      if (!c.head_id) c.head_id = 'HED-' + codeOf(c.label)
    })

    return fetch('/db/rest/v1/rpc/apply_policy', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_policy: payload })
    })
      .then(function (r) { return r.json().catch(function () { return null }) })
      .then(function (out) {
        var res = Array.isArray(out) ? out[0] : out

        /* Demand an explicit ok:true rather than testing for ok:false. A domain
           refusal arrives inside a 200 as {ok:false, error, message}, but a
           TRANSPORT error — a missing function, a dead connection — arrives as
           PostgREST's {code, message, hint, details} with no ok at all. Testing
           for false would read that as success and report zero writes, which is
           precisely the silent failure this rewrite exists to remove. */
        if (!res || res.ok !== true) {
          var e = new Error(
            (res && (res.message || res.msg)) || 'The policy could not be applied.')
          e.code = res && (res.error || res.code)
          throw e
        }
        return { awards: res.awards || 0, budgets: res.budgets || 0,
                 heads: res.grid_cells || 0, cells: res.band_cells || 0,
                 rules: res.rules || 0 }
      })
  }

  /* ---- handlers ----------------------------------------------------------- */
  /* ---- reading with Claude ------------------------------------------------
     The file goes to policy-reader (ask/policy-reader.mjs), which holds the API
     key and hands it to Claude as-is — PDFs are read natively, whatever made
     them. What comes back is mapped onto this screen's own shape below, so
     everything after this point (the review, the checkboxes, Apply) is the same
     whichever reader ran. If the reader is not running, the built-in reader
     takes over and the screen says so rather than pretending nothing changed. */
  // On a laptop the reader is the local service; on the hosted site it is the
  // Vercel function beside this page, which takes files up to about 3 MB.
  var LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)
  var READER_URL = window.POLICY_READER_URL || (LOCAL ? 'http://localhost:5192/read' : '/api/policy-reader')
  var READER_MAX = LOCAL ? 22 * 1024 * 1024 : 3.3 * 1024 * 1024

  function toBase64(buf) {
    var bytes = new Uint8Array(buf), out = '', CH = 0x8000
    for (var i = 0; i < bytes.length; i += CH) out += String.fromCharCode.apply(null, bytes.subarray(i, i + CH))
    return btoa(out)
  }
  function norm(x) { return String(x || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ' ').trim() }
  function codeOf(label) { return String(label || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || 'X' }
  function matchBy(list, name, keys) {
    var n = norm(name)
    if (!n) return null
    var exact = list.filter(function (x) { return keys.some(function (k) { return norm(x[k]) === n }) })[0]
    if (exact) return exact
    return list.filter(function (x) { return keys.some(function (k) {
      var v = norm(x[k]); return v && v.length > 2 && (n.indexOf(v) !== -1 || v.indexOf(n) !== -1) }) })[0] || null
  }

  function readWithClaude(file, buf, onProgress) {
    var F = window.FLEXIPAY
    var body = {
      file: { name: file.name, media_type: file.type || '', data: toBase64(buf) },
      portal: {
        departments: ((typeof DB !== 'undefined' && DB.departments) || []).map(function (d) { return d.name }),
        bands: ((typeof DB !== 'undefined' && DB.bands) || []).map(function (b) { return { code: b.code, label: b.label } }),
        heads: F ? F.heads().map(function (h) { return h.label }) : []
      }
    }
    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null
    var timer = ctl ? setTimeout(function () { ctl.abort() }, 240000) : null
    if (buf.byteLength > READER_MAX) {
      var big = new Error('The file is ' + (buf.byteLength / 1048576).toFixed(1) + ' MB; the document reader takes up to ' +
        Math.floor(READER_MAX / 1048576) + ' MB' + (LOCAL ? '' : ' on the hosted site') + '.')
      big.code = 'too_big'
      return Promise.reject(big)
    }
    var pass = ''
    try { pass = localStorage.getItem('workperks.reader.pass') || '' } catch (e) {}
    return fetch(READER_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-reader-key': pass },
      body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
      .then(function (r) {
        // The reader streams one JSON object per line while Claude works; refusals
        // before it starts (no key, passcode) come back as ordinary JSON.
        var ct = r.headers.get('content-type') || ''
        if (ct.indexOf('ndjson') === -1 || !r.body || !r.body.getReader) {
          return r.json().then(function (j) { return { status: r.status, body: j } })
        }
        var rd = r.body.getReader(), dec = new TextDecoder(), pending = '', final = null
        var pump = function () {
          return rd.read().then(function (chunk) {
            if (chunk.done) return { status: r.status, body: final || { ok: false, message: 'The reader stopped before it finished.' } }
            pending += dec.decode(chunk.value, { stream: true })
            var lines = pending.split('\n'); pending = lines.pop()
            lines.forEach(function (ln) {
              if (!ln.trim()) return
              var o; try { o = JSON.parse(ln) } catch (e) { return }
              if (o.type === 'progress') { if (onProgress) onProgress(o) }
              else final = o
            })
            return pump()
          })
        }
        return pump()
      })
      .then(function (res) {
        if (timer) clearTimeout(timer)
        if (res.body && res.body.ok) return res.body.result
        var e = new Error((res.body && res.body.message) || 'The document reader could not read that file.')
        e.code = (res.body && res.body.code) || 'read_failed'
        throw e
      }, function (err) {
        if (timer) clearTimeout(timer)
        var e = new Error(err && err.name === 'AbortError' ? 'The document reader took too long.' : 'The document reader is not running.')
        e.code = 'unreachable'
        throw e
      })
  }

  /* Claude's answer, in this screen's shape. Departments, bands and benefit
     categories the portal does not have yet are marked new — Apply creates
     them — instead of being dropped, which is what the built-in reader did. */
  function fromClaude(r) {
    var depts = (typeof DB !== 'undefined' && DB.departments) || []
    var bands = (typeof DB !== 'undefined' && DB.bands) || []
    var F = window.FLEXIPAY, heads = F ? F.heads() : []
    var out = { awards: [], budgets: [], rules: [], heads: [], grid: [] }
    var seen = {}
    ;(r.awards || []).forEach(function (a) {
      if (!(a.amount > 0) || seen[norm(a.label)]) return
      seen[norm(a.label)] = 1
      out.awards.push({ label: a.label, amount: Math.round(a.amount), requires_approval: !!a.requires_approval, text: a.source, on: true })
    })
    ;(r.budgets || []).forEach(function (b) {
      if (!(b.amount > 0)) return
      var d = matchBy(depts, b.department, ['name', 'code'])
      // The portal's budgets are quarterly; say so when the document's period was different.
      var q = b.period === 'annual' ? Math.round(b.amount / 4) : b.period === 'monthly' ? b.amount * 3 : b.amount
      out.budgets.push({ dept: d ? d.name : b.department, dept_id: d ? d.id : null, is_new: !d, amount: q,
        text: b.source + (b.period !== 'quarterly' ? '  [' + b.period + ' ' + money(b.amount) + ', shown per quarter]' : ''), on: true })
    })
    ;(r.rules || []).forEach(function (x) { out.rules.push({ kind: x.kind, amount: x.amount == null ? null : x.amount, text: x.text }) })
    ;(r.grid || []).forEach(function (g) {
      var band = matchBy(bands, g.band, ['code']) || matchBy(bands, g.band_label, ['label'])
      var cells = [], used = {}
      ;(g.cells || []).forEach(function (c) {
        if (!(c.amount > 0)) return
        var h = matchBy(heads, c.category, ['label'])
        var key = h ? h.id : 'new:' + norm(c.category)
        if (used[key]) return
        used[key] = 1
        cells.push({ head_id: h ? h.id : null, label: h ? h.label : c.category, is_new: !h, amount: Math.round(c.amount), text: g.source })
      })
      var sum = cells.reduce(function (n, c) { return n + c.amount }, 0)
      var stated = g.stated_total == null ? null : Math.round(g.stated_total)
      var why = !cells.length ? 'No amounts were found for this band.'
        : (stated != null && stated !== sum) ? 'The rows add up to ' + money(sum) + ', but the document states ' + money(stated) +
          '. Check the document before applying this band.' : ''
      out.grid.push({ code: band ? band.code : codeOf(g.band), band_id: band ? band.id : null, is_new: !band,
        label: band ? band.label : (g.band_label || g.band), cells: cells, stated: stated, sum: sum, text: g.source,
        why: why, ok: !why, on: !why })
    })
    return out
  }

  /* The reader's passcode, entered once per browser, then the same file again. */
  window.policyReaderPass = function () {
    var v = (document.getElementById('readerpass') || {}).value || ''
    if (!v.trim() || !S._file) return
    try { localStorage.setItem('workperks.reader.pass', v.trim()) } catch (e) {}
    policyFile({ files: [S._file] })
  }

  /* ---- the live panel while Claude reads -------------------------------- */
  var clock = null
  function startClock() { stopClock(); clock = setInterval(paintProgress, 1000) }
  function stopClock() { if (clock) { clearInterval(clock); clock = null } }
  var STAGES = [['uploading', 'Sending the file'], ['sent', 'Claude has the document'],
    ['reading', 'Reading it page by page'], ['writing', 'Writing out what it found']]
  function progressHTML() {
    var P = S.progress || {}
    var secs = P.t0 ? Math.floor((Date.now() - P.t0) / 1000) : 0
    var order = { uploading: 0, sent: 1, reading: 2, thinking: 2, writing: 3 }
    var at = order[P.stage] || 0
    var steps = STAGES.map(function (st, i) {
      var state = i < at ? 'done' : i === at ? 'now' : 'todo'
      return '<div class="rp-st ' + state + '"><span class="rp-dot">' + (state === 'done' ? '&check;' : '') + '</span>' +
        st[1] + (i === 0 && P.kb ? ' · ' + P.kb + ' KB' : '') + '</div>'
    }).join('')
    var f = P.found
    var found = f ? '<div class="rp-found">Found so far: <b>' + f.awards + '</b> awards · <b>' + f.budgets + '</b> budgets · <b>' +
      f.rules + '</b> rules · <b>' + f.bands + '</b> bands</div>' : ''
    var think = P.thinking && at < 3 ? '<div class="rp-think">' + esc(P.thinking) + '</div>' : ''
    return '<div class="rp-head"><span>Claude is reading <b>' + esc(S.name) + '</b></span><span class="rp-clock mono">' +
      Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0') + '</span></div>' +
      '<div class="rp-steps">' + steps + '</div>' + think + found +
      '<div class="rp-note">A policy usually takes 20 seconds to a minute or two, depending on its length.</div>'
  }
  function paintProgress() {
    var el = document.getElementById('readprog')
    if (el) el.innerHTML = progressHTML()
  }

  window.policyFile = function (input) {
    var file = input && input.files && input.files[0]
    if (!file) return
    S.name = file.name; S.busy = true; S.err = ''; S.found = null; S.applied = null; render()

    var isPdf = /\.pdf$/i.test(file.name) || file.type === 'application/pdf'
    var reader = new FileReader()
    reader.onload = function () {
      var done = function (text) {
        S.text = text || ''
        S.busy = false
        if (!S.text.trim()) {
          S.err = isPdf
            ? 'No text came out of that PDF. If it is a scan, the words are pixels — export a text PDF, or paste the policy below.'
            : 'That file had no readable text in it.'
          render(); return
        }
        S.found = extract(S.text)
        S.found.grid = parseBandGrid(S.text)
        // Everything starts selected: HR is confirming a reading, not doing data entry.
        // Except a band that failed its own checksum, which parseBandGrid leaves off.
        ;['awards', 'budgets', 'heads'].forEach(function (k) {
          S.found[k].forEach(function (x) { x.on = true })
        })
        /* A band grid names its categories once per band. The sentence reader
           sees the same seven labels six times over and proposes one flat
           amount per head from whichever band it read last — a silent
           overwrite of every band with one band's numbers. When a grid is
           present it is the better reading, so the flat one stands down. */
        if (S.found.grid.length) S.found.heads = []
        if (window.ASK_POLICY) window.ASK_POLICY.add(S.text)   // Ask answers from it too
        render()
      }
      var kb = Math.max(1, Math.round(reader.result.byteLength / 1024))
      var builtIn = function () {
        var t1 = performance.now()
        var measured = function (text) {
          S.stats = { by: 'built-in', kb: kb, pages: isPdf ? S.pages : 0, chars: (text || '').length,
            ms: Math.round(performance.now() - t1) }
          done(text)
        }
        if (isPdf) readPdf(reader.result).then(measured).catch(function () { measured('') })
        else measured(new TextDecoder().decode(reader.result))
      }
      S.reader = 'claude'; S.readerNote = ''; S.readerLocked = false; S.notes = []
      S._file = file; S._buf = reader.result
      S.progress = { stage: 'uploading', kb: kb, t0: Date.now() }
      render(); startClock()
      readWithClaude(file, reader.result, function (p) {
        S.progress = Object.assign({}, S.progress, p, { found: p.found || S.progress.found, thinking: p.thinking || S.progress.thinking })
        paintProgress()
      }).then(function (result) {
        stopClock()
        S.stats = { by: 'claude', kb: kb, secs: Math.round((Date.now() - S.progress.t0) / 1000) }
        S.busy = false; S.text = ''
        S.found = fromClaude(result)
        S.notes = result.notes || []
        S.docType = result.doc_type
        render()
      }).catch(function (e) {
        stopClock()
        // Not running, no key, or it failed: the built-in reader tries, and the screen says which ran.
        S.reader = 'built-in'
        S.readerLocked = e.code === 'locked'
        S.readerNote = e.code === 'locked' ? e.message + ' Until then the built-in reader is used, which only understands simple documents.'
          : e.code === 'unreachable' || e.code === 'no_key'
          ? e.message + ' Read with the built-in reader instead, which only understands simple documents.'
          : 'Claude could not read it (' + e.message + '). Tried the built-in reader instead.'
        builtIn()
      })
    }
    reader.onerror = function () { S.busy = false; S.err = 'That file could not be read.'; render() }
    reader.readAsArrayBuffer(file)
  }

  window.policyToggle = function (kind, i) {
    if (!S.found || !S.found[kind] || !S.found[kind][i]) return
    var row = S.found[kind][i]
    // A band that does not add up cannot be ticked back on. The checkbox is
    // disabled in the markup; this is the same refusal for anyone calling it
    // from the console.
    if (kind === 'grid' && !row.ok) return
    row.on = !row.on
    render()
  }

  window.policyApply = function () {
    if (!S.found) return
    S.busy = true; render()
    apply(S.found).catch(function (err) {
      /* Nothing was written — apply_policy is one transaction, so a refusal
         means none of it landed, not some of it. */
      S.busy = false
      S.err = err && err.message ? err.message : 'The policy could not be applied.'
      S.applied = null
      render()
      return null
    }).then(function (made) {
      if (!made) return
      S.busy = false; S.applied = made
      // Re-read so the Awards and Budgets screens show it without a reload.
      var jobs = []
      if (window.FLEXIPAY) jobs.push(FLEXIPAY.hydrate())
      // live-adapter exports this on window, not on LIVE_BACKEND — testing the
      // latter skipped the re-read, so budgets just written never reached the page.
      var refresh = (window.LIVE_BACKEND && LIVE_BACKEND.refreshFigures) || window.refreshFigures
      if (typeof refresh === 'function') jobs.push(refresh())
      // The award list on screen is built from what the caller may GRANT, which
      // a brand-new award type is not until a rule exists for it. Merge the
      // written rows in so they are visible immediately, marked as coming from
      // policy and carrying no grants yet.
      // Awards and the rules that say who may give them, re-read the way
      // sign-in reads them. The hand-merge this replaces pushed RUPEES into a
      // list the page reads as PAISE — a ₹2,500 Spot Award showed as ₹25 — and
      // brought no rules, so every new award read "Nobody can give this".
      if (window.LIVE_BACKEND && LIVE_BACKEND.reseed) jobs.push(LIVE_BACKEND.reseed().catch(function () {}))
      Promise.all(jobs).then(function () {
        var parts = []
        if (made.awards) parts.push(made.awards + ' award' + (made.awards === 1 ? '' : 's'))
        if (made.budgets) parts.push(made.budgets + ' budget' + (made.budgets === 1 ? '' : 's'))
        if (made.heads) parts.push(made.heads + ' head amount' + (made.heads === 1 ? '' : 's'))
        if (made.cells) parts.push(made.cells + ' grid cell' + (made.cells === 1 ? '' : 's'))
        if (made.rules) parts.push(made.rules + ' rule' + (made.rules === 1 ? '' : 's'))
        toast('Applied', (parts.length ? parts.join(', ') : 'Nothing') + ' written.', 'ok')
        render()
      })
    })
  }

  window.policyPasteApply = function () {
    var t = document.getElementById('polpaste')
    if (!t || !t.value.trim()) return
    S.name = 'pasted text'; S.text = t.value; S.err = ''
    S.found = extract(S.text)
    S.found.grid = parseBandGrid(S.text)
    ;['awards', 'budgets', 'heads'].forEach(function (k) { S.found[k].forEach(function (x) { x.on = true }) })
    if (S.found.grid.length) S.found.heads = []
    if (window.ASK_POLICY) window.ASK_POLICY.add(S.text)
    render()
  }

  /* ---- the screen --------------------------------------------------------- */
  pagePAGES.policy = function () {
    var head = pageHead('Policy intake', 'Drop in the policy document. What it says about recognition appears here.')

    var note = '<div class="fx-note"><b>Claude reads it; you decide what is saved.</b> ' +
      'Everything found is shown with the sentence it came from, and nothing changes an award, a budget or an ' +
      'amount until you press Apply.</div>'

    var drop = '<div class="pol-drop">' +
      '<input type="file" id="polfile" accept=".pdf,.txt,.md,text/plain,application/pdf" onchange="policyFile(this)" hidden>' +
      '<button class="btn pri" onclick="document.getElementById(\'polfile\').click()">Choose a policy file</button>' +
      '<span class="pol-hint">PDF, text or markdown' + (S.name ? ' · <b>' + esc(S.name) + '</b>' +
        (S.stats && S.found ? ' · <span style="color:' + (S.stats.by === 'claude' ? 'var(--ok,#146c2e)' : 'var(--on-surface-var)') + '">' +
          (S.stats.by === 'claude' ? 'read by Claude in ' + S.stats.secs + ' s'
            : 'built-in reader: ' + (S.stats.pages ? S.stats.pages + ' pages, ' : '') + S.stats.chars.toLocaleString('en-IN') +
              ' characters from ' + S.stats.kb + ' KB in ' + S.stats.ms + ' ms') + '</span>' : '') : '') + '</span>' +
      (S.readerNote ? '<div class="msg m-warn" style="margin-top:10px;width:100%"><span class="ic">!</span><div class="b"><div class="s">' + esc(S.readerNote) + '</div>' +
        (S.readerLocked ? '<div style="display:flex;gap:8px;margin-top:10px;align-items:center">' +
          '<input id="readerpass" type="password" placeholder="Reader passcode" style="height:34px;padding:0 10px;border:1px solid var(--outline);border-radius:8px;font:inherit">' +
          '<button class="btn pri" style="height:34px" onclick="policyReaderPass()">Read it with Claude</button></div>' : '') +
        '</div></div>' : '') +
      ((S.notes || []).length ? '<div class="msg m-info" style="margin-top:10px;width:100%"><span class="ic">i</span><div class="b"><div class="t">Left out, and why</div><div class="s">' +
        S.notes.map(esc).join('<br>') + '</div></div></div>' : '') +
      '</div>'

    if (S.busy) return head + note + drop + (S.reader === 'claude'
      ? '<div class="card rp" id="readprog">' + progressHTML() + '</div>'
      : '<div class="card" style="padding:18px"><div class="s">Reading with the built-in reader…</div></div>')
    if (S.err) return head + note + drop +
      '<div class="msg m-warn"><span class="ic">!</span><div class="b"><div class="t">Nothing readable</div>' +
      '<div class="s">' + esc(S.err) + '</div></div></div>' + pasteBox()

    if (!S.found) return head + note + drop + pasteBox()

    var f = S.found
    var grid = f.grid || []
    var total = f.awards.length + f.budgets.length + f.heads.length + f.rules.length + grid.length
    if (!total) {
      return head + note + drop +
        '<div class="msg m-info"><span class="ic">i</span><div class="b"><div class="t">Read it, found no rules</div>' +
        '<div class="s">The text came out fine, but nothing in it looked like an award, a budget or an amount. ' +
        'Nothing has been changed.</div></div></div>' + pasteBox()
    }

    function group(kind, title, rows, render1) {
      if (!rows.length) return ''
      return '<div class="sec">' + sec(title, rows.length + ' found') +
        '<div class="tbl"><table><tbody>' + rows.map(function (r, i) {
          return '<tr><td style="width:30px"><input type="checkbox"' + (r.on ? ' checked' : '') +
            ' onchange="policyToggle(\'' + kind + '\',' + i + ')"></td>' + render1(r) +
            '<td class="s" style="color:var(--on-surface-var);font-size:12px">“' + esc(String(r.text).slice(0, 110)) + '”</td></tr>'
        }).join('') + '</tbody></table></div></div>'
    }

    var body =
      group('awards', 'Awards', f.awards, function (r) {
        return '<td><b>' + esc(r.label) + '</b>' + (r.requires_approval ? '<span class="s">needs a signature</span>' : '') + '</td>' +
               '<td class="r mono">' + money(r.amount) + '</td>' }) +
      group('budgets', 'Budgets', f.budgets, function (r) {
        return '<td><b>' + esc(r.dept || 'Company-wide') + '</b>' + (r.is_new ? ' <span class="pol-new">new</span>' : '') + '</td><td class="r mono">' + money(r.amount) + '</td>' }) +
      group('heads', 'Flexi head amounts', f.heads, function (r) {
        return '<td><b>' + esc(r.label) + '</b></td><td class="r mono">' + money(r.amount) + '</td>' }) +
      gridSection(grid)

    var rules = f.rules.length
      ? '<div class="sec">' + sec('Rules it noticed', 'applied on Apply') +
        '<div class="tbl"><table><tbody>' + f.rules.map(function (r) {
          var name = { threshold: 'Awards above ' + money(r.amount || 0) + ' need a signature',
            no_self_award: 'Nobody may award themselves', proof_deadline: 'Proof by 31 January',
            no_leaver_award: 'No award to somebody who has left' }[r.kind] || r.kind
          return '<tr><td><b>' + esc(name) + '</b></td><td class="s" style="color:var(--on-surface-var);font-size:12px">“' +
            esc(String(r.text).slice(0, 110)) + '”</td></tr>'
        }).join('') + '</tbody></table></div>' +
        '<div class="fx-note" style="margin-top:12px">Every rule here is recorded against this company with the ' +
        'sentence it came from. A signature threshold is applied to the awards it covers, and a proof deadline ' +
        'becomes the claim cut-off. Awarding yourself and awarding somebody who has left are refused by the ' +
        'product already, so those are recorded rather than switched on.</div></div>'
      : ''

    var applied = S.applied
      ? '<div class="msg m-ok" style="margin-top:8px"><span class="ic">&check;</span><div class="b">' +
        '<div class="t">Applied</div><div class="s">' + S.applied.awards + ' awards, ' + S.applied.budgets +
        ' budgets, ' + S.applied.heads + ' head amounts and ' + (S.applied.cells || 0) +
        ' band grid cells written. They are on the Awards, Budgets and plan screens now.</div></div></div>'
      : ''

    var actions = '<div class="btnrow" style="margin-top:18px">' +
      '<button class="btn pri" onclick="policyApply()">Apply what is ticked</button>' +
      // No links out to Awards or Budgets: until setup is complete the portal
      // is setup and this screen, and the way back sits at the top.
      '</div>'

    return head + note + drop + body + rules + actions + applied
  }

  /* What the band is funded at today, so the proposal reads as a change rather
     than a number. amountFor() answers in PAISE; money() wants rupees. */
  function currentTotal(b) {
    var f = window.FLEXIPAY
    if (!f || !f.amountFor || !b.band_id) return null
    var sum = 0
    b.cells.forEach(function (c) { sum += Number(f.amountFor(b.band_id, c.head_id)) || 0 })
    return Math.round(sum / 100)
  }

  function gridSection(grid) {
    if (!grid.length) return ''
    var refused = grid.filter(function (b) { return !b.ok }).length
    return '<div class="sec">' + sec('Band grid', grid.length + ' bands read' +
      (refused ? ' · ' + refused + ' refused' : '')) +
      '<div class="tbl"><table><tbody>' + grid.map(function (b, i) {
        var was = currentTotal(b)
        var change = !b.ok ? '<span class="s">not applied</span>'
          : was == null || was === b.sum ? '<span class="s">unchanged</span>'
          : '<span class="s">now ' + money(was) + '</span>'
        var cells = b.cells.map(function (c) {
          return esc(c.label) + (c.is_new ? ' <span class="pol-new">new</span>' : '') + ' ' + money(c.amount)
        }).join(' · ')
        return '<tr><td style="width:30px"><input type="checkbox"' +
          (b.on ? ' checked' : '') + (b.ok ? '' : ' disabled') +
          ' onchange="policyToggle(\'grid\',' + i + ')"></td>' +
          '<td><b>' + esc(b.label || b.code) + '</b> <span class="s">' + esc(b.code) + '</span>' + (b.is_new ? ' <span class="pol-new">new</span>' : '') +
          '<div class="s" style="color:var(--on-surface-var);font-size:12px;margin-top:2px">' +
          (b.why ? esc(b.why) : cells) + '</div></td>' +
          '<td class="r mono">' + money(b.sum) + '<div>' + change + '</div></td></tr>'
      }).join('') + '</tbody></table></div>' +
      '<div class="fx-note" style="margin-top:12px">Each band is checked against the total the document ' +
      'states for it. A band whose rows do not add up to its own total is refused and cannot be ticked — ' +
      'a grid wrong by one row pays the wrong amount to everybody on that band, and says nothing while it does.' +
      '</div></div>'
  }

  function pasteBox() {
    return '<div class="sec">' + sec('Or paste it', 'if the PDF is a scan') +
      '<textarea id="polpaste" rows="6" placeholder="Paste the policy text…" ' +
      'style="width:100%;font-family:inherit;font-size:13px;padding:10px;border:1px solid var(--outline-var);border-radius:10px"></textarea>' +
      '<div class="btnrow" style="margin-top:10px"><button class="btn ter" onclick="policyPasteApply()">Read it</button></div></div>'
  }

  var css = document.createElement('style')
  css.textContent = [
    '.pol-drop{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:20px}',
    '.pol-hint{font-size:12.5px;color:var(--on-surface-var)}',
    '.rp{padding:20px 22px}.rp-head{display:flex;justify-content:space-between;font-size:15px;margin-bottom:14px}',
    '.rp-clock{color:var(--on-surface-var)}.rp-steps{display:flex;flex-direction:column;gap:8px}',
    '.rp-st{display:flex;align-items:center;gap:10px;font-size:13.5px;color:var(--on-surface-var)}',
    '.rp-st.now{color:var(--on-surface);font-weight:500}.rp-st.done{color:var(--on-surface)}',
    '.rp-dot{width:18px;height:18px;border-radius:50%;border:2px solid var(--outline-var,#ccc);display:inline-flex;align-items:center;justify-content:center;font-size:10px;flex:none}',
    '.rp-st.done .rp-dot{background:var(--ok,#146c2e);border-color:var(--ok,#146c2e);color:#fff}',
    '.rp-st.now .rp-dot{border-color:var(--primary);border-top-color:transparent;animation:rpspin .9s linear infinite}',
    '@keyframes rpspin{to{transform:rotate(360deg)}}',
    '.rp-think{margin-top:14px;padding:10px 12px;border-radius:8px;background:var(--sc-low,#f5f5f5);font-size:12.5px;color:var(--on-surface-var);font-style:italic}',
    '.rp-found{margin-top:12px;font-size:13.5px}.rp-note{margin-top:12px;font-size:12px;color:var(--on-surface-var)}',
    // Marks a department, band or category the portal does not have yet; Apply creates it.
    '.pol-new{font-size:10.5px;font-weight:600;padding:1px 7px;border-radius:999px;background:#e8f0fe;color:#0b57d0;vertical-align:1px}',
    '.msg.m-ok{background:#e6f4ea;border:1px solid #b7e0c4}',
    '.msg.m-ok .ic{color:#146c2e}',
    '.pol-card{display:flex;align-items:center;gap:20px;flex-wrap:wrap;background:var(--sc-low);',
    '  border:1px solid var(--outline-var);border-radius:16px;padding:18px 22px;margin-bottom:24px}',
    '.pol-card>div{flex:1;min-width:240px}',
    '.pol-ct{font-size:15px;font-weight:600;margin-bottom:4px}',
    '.pol-cs{font-size:13px;color:var(--on-surface-var);line-height:1.5}'
  ].join('')
  document.head.appendChild(css)

  // Exposed so the parse can be inspected and tested without driving the screen.
  window.POLICY_INTAKE = { state: S, extract: extract, sentences: sentences, fromClaude: fromClaude }

  /* Under Home, not Settings. It is the first thing HR does with a new client —
     burying it six groups down means nobody finds it on the day they need it. */
  var home = pageNAV.filter(function (g) { return g.g === 'Home' })[0]
  if (home) home.items.push({ k: 'policy', t: 'Policy intake', ic: 'building' })
  else pageNAV.push({ g: 'Home', items: [{ k: 'policy', t: 'Policy intake' }] })

  /* And a card on the dashboard until a policy has been read, so it is visible
     on the screen everyone lands on. It disappears once something is indexed —
     a permanent banner for a one-off task is just noise. */
  function mountCard() {
    // Setup gates the dashboard until the policy is in, so the prompt is moot.
    if (window.SETUP && window.SETUP.done()) return
    var main = document.getElementById('main')
    if (!main || document.querySelector('.pol-card')) return
    /* "Already done" used to mean "Ask has indexed a policy". Ask is no longer
       loaded, and an absent index reads as absent policy — which made this card
       permanent, exactly the noise the comment above warns about. Ask the data
       instead: a policy has been read once something carries its provenance. */
    var applied = (typeof DB !== 'undefined' && DB.awardTypes || [])
      .some(function (t) { return t.source === 'policy' })
    if (applied) return
    var el = document.createElement('div')
    el.className = 'pol-card'
    el.innerHTML = '<div><div class="pol-ct">Read your policy in</div>' +
      '<div class="pol-cs">Drop in the benefits policy and the awards, budgets and amounts it ' +
      'describes appear here for you to check. Nothing changes until you apply it.</div></div>' +
      '<button class="btn pri" onclick="go(\'policy\')">Open Policy intake</button>'
    var anchor = main.querySelector('.home-grid')
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(el, anchor)
    else main.appendChild(el)
  }

  var origRender = window.render
  window.render = function () {
    var out = origRender.apply(this, arguments)
    if (typeof PAGE !== 'undefined' && PAGE === 'home') mountCard()
    return out
  }
})()
