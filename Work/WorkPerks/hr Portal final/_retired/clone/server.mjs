#!/usr/bin/env node
/**
 * The clone.
 *
 * A local, writable stand-in for the customer's Supabase. It speaks enough PostgREST for the
 * portal to talk to it unchanged, and it PERSISTS: anything you add is written to
 * clone/data/*.json and is still there after a restart.
 *
 * The point of it: the real database must never be written to, but a portal you cannot add
 * anything to is not much of a portal. So reads were cloned from the real database once, and
 * every write from here on lands in these files instead.
 *
 * Money follows the BACKEND convention — numeric rupees, `250.00` meaning ₹250 — so anything
 * built against the clone stays correct when it is pointed at the real database later.
 */
import { createServer } from 'node:http'
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'

const HERE = dirname(fileURLToPath(import.meta.url))
const DATA = resolve(HERE, 'data')
const PORT = Number(process.env.CLONE_PORT ?? 5175)

mkdirSync(DATA, { recursive: true })

/* ---- storage: one JSON file per relation, written through on every change ---- */
const cache = new Map()

function load(rel) {
  if (cache.has(rel)) return cache.get(rel)
  const file = resolve(DATA, `${rel}.json`)
  const rows = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null
  if (rows !== null) cache.set(rel, rows)
  return rows
}

function save(rel, rows) {
  cache.set(rel, rows)
  writeFileSync(resolve(DATA, `${rel}.json`), JSON.stringify(rows, null, 2))
}

/* PostgREST names the HR tables without the schema prefix; the files carry it. */
const ALIAS = {
  employee: 'hrms.employee', department: 'hrms.department', band: 'hrms.band',
  award_type: 'hrms.award_type', reward_budget: 'hrms.reward_budget',
  reward_rule: 'hrms.reward_rule', reward_grant: 'hrms.reward_grant',
  approval: 'hrms.approval', nomination: 'hrms.nomination',
  certificate: 'hrms.certificate', certificate_template: 'hrms.certificate_template',
  employee_access: 'hrms.employee_access', access_request: 'hrms.access_request',
}
const fileFor = (rel) => ALIAS[rel] ?? rel

/* ---- a small slice of PostgREST's query language ---- */
function applyFilters(rows, params) {
  let out = rows
  for (const [key, raw] of params) {
    if (['select', 'limit', 'offset', 'order', 'cursor'].includes(key)) continue
    const [op, ...rest] = String(raw).split('.')
    const value = rest.join('.')
    out = out.filter((r) => {
      const v = r[key]
      switch (op) {
        case 'eq': return String(v) === value
        case 'neq': return String(v) !== value
        case 'is': return value === 'null' ? v === null || v === undefined : String(v) === value
        case 'in': return value.replace(/[()]/g, '').split(',').includes(String(v))
        case 'ilike': return String(v ?? '').toLowerCase().includes(value.replace(/[%*]/g, '').toLowerCase())
        case 'gte': return Number(v) >= Number(value)
        case 'lte': return Number(v) <= Number(value)
        default: return true
      }
    })
  }
  const order = params.get('order')
  if (order) {
    const [col, dir] = order.split('.')
    out = [...out].sort((a, b) => {
      const x = a[col], y = b[col]
      const c = x === y ? 0 : x > y ? 1 : -1
      return dir === 'desc' ? -c : c
    })
  }
  const limit = params.get('limit')
  if (limit) out = out.slice(0, Number(limit))

  // ?select=a,b,c — column projection. `*` and an absent select both mean every column.
  const select = params.get('select')
  if (select && select !== '*') {
    const cols = select.split(',').map((c) => c.trim().split(':').pop()).filter(Boolean)
    out = out.map((r) => Object.fromEntries(cols.filter((c) => c in r).map((c) => [c, r[c]])))
  }
  return out
}

/* ---- session: who the clone thinks is calling ----
   The real database cannot answer this, because auth.users is empty. The clone can, so the
   employee-scoped journeys actually work here. Change it with POST /auth/as. */
let CURRENT = { employee_id: 'EMP-4410', client_id: 'CLI-ACME' }

/**
 * Being in the HR system and being allowed into this console are different things. A new
 * joiner is the first and not the second, so access lives in its own record and starts absent.
 *
 * `permissions` is expanded HERE, server-side, from the role. The client never expands a role
 * itself — that is how client and server are kept from disagreeing about what a role carries.
 */
