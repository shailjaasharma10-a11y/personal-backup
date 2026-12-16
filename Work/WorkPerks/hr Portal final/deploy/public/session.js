/* ============================================================================
   A real session, when there is one.

   The portal signs people in against a hardcoded ACCOUNTS map and accepts any
   password — deliberately, because the point was to reach the screens. That
   stops being acceptable the moment anybody else can open the URL.

   This module is the seam for a real one. It does nothing at all until Supabase
   Auth is configured, so today's behaviour is unchanged and every journey still
   walks. Configure it and the same screens start carrying a real identity:

       <meta name="supabase-url"      content="https://<ref>.supabase.co">
       <meta name="supabase-anon-key" content="eyJ…">

   or window.SUPABASE_URL / window.SUPABASE_ANON_KEY set before this file loads.

   WHY IT TALKS TO GOTRUE BY HAND rather than loading supabase-js: everything
   else in this portal is dependency-free, and password sign-in plus refresh is
   two endpoints. A library would be more code shipped, not less.

   WHAT IT DELIBERATELY DOES NOT DO: hold the service-role key, hold any key
   that is not the anon key, or decide what a user may see. Permissions come
   from me_context() on the server; this file only proves who is asking.
   ========================================================================== */
(function () {
  'use strict'

  /* ---- configuration ------------------------------------------------------
     Absent config is the normal case today, not an error. */
  function meta(name) {
    try {
      var m = document.querySelector('meta[name="' + name + '"]')
      return (m && m.content) ? m.content.trim() : ''
    } catch (e) { return '' }
  }

  var URL_ = (window.SUPABASE_URL || meta('supabase-url') || '').replace(/\/+$/, '')
  var ANON = (window.SUPABASE_ANON_KEY || meta('supabase-anon-key') || '').trim()

  /* Refuse a service_role key the way connect-supabase.sh does, and FAIL CLOSED:
     a key whose role cannot be read is refused rather than waved through. That
     key bypasses Row Level Security, so in a browser it hands over everything. */
  function roleOf(jwt) {
    try {
      var p = jwt.split('.')[1]
      if (!p) return 'unreadable'
      p = p.replace(/-/g, '+').replace(/_/g, '/')
      while (p.length % 4) p += '='
      return JSON.parse(atob(p)).role || 'unreadable'
    } catch (e) { return 'unreadable' }
  }

  var refusal = ''
  if (URL_ && ANON) {
    var role = roleOf(ANON)
    if (role === 'service_role') {
      refusal = 'refused: that is a service_role key. It bypasses Row Level Security, so a ' +
        'browser holding it can read and write everything. Use the anon key.'
    } else if (role !== 'anon') {
      refusal = 'refused: that key\'s role is "' + role + '", not "anon".'
    }
  }
  if (refusal) { try { console.error('[session] ' + refusal) } catch (e) {} }

  var CONFIGURED = !!(URL_ && ANON && !refusal)

  /* ---- stored session -----------------------------------------------------
     Kept in localStorage so a refresh does not sign the person out. It holds a
     short-lived access token and a refresh token — the same things the Supabase
     client would store, and the reason sign-out must clear it explicitly. */
  var KEY = 'workperks.session.v1'
  var S = null            // {access_token, refresh_token, expires_at, user}

  function load() {
    try {
      var raw = localStorage.getItem(KEY)
      S = raw ? JSON.parse(raw) : null
    } catch (e) { S = null }
    return S
  }
  function save(sess) {
    S = sess
    mirror()
    try {
      if (sess) localStorage.setItem(KEY, JSON.stringify(sess))
      else localStorage.removeItem(KEY)
    } catch (e) {}
  }

  /* The data layer intercepts fetch SYNCHRONOUSLY — it cannot await a token
     without changing its own contract and every caller's. So the current token
     is mirrored somewhere it can be read in one tick, and kept fresh by the
     timer below rather than on demand. An expired mirror is cleared rather than
     sent: a request with no Authorization degrades to the anon role, which is
     the honest outcome. A request with a dead token is a 401. */
  function mirror() {
    var live = S && Date.now() < S.expires_at ? S.access_token : null
    window.PORTAL_SESSION && (window.PORTAL_SESSION.__syncToken = live)
    return live
  }

  /* Refresh a minute before the mirror would go stale, so the synchronous
     readers never see a gap. Cleared and re-armed on every save. */
  var timer = null
  function rearm() {
    if (timer) { clearTimeout(timer); timer = null }
    if (!CONFIGURED || !S) return
    var due = Math.max(5000, S.expires_at - Date.now() - 60000)
    timer = setTimeout(function () { refresh().then(rearm) }, due)
  }

  function shape(r) {
    return {
      access_token: r.access_token,
      refresh_token: r.refresh_token,
      /* 60s of slack: a token that expires mid-flight reads as a failed request
         rather than as an expiry, which is a confusing thing to debug. */
      expires_at: Date.now() + ((Number(r.expires_in) || 3600) - 60) * 1000,
      user: r.user || null
    }
  }

  function gotrue(path, body, headers) {
    return fetch(URL_ + '/auth/v1/' + path, {
      method: 'POST',
      headers: Object.assign({ apikey: ANON, 'Content-Type': 'application/json' }, headers || {}),
      body: JSON.stringify(body || {})
    }).then(function (r) {
      return r.json().catch(function () { return {} }).then(function (j) {
        if (!r.ok) {
          var e = new Error(j.error_description || j.msg || j.message || 'sign-in failed')
          e.status = r.status
          throw e
        }
        return j
      })
    })
  }

  /* ---- the public surface -------------------------------------------------
     Every method is safe to call when unconfigured; they resolve to null or
     false rather than throwing, so callers need no branch of their own. */

  var refreshing = null

  function refresh() {
    if (!CONFIGURED || !S || !S.refresh_token) return Promise.resolve(null)
    /* One refresh in flight at a time — several screens can ask for a token in
       the same tick, and each starting its own refresh invalidates the others. */
    if (refreshing) return refreshing
    refreshing = gotrue('token?grant_type=refresh_token', { refresh_token: S.refresh_token })
      .then(function (r) { save(shape(r)); rearm(); return S })
      .catch(function () { save(null); return null })
      .then(function (v) { refreshing = null; return v })
    return refreshing
  }

  function token() {
    if (!CONFIGURED || !S) return Promise.resolve(null)
    if (Date.now() < S.expires_at) return Promise.resolve(S.access_token)
    return refresh().then(function (s) { return s ? s.access_token : null })
  }

  function signIn(email, password) {
    if (!CONFIGURED) return Promise.reject(new Error('no auth configured'))
    return gotrue('token?grant_type=password', { email: email, password: password })
      .then(function (r) { save(shape(r)); rearm(); return S })
  }

  /* A link is often the better answer for staff who never set a password. The
     caller decides; both paths end in the same session. */
  function sendMagicLink(email) {
    if (!CONFIGURED) return Promise.reject(new Error('no auth configured'))
    return gotrue('otp', { email: email, create_user: false })
  }

  function signOut() {
    var done = (CONFIGURED && S)
      ? gotrue('logout', {}, { Authorization: 'Bearer ' + S.access_token }).catch(function () {})
      : Promise.resolve()
    return done.then(function () { save(null) })
  }

  /* A magic link and an OAuth redirect both come back with the tokens in the
     URL fragment. Consume it and scrub the address bar, so the token is not
     left sitting in history or copied out of the URL bar. */
  function adoptRedirect() {
    if (!CONFIGURED) return false
    var h = String(location.hash || '')
    if (h.indexOf('access_token=') === -1) return false
    var q = new URLSearchParams(h.replace(/^#/, ''))
    var at = q.get('access_token')
    if (!at) return false
    save({
      access_token: at,
      refresh_token: q.get('refresh_token') || '',
      expires_at: Date.now() + ((Number(q.get('expires_in')) || 3600) - 60) * 1000,
      user: null
    })
    try { history.replaceState(null, '', location.pathname + location.search) } catch (e) {}
    return true
  }

  /* ---- identity -----------------------------------------------------------
     me_context() is the server's answer to "who is this and what may they do".
     It goes through the portal's own /db path so the proxy attaches the key and
     the data layer attaches this session's token — this file never holds both.

     Permissions are read from it, never widened here. A client that expands its
     own roles is a client that grants itself things. */
  function context() {
    if (!CONFIGURED || !S) return Promise.resolve(null)
    return fetch('/db/rest/v1/rpc/me_context', { method: 'GET' })
      .then(function (r) { return r.ok ? r.json() : null })
      .then(function (j) {
        var c = Array.isArray(j) ? j[0] : j
        if (!c || !c.employee) return null
        return c
      })
      .catch(function () { return null })
  }

  /* Writes the real identity into the shape the screens already read. Returns
     false when there is nothing real to write, and the caller keeps whatever it
     had — which is how the demo path survives untouched. */
  function hydrate() {
    return context().then(function (c) {
      if (!c || typeof DB === 'undefined' || !DB.ctx) return false
      var e = c.employee || {}
      var cl = c.client || c.customer || {}
      DB.ctx.user = { id: e.id || e.employee_id, name: e.name || e.full_name || '', email: e.email || '' }
      DB.ctx.client = { id: cl.id || 'CLI', name: cl.name || '', city: cl.city || '' }
      DB.ctx.permissions = c.permissions || []
      if (c.modules) DB.ctx.modules = c.modules
      return true
    })
  }

  load()
  adoptRedirect()

  window.PORTAL_SESSION = {
    __syncToken: null,
    configured: function () { return CONFIGURED },
    refusal: function () { return refusal },
    signedIn: function () { return !!(CONFIGURED && S) },
    user: function () { return S && S.user },
    token: token,
    signIn: signIn,
    sendMagicLink: sendMagicLink,
    signOut: signOut,
    hydrate: hydrate,
    context: context
  }

  mirror()
  rearm()

  try {
    console.log(CONFIGURED
      ? '[session] Supabase Auth configured — real sessions available'
      : '[session] no Supabase Auth configured — demo sign-in, any password accepted')
  } catch (e) {}
})()
