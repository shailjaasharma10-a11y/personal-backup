/* ============================================================================
   Policy intake — for Recognition-Flexi.html.

   HR drops in the policy document; the recognition programme it describes
   appears here to be checked, and lands in the portal when they apply it.

   Written to sit *beside* what this file already has, not on top of it:
     · one new page key, `policyintake` — nothing existing is reassigned
     · one new nav entry
     · no new globals except the two handlers the buttons call
     · writes straight to DB.awardTypes / DB.budgets, the page's own arrays

   Reading is instant. Writing is not. Nothing changes an award or a budget
   until a person presses Apply, and every proposal shows the sentence it came
   from — a parser that silently became the amount every manager can give would
   be wrong, invisible and about money.
   ========================================================================== */
(function () {
  'use strict'
  if (typeof PAGES === 'undefined' || typeof NAV === 'undefined' || typeof DB === 'undefined') return
  if (PAGES.policyintake) return                    // already installed

  var S = { name: '', text: '', found: null, busy: false, err: '', applied: null, pages: 0 }

  /* This page stores money in PAISE (paise(2500) === 2500 rupees) and formats
     with fmtShort. The document is written in rupees, so the conversion happens
     once, here, at the boundary — handing rupees to the formatter renders a
     hundredth of the truth. */
  var toPaise = function (rupees) { return Math.round(Number(rupees) * 100) }
  var show = function (rupees) {
    return typeof fmtShort === 'function' ? fmtShort(toPaise(rupees)) : '₹' + rupees
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] })
  }

  /* ---- reading a PDF ------------------------------------------------------
     No library — this file loads nothing from anywhere. A PDF holds its text in
     content streams between BT/ET, drawn by Tj and TJ, usually Flate-compressed;
     the browser can inflate that with DecompressionStream. Handles a text PDF
     exported from Word or Docs, which is what a policy is. No OCR, so a scan
     produces nothing and the screen says so rather than pretending. */
  function inflate(bytes) {
    if (typeof DecompressionStream === 'undefined') return Promise.resolve(null)
    function via(fmt) {
      return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream(fmt)))
        .arrayBuffer().then(function (b) { return new Uint8Array(b) })
    }
    return via('deflate').catch(function () { return via('deflate-raw').catch(function () { return null }) })
  }
  function latin(b) { var s = ''; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return s }

  /* PDF has no lines, only a cursor that gets moved. T*, Td, TD, ' and " each
     start a new one — an extractor that ignores them runs the page together and
     "…2026-27" + "3.1 The Spot Award" becomes "2026-273.1". */
  function textFromStream(str) {
    var lines = [], line = ''
    var tok = /\((?:\\.|[^\\()])*\)|T\*|\bTd\b|\bTD\b|'|"/g
    str.split(/\bBT\b/).slice(1).forEach(function (b) {
      var body = b.split(/\bET\b/)[0], m
      tok.lastIndex = 0
      while ((m = tok.exec(body))) {
        if (m[0].charAt(0) === '(') {
          line += m[0].slice(1, -1)
            .replace(/\\([nrtbf])/g, function (_, c) { return { n: '\n', r: '\n', t: ' ', b: '', f: '\n' }[c] })
            .replace(/\\([0-7]{1,3})/g, function (_, o) { return String.fromCharCode(parseInt(o, 8)) })
            .replace(/\\(.)/g, '$1')
        } else { if (line.trim()) lines.push(line.trim()); line = '' }
      }
      if (line.trim()) lines.push(line.trim())
      line = ''
    })
    return lines.join('\n')
  }

  function readPdf(buf) {
    var bytes = new Uint8Array(buf), raw = latin(bytes), streams = [], m
    var re = /stream\r?\n?([\s\S]*?)endstream/g
    while ((m = re.exec(raw))) streams.push(m[1])
    S.pages = (raw.match(/\/Type\s*\/Page[^s]/g) || []).length || 1
    return Promise.all(streams.map(function (s) {
      if (/\bBT\b/.test(s) && /[A-Za-z0-9 ()\[\]<>\/]{40}/.test(s)) return Promise.resolve(s)
      var arr = new Uint8Array(s.length)
      for (var i = 0; i < s.length; i++) arr[i] = s.charCodeAt(i) & 0xff
      return inflate(arr).then(function (o) { return o ? latin(o) : '' })
    })).then(function (parts) { return parts.map(textFromStream).filter(Boolean).join('\n') })
  }

  /* ---- reading the rules -------------------------------------------------- */
  function rupees(s) {
    var n = Number(String(s).replace(/[₹,\s]/g, ''))
    if (!isFinite(n)) return null
    if (/lakh|lac/i.test(s)) n *= 100000
    return Math.round(n)
  }
  var AMT = /(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)\s*(lakh|lac)?/i
  /* Splitting on a full stop breaks "Rs. 2,500" in half and takes the amount
     with it, and does the same to "3.1". Mask, split, restore. */
  var ABBR = /\b(Rs|INR|No|Sr|Mr|Mrs|Ms|Dr|Inc|Ltd|Pvt|approx|etc|vs)\.\s*/gi
  function sentences(text) {
    return String(text).replace(/\s+/g, ' ')
      .replace(ABBR, function (_, w) { return w + ' ' })
      .replace(/(\d)\.(\d)/g, '$1$2')
      .split(/(?<=[.;:])\s+|\n+/)
      .map(function (x) { return x.replace(//g, '.').replace(//g, '.').trim() })
      .filter(function (x) { return x.length > 12 })
  }
  function namedAward(sent) {
    var m = sent.match(/\b((?:[A-Z][a-z]+|of|the)(?:\s+(?:[A-Z][a-z]+|of|the))*\s*(?:Award|Bonus|Voucher|Recognition))\b/)
    if (m) return m[1].trim().replace(/^The\s+/i, '')
    m = sent.match(/\b(Spot|Star|Kudos|Employee of the Month|Long Service|Referral)\b/i)
    return m ? m[1] : null
  }

  function extract(text) {
    var out = { awards: [], budgets: [], rules: [] }, seen = {}
    sentences(text).forEach(function (sent) {
      var low = sent.toLowerCase(), am = AMT.exec(sent)
      if (am) {
        var amount = rupees(am[1] + (am[2] || ''))
        if (amount > 0) {
          if (/\b(above|over|exceed|more than)\b/.test(low) && /\b(approv|sign.?off|authoris|authoriz)/.test(low)) {
            out.rules.push({ kind: 'threshold', amount: amount, text: sent }); return
          }
          if (/\bbudget\b/.test(low)) {
            var dept = (DB.departments || []).filter(function (d) {
              return low.indexOf(String(d.name).toLowerCase()) !== -1 })[0]
            out.budgets.push({ dept: dept ? dept.name : null, dept_id: dept ? dept.id : null,
              amount: amount, text: sent }); return
          }
          var label = namedAward(sent)
          if (label && !seen[label.toLowerCase()]) {
            seen[label.toLowerCase()] = 1
            out.awards.push({ label: label, amount: amount,
              requires_approval: /\b(approv|sign.?off)/.test(low), text: sent })
          }
        }
      }
      if (/\bcannot\b|\bmust not\b|\bmay not\b|\bno (employee|one|person|manager)\b/.test(low)
          && /\b(self|themselves|himself|herself|own)\b/.test(low)) out.rules.push({ kind: 'no_self_award', text: sent })
      if (/\bproof\b|\breceipt\b|\bbill\b/.test(low) && /31\s*(st)?\s*january/i.test(sent)) out.rules.push({ kind: 'proof_deadline', text: sent })
      if (/\bnot\b/.test(low) && /\b(left|exit|resign|leaver)\b/.test(low)) out.rules.push({ kind: 'no_leaver_award', text: sent })
    })
    return out
  }

  /* ---- handlers ----------------------------------------------------------- */
  window.polIntakeFile = function (input) {
    var file = input && input.files && input.files[0]
    if (!file) return
    S.name = file.name; S.busy = true; S.err = ''; S.found = null; S.applied = null; render()
    var isPdf = /\.pdf$/i.test(file.name) || file.type === 'application/pdf'
    var reader = new FileReader()
    reader.onload = function () {
      function done(text) {
        S.text = text || ''; S.busy = false
        if (!S.text.trim()) {
          S.err = isPdf ? 'No text came out of that PDF. If it is a scan the words are pixels — export a text PDF, or paste it below.'
                        : 'That file had no readable text in it.'
          render(); return
        }
        S.found = extract(S.text)
        S.found.awards.concat(S.found.budgets).forEach(function (x) { x.on = true })
        render()
      }
      if (isPdf) readPdf(reader.result).then(done).catch(function () { done('') })
      else done(String(reader.result))
    }
    reader.onerror = function () { S.busy = false; S.err = 'That file could not be read.'; render() }
    if (isPdf) reader.readAsArrayBuffer(file); else reader.readAsText(file)
  }

  window.polIntakePaste = function () {
    var t = document.getElementById('polpaste')
    if (!t || !t.value.trim()) return
    S.name = 'pasted text'; S.text = t.value; S.err = ''
    S.found = extract(S.text)
    S.found.awards.concat(S.found.budgets).forEach(function (x) { x.on = true })
    render()
  }

  window.polIntakeToggle = function (kind, i) {
    if (S.found && S.found[kind] && S.found[kind][i]) { S.found[kind][i].on = !S.found[kind][i].on; render() }
  }

  window.polIntakeApply = function () {
    if (!S.found) return
    var made = { awards: 0, budgets: 0 }
    S.found.awards.forEach(function (a) {
      if (!a.on) return
      var code = a.label.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6) || 'POL'
      var id = 'AWD-' + code
      if ((DB.awardTypes || []).some(function (t) { return t.id === id })) return
      DB.awardTypes.push({ id: id, code: code, label: a.label, value_kind: 'money',
        value_amount: toPaise(a.amount), points: null, certificate_template_id: null,
        requires_nomination: false, icon: 'star', grants: 0, source: 'policy' })
      made.awards++
    })
    S.found.budgets.forEach(function (b) {
      if (!b.on || !b.dept_id) return
      var id = 'BDG-' + String(b.dept_id).replace('DEP-', '') + '-POL'
      if ((DB.budgets || []).some(function (x) { return x.id === id })) return
      DB.budgets.push({ id: id, scope: 'department', scope_id: b.dept_id, amount: toPaise(b.amount),
        award_count: null, period: 'quarterly', period_key: '2026-Q3',
        owner_employee_id: null, spent: 0, awards_used: 0, source: 'policy' })
      made.budgets++
    })
    S.applied = made
    if (typeof recount === 'function') { try { recount() } catch (e) {} }
    if (typeof toast === 'function') {
      toast('Applied', made.awards + ' award' + (made.awards === 1 ? '' : 's') + ' and ' +
        made.budgets + ' budget' + (made.budgets === 1 ? '' : 's') + ' added.', 'ok')
    }
    render()
  }

  /* ---- the screen --------------------------------------------------------- */
  PAGES.policyintake = function () {
    var head = pageHead('Policy intake', 'Drop in the policy document. What it says about recognition appears here.')
    var note = '<div class="msg m-info"><span class="ic">i</span><div class="b">' +
      '<div class="t">Reading is instant. Writing is not.</div><div class="s">Everything found is shown with the ' +
      'sentence it came from, and nothing changes an award or a budget until you press Apply.</div></div></div>'
    var drop = '<div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:18px 0">' +
      '<input type="file" id="polfile" accept=".pdf,.txt,.md,text/plain,application/pdf" onchange="polIntakeFile(this)" hidden>' +
      '<button class="btn pri" onclick="document.getElementById(\'polfile\').click()">Choose a policy file</button>' +
      '<span class="b-sm dim">PDF, text or markdown' +
      (S.name ? ' &middot; <b>' + esc(S.name) + '</b>' + (S.pages ? ' &middot; ' + S.pages + ' pages' : '') : '') + '</span></div>'

    var paste = '<div class="sec">' + sec('Or paste it', 'if the PDF is a scan') +
      '<textarea id="polpaste" rows="5" placeholder="Paste the policy text…" style="width:100%;font-family:inherit;' +
      'font-size:13px;padding:10px;border:1px solid var(--outline-var);border-radius:10px"></textarea>' +
      '<div class="btnrow" style="margin-top:10px"><button class="btn ter" onclick="polIntakePaste()">Read it</button></div></div>'

    if (S.busy) return head + note + drop + '<div class="card"><div class="skel" style="width:60%"></div></div>'
    if (S.err) return head + note + drop +
      '<div class="msg m-warn"><span class="ic">!</span><div class="b"><div class="t">Nothing readable</div>' +
      '<div class="s">' + esc(S.err) + '</div></div></div>' + paste
    if (!S.found) return head + note + drop + paste

    var f = S.found
    if (!f.awards.length && !f.budgets.length && !f.rules.length) {
      return head + note + drop +
        '<div class="msg m-info"><span class="ic">i</span><div class="b"><div class="t">Read it, found no rules</div>' +
        '<div class="s">The text came out fine, but nothing in it looked like an award or a budget. Nothing changed.</div>' +
        '</div></div>' + paste
    }

    function group(kind, title, rows, cells) {
      if (!rows.length) return ''
      return '<div class="sec">' + sec(title, rows.length + ' found') + '<div class="tbl"><table><tbody>' +
        rows.map(function (r, i) {
          return '<tr><td style="width:34px"><input type="checkbox"' + (r.on ? ' checked' : '') +
            ' onchange="polIntakeToggle(\'' + kind + '\',' + i + ')"></td>' + cells(r) +
            '<td class="s" style="font-size:12px;color:var(--on-surface-var)">&ldquo;' +
            esc(String(r.text).slice(0, 108)) + '&rdquo;</td></tr>'
        }).join('') + '</tbody></table></div></div>'
    }

    var body =
      group('awards', 'Awards', f.awards, function (r) {
        return '<td><b>' + esc(r.label) + '</b>' + (r.requires_approval ? '<span class="s">needs a signature</span>' : '') +
          '</td><td class="r mono">' + show(r.amount) + '</td>' }) +
      group('budgets', 'Budgets', f.budgets, function (r) {
        return '<td><b>' + esc(r.dept || 'Company-wide') + '</b></td><td class="r mono">' + show(r.amount) + '</td>' })

    var rules = f.rules.length ? '<div class="sec">' + sec('Rules it noticed', 'read, not applied') +
      '<div class="tbl"><table><tbody>' + f.rules.map(function (r) {
        var name = { threshold: 'Awards above ' + show(r.amount || 0) + ' need a signature',
          no_self_award: 'Nobody may award themselves', proof_deadline: 'Proof by 31 January',
          no_leaver_award: 'No award to somebody who has left' }[r.kind] || r.kind
        return '<tr><td><b>' + esc(name) + '</b></td><td class="s" style="font-size:12px;color:var(--on-surface-var)">&ldquo;' +
          esc(String(r.text).slice(0, 108)) + '&rdquo;</td></tr>'
      }).join('') + '</tbody></table></div>' +
      '<p class="b-sm dim" style="margin-top:10px">Shown because the document says them, not because the portal now ' +
      'enforces them.</p></div>' : ''

    var applied = S.applied ? '<div class="msg m-info" style="margin-top:12px"><span class="ic">&check;</span>' +
      '<div class="b"><div class="t">Applied</div><div class="s">' + S.applied.awards + ' awards and ' +
      S.applied.budgets + ' budgets added. They are on the Awards and Budgets screens now.</div></div></div>' : ''

    return head + note + drop + body + rules +
      '<div class="btnrow" style="margin-top:18px"><button class="btn pri" onclick="polIntakeApply()">Apply what is ticked</button>' +
      '<button class="btn ter" onclick="go(\'kinds\')">Open Awards</button>' +
      '<button class="btn ter" onclick="go(\'budgets\')">Open Budgets</button></div>' + applied + paste
  }

  /* One nav entry, under Home so it is found on the day it is needed. */
  var home = NAV.filter(function (g) { return g.g === 'Home' })[0]
  if (home) home.items.push({ k: 'policyintake', t: 'Policy intake', ic: 'building' })
  else NAV.push({ g: 'Home', items: [{ k: 'policyintake', t: 'Policy intake' }] })
})()