function accessFor(employeeId) {
  const rows = load('hrms.employee_access') ?? []
  return rows.find((a) => a.employee_id === employeeId) ?? null
}

function meContext() {
  const employees = load('hrms.employee') ?? []
  const me = employees.find((e) => e.id === CURRENT.employee_id) ?? null
  const access = me ? accessFor(me.id) : null
  const active = access && access.status === 'active'

  // A person with no access still gets a context — they are a real person, they simply
  // cannot do anything yet. The portal needs `employee` to show them who they are and to
  // let them ask for access. Empty permissions is the answer, not an error.
  return {
    roles: active ? [access.role] : [],
    permissions: active ? access.permissions : [],
    client: { id: CURRENT.client_id, name: 'Acme Corp' },
    employee: me,
    customer: null,
    access: access
      ? { status: access.status, role: access.role, requested_at: access.requested_at }
      : { status: 'none', role: null, requested_at: null },
    modules: { flexi: true, rewards: true, voucherify: false, approvals: true, hrms_sync: true, certificates: true, gyftr: false },
  }
}

const ROLE_PERMISSIONS = () => JSON.parse(readFileSync(resolve(DATA, '_roles.json'), 'utf8'))

/** A person asks to be let in. Creates a pending request; grants nothing. */
function requestAccess(args) {
  const employees = load('hrms.employee') ?? []
  const me = employees.find((e) => e.id === CURRENT.employee_id)
  if (!me) return fail('no_employment')

  const access = load('hrms.employee_access') ?? []
  const mine = access.find((a) => a.employee_id === me.id)
  if (mine && mine.status === 'active') return fail('already_exists', { conflict: 'access' })

  const requests = load('hrms.access_request') ?? []
  if (requests.some((r) => r.employee_id === me.id && r.status === 'pending')) {
    return fail('already_exists', { conflict: 'request' })
  }

  const req = {
    id: 'ACR-' + randomUUID().slice(0, 6),
    employee_id: me.id,
    employee_name: me.name,
    asked_for: args.p_role ?? 'manager',
    reason: args.p_reason ?? null,
    status: 'pending',
    requested_at: new Date().toISOString(),
    decided_by: null, decided_at: null,
  }
  requests.push(req)
  save('hrms.access_request', requests)

  const next = access.filter((a) => a.employee_id !== me.id)
  next.push({
    employee_id: me.id, role: null, status: 'requested', permissions: [],
    granted_by: null, granted_at: null, requested_at: req.requested_at, note: null,
  })
  save('hrms.employee_access', next)

  return { ok: true, request_id: req.id, status: 'pending' }
}

/** Someone with access.grant lets them in. Only then do permissions exist. */
function decideAccess(args) {
  const deciderAccess = accessFor(CURRENT.employee_id)
  if (!deciderAccess || !deciderAccess.permissions?.includes('access.grant')) {
    return fail('permission_denied', { permission: 'access.grant' })
  }

  const requests = load('hrms.access_request') ?? []
  const req = requests.find((r) => r.id === args.p_request_id)
  if (!req) return fail('not_found')
  if (req.status !== 'pending') return fail('stage_conflict', { current_stage: req.status })

  const allow = args.p_outcome === 'allow'
  req.status = allow ? 'allowed' : 'refused'
  req.decided_by = CURRENT.employee_id
  req.decided_at = new Date().toISOString()
  req.note = args.p_note ?? null
  save('hrms.access_request', requests)

  const roles = ROLE_PERMISSIONS()
  const role = args.p_role ?? req.asked_for ?? 'manager'
  const access = load('hrms.employee_access') ?? []
  const next = access.filter((a) => a.employee_id !== req.employee_id)
  next.push({
    employee_id: req.employee_id,
    role: allow ? role : null,
    status: allow ? 'active' : 'refused',
    permissions: allow ? (roles[role] ?? []) : [],
    granted_by: allow ? CURRENT.employee_id : null,
    granted_at: allow ? req.decided_at : null,
    requested_at: req.requested_at,
    note: req.note,
  })
  save('hrms.employee_access', next)

  return { ok: true, request_id: req.id, status: req.status, role: allow ? role : null }
}

function pendingAccessRequests() {
  return (load('hrms.access_request') ?? []).filter((r) => r.status === 'pending')
}

/** Roles ∩ active rules ∩ remaining budget — the same shape the real my_grantable() returns. */
function myGrantable() {
  // Roles ∩ rules ∩ budget. Someone with no access has no roles, so nothing is grantable —
  // the UI must never offer an award that will be refused.
  const mine = accessFor(CURRENT.employee_id)
  if (!mine || mine.status !== 'active') return []
  const rules = load('hrms.reward_rule') ?? []
  const types = load('hrms.award_type') ?? []
  const budgets = load('hrms.reward_budget') ?? []
  return rules.map((r) => {
    const t = types.find((x) => x.id === r.award_type_id) ?? {}
    // Only a `money` award debits a money budget. A symbolic award never touches one — a
    // thank-you must not need funding — and points come from a points balance, not rupees.
    const b = t.value_kind === 'money' ? budgets.find((x) => x.active !== false && x.amount !== null) ?? null : null
    return {
      rule_id: r.id,
      award_type_id: r.award_type_id,
      award_code: t.code ?? null,
      award_label: t.label ?? null,
      value_kind: t.value_kind ?? 'symbolic',
      value_amount: t.value_amount ?? null,     // rupees
      points: t.points ?? null,
      icon: t.icon ?? null,
      recipient_scope: r.recipient_scope ?? 'client',
      recipient_max_band_id: r.recipient_max_band_id ?? null,
      requires_nomination: t.requires_nomination ?? false,
      requires_approval: r.requires_approval ?? false,
      budget_source: b ? b.scope : null,
      budget_id: b ? b.id : null,
      max_per_period: r.max_per_period ?? null,
      // null means UNCAPPED, not zero.
      budget_remaining: b ? (b.amount === null ? null : Number((b.amount - (b.spent ?? 0)).toFixed(2))) : null,
      awards_remaining: b ? (b.award_count === null || b.award_count === undefined ? null : b.award_count - (b.awards_used ?? 0)) : null,
    }
  })
}

const fail = (code, extra) => ({ ok: false, error: code, ...extra })

/** Writes a grant, debits the budget, issues a certificate. Persisted to disk. */
function giveReward(args) {
  const byCode = !!args.p_award_code
  const types = load('hrms.award_type') ?? []
  const t = byCode
    ? types.find((x) => x.code === args.p_award_code)
    : types.find((x) => x.id === args.p_award_type_id)
  if (!t) return fail('award_type_not_found', { code: args.p_award_code ?? args.p_award_type_id })

  const employees = load('hrms.employee') ?? []
  const to = employees.find((e) => e.id === args.p_recipient_employee_id)
  if (!to) return fail('recipient_not_found')
  if (to.id === CURRENT.employee_id) return fail('cannot_self_award')
  if (!args.p_citation || !String(args.p_citation).trim()) {
    return fail('validation_failed', { fields: {}, missing: ['citation'] })
  }

  const grants = load('hrms.reward_grant') ?? []

  // Idempotency: replaying a key returns the ORIGINAL grant, never a second one.
  if (args.p_idempotency_key) {
    const prior = grants.find((g) => g.idempotency_key === args.p_idempotency_key)
    if (prior) return { ok: true, ...prior, replayed: true }
  }

  const budgets = load('hrms.reward_budget') ?? []
  const symbolic = t.value_kind === 'symbolic'
  let budget = null

  if (!symbolic && t.value_kind === 'money') {
    // The SERVER resolves the pot: manager -> department -> client. Never the client.
    const order = ['manager', 'department', 'client']
    budget = budgets
      .filter((b) => b.active !== false && b.amount !== null)
      .sort((a, b) => order.indexOf(a.scope) - order.indexOf(b.scope))
      .find((b) => Number(b.amount) - Number(b.spent ?? 0) >= Number(t.value_amount ?? 0))
    if (!budget) {
      const any = budgets.find((b) => b.amount !== null)
      return any
        ? fail('budget_exhausted', {
            budget_id: any.id,
            remaining: Number((any.amount - (any.spent ?? 0)).toFixed(2)),
            required: t.value_amount,
          })
        : fail('no_budget', { budget_source: 'client' })
    }
  }

  const rules = load('hrms.reward_rule') ?? []
  const rule = rules.find((r) => r.award_type_id === t.id)
  const needsApproval = !!rule?.requires_approval

  const grant = {
    id: 'GRT-' + randomUUID().slice(0, 8),
    award_type_id: t.id,
    recipient_employee_id: to.id,
    granted_by: CURRENT.employee_id,
    citation: args.p_citation,
    amount: symbolic ? null : t.value_amount ?? null,   // rupees
    points: t.value_kind === 'points' ? t.points : null,
    budget_id: budget ? budget.id : null,
    status: needsApproval ? 'pending_approval' : 'issued',
    idempotency_key: args.p_idempotency_key ?? null,
    created_at: new Date().toISOString(),
  }
  grants.push(grant)
  save('hrms.reward_grant', grants)

  if (budget && !needsApproval) {
    budget.spent = Number((Number(budget.spent ?? 0) + Number(t.value_amount ?? 0)).toFixed(2))
    save('hrms.reward_budget', budgets)
  }

  if (needsApproval) {
    const approvals = load('hrms.approval') ?? []
    const approval = {
      id: 'APR-' + randomUUID().slice(0, 6),
      subject_type: 'reward_grant', subject_id: grant.id,
      requested_by: CURRENT.employee_id, current_step: 1,
      steps: [{ step: 1, approver_role: 'hr_admin', status: 'pending', acted_by: null, note: null }],
      summary: `${t.label} to ${to.name}`,
      ageDays: 0, created_at: grant.created_at,
    }
    approvals.push(approval)
    save('hrms.approval', approvals)
    return { ok: true, grant_id: grant.id, status: 'pending_approval', approval_request_id: approval.id }
  }

  // Issued certificates are frozen: version, values and serial stored with the file.
  let certificate_id = null
  if (t.certificate_template_id) {
    const certs = load('hrms.certificate') ?? []
    const templates = load('hrms.certificate_template') ?? []
    const tpl = templates.find((x) => x.id === t.certificate_template_id)
    const me = employees.find((e) => e.id === CURRENT.employee_id)
    certificate_id = 'CER-' + randomUUID().slice(0, 6)
    certs.push({
      id: certificate_id, grant_id: grant.id,
      serial: 'ACME-' + String(certs.length + 1).padStart(5, '0'),
      template_id: t.certificate_template_id,
      template_version: tpl?.version ?? 1,
      rendered_values: {
        recipient_name: to.name, award_label: t.label, citation: args.p_citation,
        grantor_name: me?.name ?? 'HR', issued_on: new Date().toISOString().slice(0, 10),
        client_logo: '', serial: 'ACME-' + String(certs.length + 1).padStart(5, '0'),
      },
      revoked_at: null, created_at: grant.created_at,
    })
    save('hrms.certificate', certs)
  }

  return {
    ok: true, grant_id: grant.id, status: 'issued',
    amount: grant.amount, points: grant.points,
    ledger_id: 'LED-' + randomUUID().slice(0, 6),
    certificate_id,
  }
}

const RPC = {
  me_context: () => meContext(),
  request_access: (a) => requestAccess(a),
  decide_access: (a) => decideAccess(a),
  my_access_requests: () => pendingAccessRequests(),
  my_grantable: () => myGrantable(),
  current_employee_id: () => CURRENT.employee_id,
  api_contract: () => JSON.parse(readFileSync(resolve(DATA, 'rpc.api_contract.json'), 'utf8')),
  give_reward: (a) => giveReward(a),
  give_reward_by_code: (a) => giveReward(a),
}

/* ---- session-scoped views ---- */
const VIEWS = {
  my_reward_grants: () => (load('hrms.reward_grant') ?? []).filter((g) => g.granted_by === CURRENT.employee_id || g.recipient_employee_id === CURRENT.employee_id),
  my_certificates: () => load('hrms.certificate') ?? [],
}

const json = (res, status, body, extra = {}) => {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', ...extra })
  res.end(JSON.stringify(body))
}

const body = (req) => new Promise((ok) => { let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => ok(b ? JSON.parse(b) : {})) })

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`)
  const path = url.pathname.replace(/^\/rest\/v1/, '')

  if (req.method === 'OPTIONS') return json(res, 204, null)

  // who am I acting as
  if (path === '/auth/as') {
    if (req.method === 'POST') {
      const b = await body(req)
      CURRENT = { ...CURRENT, ...b }
      return json(res, 200, { ok: true, current: CURRENT })
    }
    return json(res, 200, { current: CURRENT, employees: (load('hrms.employee') ?? []).map((e) => ({ id: e.id, name: e.name })) })
  }

  if (path === '/_manifest') return json(res, 200, load('_manifest') ?? {})

  // RPCs
  if (path.startsWith('/rpc/')) {
    const fn = path.slice(5)
    if (!RPC[fn]) return json(res, 404, { code: 'PGRST202', message: `function ${fn} does not exist`, hint: null, details: null })
    const args = req.method === 'POST' ? await body(req) : {}
    try {
      return json(res, 200, RPC[fn](args))
    } catch (e) {
      return json(res, 500, { code: 'P0001', message: String(e.message), hint: null, details: null })
    }
  }

  // relations
  const rel = path.replace(/^\//, '')
  const file = fileFor(rel)
  const rows = VIEWS[rel] ? VIEWS[rel]() : load(file)
  if (rows === null) return json(res, 404, { code: 'PGRST205', message: `relation ${rel} does not exist`, hint: null, details: null })

  if (req.method === 'GET') {
    const out = applyFilters(rows, url.searchParams)
    return json(res, 200, out, { 'Content-Range': `0-${Math.max(0, out.length - 1)}/${rows.length}` })
  }

  if (VIEWS[rel]) return json(res, 405, { code: '42809', message: 'cannot write to a view', hint: null, details: null })

  if (req.method === 'POST') {
    const b = await body(req)
    const added = (Array.isArray(b) ? b : [b]).map((r) => ({ id: r.id ?? randomUUID(), ...r, created_at: r.created_at ?? new Date().toISOString() }))

    // Constraints a real database would enforce. Without these the clone silently accepts a
    // duplicate primary key and every later lookup quietly returns the wrong row.
    for (const row of added) {
      if (rows.some((x) => x.id === row.id)) {
        return json(res, 409, {
          code: '23505',
          message: `duplicate key value violates unique constraint "${rel}_pkey"`,
          details: `Key (id)=(${row.id}) already exists.`,
          hint: null,
        })
      }
      // hrms_employee_id is the HRMS join key and is unique per client.
      if (rel === 'employee' && row.hrms_employee_id &&
          rows.some((x) => x.hrms_employee_id === row.hrms_employee_id)) {
        return json(res, 409, {
          code: '23505',
          message: `duplicate key value violates unique constraint "employee_hrms_employee_id_key"`,
          details: `Key (hrms_employee_id)=(${row.hrms_employee_id}) already exists.`,
          hint: null,
        })
      }
    }

    save(file, [...rows, ...added])
    console.log(`  + ${added.length} -> ${rel}`)
    return json(res, 201, added)
  }

  // PostgREST refuses an unfiltered PATCH or DELETE, because one missing query parameter
  // otherwise rewrites or empties an entire table. The clone does the same — this exact
  // mistake wiped its employee table once during testing.
  const hasFilter = [...url.searchParams.keys()].some(
    (k) => !['select', 'limit', 'offset', 'order', 'cursor'].includes(k),
  )
  if ((req.method === 'PATCH' || req.method === 'DELETE') && !hasFilter) {
    return json(res, 400, {
      code: 'PGRST103',
      message: `${req.method} requires a filter`,
      details: `An unfiltered ${req.method} would affect every row in ${rel}. Add a filter such as ?id=eq.<value>.`,
      hint: null,
    })
  }

  if (req.method === 'PATCH') {
    const b = await body(req)
    const target = applyFilters(rows, url.searchParams)
    const ids = new Set(target.map((r) => r.id))
    const next = rows.map((r) => (ids.has(r.id) ? { ...r, ...b } : r))
    save(file, next)
    console.log(`  ~ ${ids.size} -> ${rel}`)
    return json(res, 200, next.filter((r) => ids.has(r.id)))
  }

  if (req.method === 'DELETE') {
    const target = applyFilters(rows, url.searchParams)
    const ids = new Set(target.map((r) => r.id))
    save(file, rows.filter((r) => !ids.has(r.id)))
    console.log(`  - ${ids.size} <- ${rel}`)
    return json(res, 204, null)
  }

  return json(res, 405, { message: 'method not allowed' })
})

server.listen(PORT, () => {
  const rels = readdirSync(DATA).filter((f) => f.endsWith('.json')).length
  console.log(`\n  clone        http://localhost:${PORT}/rest/v1/`)
  console.log(`  data         clone/data/  (${rels} files, written through on every change)`)
  console.log(`  acting as    ${CURRENT.employee_id}  — change with POST /auth/as {"employee_id":"EMP-…"}`)
  console.log(`  money        numeric rupees, as the real backend stores it\n`)
})
