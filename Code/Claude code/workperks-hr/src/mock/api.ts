/* ---------------------------------------------------------------------------
   Mock API client.

   One function per documented endpoint, named after it. Every call returns the
   `{ data }` envelope, enforces the module gate and permission gate the spec
   describes, and simulates latency — so swapping this file for real fetch()
   calls against localhost:3005 is a mechanical change, not a rewrite.
   --------------------------------------------------------------------------- */

import * as db from './db'
import type {
  Allocation, AllocationGrid, ApiError, ApprovalRequest, AwardType, Band, Certificate,
  Client, Department, Employee, EmployeeDetail, Enrolment, ExportJob, ExportKind,
  FlexiPlan, Grant, ImportBatch, MeContext, Nomination, Permission, Pocket, Programme,
  RewardBudget, RewardSummary, Rule, Template, WalletSummary, EmployeeStatus,
} from '../types'

const LATENCY = 220

function wait<T>(value: T, ms = LATENCY): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

export class ApiFailure extends Error {
  constructor(public status: number, public body: ApiError) {
    super(body.message)
    this.name = 'ApiFailure'
  }
}

const fail = (status: number, code: ApiError['code'], message: string, details?: Record<string, unknown>) => {
  throw new ApiFailure(status, { code, message, details })
}

/* Gates — the two 403s the spec insists are different things. */
function requireModule(m: keyof MeContext['modules']) {
  if (!db.context.modules[m]) {
    fail(403, 'module_disabled', `The ${m} module is not enabled for this client.`)
  }
}

function requirePermission(p: Permission) {
  if (!db.context.permissions.includes(p)) {
    fail(403, 'permission_denied', `Caller lacks ${p}.`)
  }
}

/* ===========================================================================
   Context
   =========================================================================== */

/** GET /api/me/context */
export const getContext = (): Promise<MeContext> => wait(db.context, 120)

/* ===========================================================================
   Client & org structure
   =========================================================================== */

/** GET /api/client */
export const getClient = (): Promise<Client> => {
  requirePermission('hr.config.read')
  return wait(db.client)
}

/** PATCH /api/client */
export const patchClient = (body: Partial<Client>): Promise<Client> => {
  requirePermission('hr.config.write')
  if (body.billing_email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(body.billing_email)) {
    fail(400, 'validation_failed', 'billing_email is not a valid email address.')
  }
  if (body.gstin && body.gstin.length !== 15) {
    fail(400, 'validation_failed', 'gstin must be exactly 15 characters.')
  }
  Object.assign(db.client, body, { updated_at: new Date().toISOString() })
  return wait({ ...db.client })
}

/** GET /api/client/modules */
export const getModules = () => {
  requirePermission('hr.config.read')
  return wait({ ...db.context.modules })
}

/** GET /api/departments */
export const listDepartments = (): Promise<Department[]> => {
  requirePermission('hr.config.read')
  return wait([...db.departments])
}

/** POST /api/departments */
export const createDepartment = (body: { name: string; code: string; parent_id?: string | null }) => {
  requirePermission('hr.config.write')
  const code = body.code.toUpperCase()
  if (db.departments.some((d) => d.code === code)) {
    fail(409, 'already_exists', `Another department already uses code ${code}.`)
  }
  const row: Department = {
    id: `DEP-${code}`, name: body.name, code,
    parent_id: body.parent_id ?? null, employee_count: 0,
  }
  db.departments.push(row)
  return wait(row)
}

/** PATCH /api/departments/:id */
export const patchDepartment = (id: string, body: Partial<Department>) => {
  requirePermission('hr.config.write')
  const row = db.departments.find((d) => d.id === id)
  if (!row) fail(404, 'not_found', 'Department not under this client.')
  // A node cannot become its own descendant.
  if (body.parent_id) {
    let cursor: string | null = body.parent_id
    while (cursor) {
      if (cursor === id) fail(400, 'validation_failed', 'That parent would create a cycle.')
      cursor = db.departments.find((d) => d.id === cursor)?.parent_id ?? null
    }
  }
  Object.assign(row!, body)
  return wait({ ...row! })
}

/** DELETE /api/departments/:id */
export const deleteDepartment = (id: string) => {
  requirePermission('hr.config.write')
  const row = db.departments.find((d) => d.id === id)
  if (!row) fail(404, 'not_found', 'Department not under this client.')
  if (row!.employee_count > 0) {
    fail(409, 'department_not_empty',
      `${row!.employee_count} employees are still attached to ${row!.name}.`,
      { employee_count: row!.employee_count })
  }
  const children = db.departments.filter((d) => d.parent_id === id).length
  if (children > 0) {
    fail(409, 'department_not_empty', `${row!.name} still has ${children} child departments.`, { child_count: children })
  }
  db.departments.splice(db.departments.indexOf(row!), 1)
  return wait({ deleted: true, id })
}

/** GET /api/bands — ascending by rank */
export const listBands = (): Promise<Band[]> => {
  requirePermission('hr.config.read')
  return wait([...db.bands].sort((a, b) => a.rank - b.rank))
}

/** POST /api/bands */
export const createBand = (body: { code: string; label: string; rank: number }) => {
  requirePermission('hr.config.write')
  if (body.rank <= 0) fail(400, 'validation_failed', 'rank must be a positive integer.')
  const clash = db.bands.find((b) => b.code === body.code || b.rank === body.rank)
  if (clash) {
    fail(409, 'already_exists', `Band ${clash.code} already uses that ${clash.code === body.code ? 'code' : 'rank'}.`,
      { conflict: clash.code === body.code ? 'code' : 'rank' })
  }
  const row: Band = { id: `BND-${body.code}`, ...body }
  db.bands.push(row)
  return wait(row)
}

/** PATCH /api/bands/:id */
export const patchBand = (id: string, body: Partial<Band>) => {
  requirePermission('hr.config.write')
  const row = db.bands.find((b) => b.id === id)
  if (!row) fail(404, 'not_found', 'Band not under this client.')
  if (body.rank !== undefined && body.rank <= 0) fail(400, 'validation_failed', 'rank must be positive.')
  if (body.rank !== undefined && db.bands.some((b) => b.id !== id && b.rank === body.rank)) {
    fail(409, 'already_exists', 'That rank is taken by another band.', { conflict: 'rank' })
  }
  Object.assign(row!, body)
  return wait({ ...row! })
}

/* ===========================================================================
   Employees
   =========================================================================== */

export interface EmployeeQuery {
  q?: string
  department_id?: string
  band_id?: string
  status?: EmployeeStatus
  limit?: number
  cursor?: string
}

/** GET /api/employees — cursor-paged */
export const listEmployees = (query: EmployeeQuery = {}) => {
  requirePermission('hr.config.read')
  const limit = Math.min(query.limit ?? 50, 200)
  let rows = [...db.employees]

  if (query.q) {
    const q = query.q.toLowerCase()
    rows = rows.filter((e) =>
      e.name.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q) ||
      e.hrms_employee_id.toLowerCase().includes(q))
  }
  if (query.department_id) rows = rows.filter((e) => e.department_id === query.department_id)
  if (query.band_id) rows = rows.filter((e) => e.band?.id === query.band_id)
  if (query.status) rows = rows.filter((e) => e.status === query.status)

  const start = query.cursor ? rows.findIndex((e) => e.id === atob(query.cursor!)) + 1 : 0
  const page = rows.slice(start, start + limit)
  const hasMore = start + limit < rows.length

  return wait({
    data: page,
    next_cursor: hasMore && page.length ? btoa(page[page.length - 1].id) : null,
    has_more: hasMore,
    total: rows.length,
  })
}

/** GET /api/employees/:id — with the manager chain */
export const getEmployee = (id: string): Promise<EmployeeDetail> => {
  requirePermission('hr.config.read')
  const e = db.employees.find((x) => x.id === id)
  if (!e) fail(404, 'not_found', 'No such employee under this client.')

  // Walk manager_employee_id upward. Stops at a cycle rather than looping.
  const chain: EmployeeDetail['manager_chain'] = []
  const seen = new Set<string>([id])
  let cursor = e!.manager_employee_id
  while (cursor && !seen.has(cursor)) {
    seen.add(cursor)
    const m = db.employees.find((x) => x.id === cursor)
    if (!m) break
    chain.push({ id: m.id, name: m.name, band: m.band })
    cursor = m.manager_employee_id
  }
  return wait({ ...e!, manager_chain: chain })
}

/** PATCH /api/employees/:id — local override */
export const patchEmployee = (id: string, body: Partial<Employee> & { band_id?: string | null }) => {
  requirePermission('hr.config.write')
  const e = db.employees.find((x) => x.id === id)
  if (!e) fail(404, 'not_found', 'No such employee under this client.')
  if (body.manager_employee_id === id) {
    fail(400, 'validation_failed', 'An employee cannot manage themselves.')
  }
  if (body.email && db.employees.some((x) => x.id !== id && x.email === body.email)) {
    fail(409, 'already_exists', 'That email is already used by another employee.')
  }
  if ('band_id' in body) {
    const b = body.band_id ? db.bands.find((x) => x.id === body.band_id) : null
    e!.band = b ? { id: b.id, code: b.code, rank: b.rank } : null
    delete body.band_id
  }
  Object.assign(e!, body, { updated_at: new Date().toISOString() })
  return wait({ ...e! })
}

/** POST /api/employees/import — async, returns 202 */
export const importEmployees = (payload: { rows: number; filename?: string }) => {
  requirePermission('hr.config.write')
  if (payload.rows > 10000) {
    fail(400, 'validation_failed', 'Batch exceeds 10,000 rows.')
  }
  const id = `IMB-${2034 + Object.keys(db.importBatches).length}`
  db.importBatches[id] = {
    batch_id: id, status: 'queued', total: payload.rows,
    processed: 0, created: 0, updated: 0, errors: [], finished_at: null,
  }
  // Simulate the queue draining so the poll UI has something to show.
  let tick = 0
  const timer = setInterval(() => {
    const b = db.importBatches[id]
    tick++
    b.status = 'processing'
    b.processed = Math.min(b.total, Math.round((tick / 6) * b.total))
    b.created = Math.round(b.processed * 0.04)
    b.updated = b.processed - b.created - b.errors.length
    if (tick === 3) {
      b.errors.push({ row: 88, hrms_employee_id: 'ACME-60112', problem: "unknown department_code 'ENGG'" })
    }
    if (tick >= 6) {
      b.status = 'completed'
      b.processed = b.total
      b.finished_at = new Date().toISOString()
      clearInterval(timer)
    }
  }, 700)
  return wait({ batch_id: id, status: 'queued' as const, total: payload.rows })
}

/** GET /api/employees/import/:batch_id */
export const getImportBatch = (batchId: string): Promise<ImportBatch> => {
  requirePermission('hr.config.read')
  const b = db.importBatches[batchId]
  if (!b) fail(404, 'not_found', 'No such batch under this client.')
  return wait({ ...b! }, 80)
}

export const listImportBatches = (): Promise<ImportBatch[]> =>
  wait(Object.values(db.importBatches).sort((a, b) => b.batch_id.localeCompare(a.batch_id)))

/* ===========================================================================
   Flexi — requires modules.flexi
   =========================================================================== */

/** GET /api/flexi/plans */
export const listPlans = (status?: FlexiPlan['status']): Promise<FlexiPlan[]> => {
  requireModule('flexi')
  requirePermission('hr.config.read')
  const rows = status ? db.plans.filter((p) => p.status === status) : db.plans
  return wait([...rows])
}

/** POST /api/flexi/plans */
export const createPlan = (body: Omit<FlexiPlan, 'id' | 'status'>) => {
  requireModule('flexi')
  requirePermission('hr.config.write')
  if (body.effective_to <= body.effective_from) {
    fail(400, 'validation_failed', 'effective_to must be after effective_from.')
  }
  const overlap = db.plans.find((p) =>
    p.status === 'published' &&
    body.effective_from <= p.effective_to && body.effective_to >= p.effective_from)
  if (overlap) {
    fail(409, 'already_exists', `${overlap.name} already covers an overlapping date range.`)
  }
  const row: FlexiPlan = { ...body, id: `PLN-${Date.now().toString(36).toUpperCase()}`, status: 'draft', pocket_count: 0, enrolled_count: 0 }
  db.plans.unshift(row)
  db.allocations[row.id] = []
  return wait(row)
}

/** PATCH /api/flexi/plans/:id — drafts only */
export const patchPlan = (id: string, body: Partial<FlexiPlan>) => {
  requireModule('flexi')
  requirePermission('hr.config.write')
  const p = db.plans.find((x) => x.id === id)
  if (!p) fail(404, 'not_found', 'No such plan in this client.')
  if (p!.status !== 'draft') {
    fail(409, 'stage_conflict', `Plan is ${p!.status}; only drafts are editable.`, { status: p!.status })
  }
  Object.assign(p!, body)
  return wait({ ...p! })
}

/** POST /api/flexi/plans/:id/publish — irreversible */
export const publishPlan = (id: string) => {
  requireModule('flexi')
  requirePermission('hr.config.write')
  const p = db.plans.find((x) => x.id === id)
  if (!p) fail(404, 'not_found', 'No such plan in this client.')
  if (p!.status !== 'draft') fail(409, 'stage_conflict', `Plan is already ${p!.status}.`, { status: p!.status })

  // 422 when the grid is incomplete: a band row totalling zero blocks publish.
  const grid = db.allocations[id] ?? []
  const offenders = db.bands
    .filter((b) => grid.filter((a) => a.band_id === b.id).reduce((s, a) => s + a.amount, 0) === 0)
    .map((b) => b.id)
  if (offenders.length) {
    const first = db.bands.find((b) => b.id === offenders[0])!
    fail(422, 'validation_failed', `Band ${first.code} has a zero total allocation.`, { bands: offenders })
  }

  p!.status = 'published'
  p!.published_at = new Date().toISOString()
  const wallets = db.employees.filter((e) => e.status === 'active' && e.band).length
  return wait({ id, status: 'published' as const, published_at: p!.published_at, wallets_created: wallets })
}

/** GET /api/flexi/plans/:id/pockets */
export const listPockets = (planId: string): Promise<Pocket[]> => {
  requireModule('flexi')
  requirePermission('hr.config.read')
  return wait(db.pockets.filter((p) => p.plan_id === planId))
}

/** POST /api/flexi/plans/:id/pockets */
export const createPocket = (planId: string, body: { benefit_id: string; label: string; spend_rule?: Pocket['spend_rule'] }) => {
  requireModule('flexi')
  requirePermission('hr.config.write')
  const plan = db.plans.find((p) => p.id === planId)
  if (!plan) fail(404, 'not_found', 'No such plan in this client.')
  if (plan!.status !== 'draft') fail(409, 'stage_conflict', 'Pockets can only be added to a draft plan.')
  if (db.pockets.some((p) => p.plan_id === planId && p.benefit_id === body.benefit_id)) {
    fail(409, 'already_exists', 'This plan already has a pocket on that benefit.')
  }
  const row: Pocket = {
    id: `PKT-${body.benefit_id.split('-')[1]}-${planId.slice(-3)}`,
    plan_id: planId, benefit_id: body.benefit_id, label: body.label,
    spend_rule: body.spend_rule ?? 'strict', allocation_count: 0,
  }
  db.pockets.push(row)
  plan!.pocket_count = (plan!.pocket_count ?? 0) + 1
  return wait(row)
}

/** DELETE /api/flexi/pockets/:id */
export const deletePocket = (id: string) => {
  requireModule('flexi')
  requirePermission('hr.config.write')
  const p = db.pockets.find((x) => x.id === id)
  if (!p) fail(404, 'not_found', 'No such pocket in this client.')
  const refs = (db.allocations[p!.plan_id] ?? []).filter((a) => a.pocket_id === id && a.amount > 0).length
  if (refs > 0) {
    fail(409, 'stage_conflict', `${refs} allocation rows reference this pocket. Clear the grid rows first.`, { allocation_count: refs })
  }
  db.pockets.splice(db.pockets.indexOf(p!), 1)
  db.allocations[p!.plan_id] = (db.allocations[p!.plan_id] ?? []).filter((a) => a.pocket_id !== id)
  return wait({ deleted: true, id })
}

/** GET /api/flexi/plans/:id/allocations */
export const getAllocations = (planId: string): Promise<AllocationGrid> => {
  requireModule('flexi')
  requirePermission('hr.config.read')
  return wait(buildGrid(planId))
}

/** PUT /api/flexi/plans/:id/allocations — bulk replace, atomic */
export const putAllocations = (planId: string, rows: Allocation[]): Promise<AllocationGrid> => {
  requireModule('flexi')
  requirePermission('hr.config.write')
  const plan = db.plans.find((p) => p.id === planId)
  if (!plan) fail(404, 'not_found', 'No such plan in this client.')
  if (plan!.status !== 'draft') {
    fail(409, 'stage_conflict', 'Plan is published — the grid is locked.', { status: plan!.status })
  }
  const seen = new Set<string>()
  rows.forEach((r, i) => {
    if (r.amount < 0) fail(400, 'validation_failed', 'Allocation amounts cannot be negative.', { row: i })
    const key = `${r.band_id}|${r.pocket_id}`
    if (seen.has(key)) fail(400, 'validation_failed', 'Duplicate band × pocket cell.', { row: i })
    seen.add(key)
  })
  db.allocations[planId] = rows
  return wait(buildGrid(planId))
}

function buildGrid(planId: string): AllocationGrid {
  const rows = db.allocations[planId] ?? []
  const bandTotals = db.bands.map((b) => ({
    band_id: b.id,
    total: rows.filter((a) => a.band_id === b.id).reduce((s, a) => s + a.amount, 0),
  }))
  return {
    allocations: rows,
    band_totals: bandTotals,
    plan_total: rows.reduce((s, a) => s + a.amount, 0),
  }
}

/** GET /api/flexi/enrolments */
export const listEnrolments = (planId: string): Promise<Enrolment[]> => {
  requireModule('flexi')
  requirePermission('hr.config.read')
  return wait(db.enrolments.filter((e) => e.plan_id === planId))
}

/* ===========================================================================
   Rewards — requires modules.rewards
   =========================================================================== */

/** GET /api/rewards/programmes */
export const listProgrammes = (): Promise<Programme[]> => {
  requireModule('rewards')
  requirePermission('hr.config.read')
  return wait([...db.programmes])
}

/** POST /api/rewards/programmes */
export const createProgramme = (body: Omit<Programme, 'id'>) => {
  requireModule('rewards')
  requirePermission('hr.config.write')
  if (body.effective_to <= body.effective_from) {
    fail(400, 'validation_failed', 'effective_to must be after effective_from.')
  }
  if (body.points_rate !== null && body.points_rate <= 0) {
    fail(400, 'validation_failed', 'points_rate must be positive.')
  }
  const row: Programme = { ...body, id: `PRG-${Date.now().toString(36).toUpperCase()}` }
  db.programmes.unshift(row)
  return wait(row)
}

/** GET /api/rewards/award-types */
export const listAwardTypes = (): Promise<AwardType[]> => {
  requireModule('rewards')
  requirePermission('hr.config.read')
  return wait([...db.awardTypes])
}

/** POST /api/rewards/award-types */
export const createAwardType = (body: Omit<AwardType, 'id'>) => {
  requireModule('rewards')
  requirePermission('hr.config.write')
  // Value fields must be consistent with value_kind.
  if (body.value_kind === 'money' && !body.value_amount) {
    fail(400, 'validation_failed', 'value_amount is required when value_kind is money.')
  }
  if (body.value_kind === 'points' && !body.points) {
    fail(400, 'validation_failed', 'points is required when value_kind is points.')
  }
  if (body.value_kind === 'symbolic' && (body.value_amount || body.points)) {
    fail(400, 'validation_failed', 'A symbolic award carries neither value_amount nor points.')
  }
  if (db.awardTypes.some((a) => a.code === body.code.toUpperCase())) {
    fail(409, 'already_exists', `Code ${body.code.toUpperCase()} is already used in this client.`)
  }
  const row: AwardType = { ...body, code: body.code.toUpperCase(), id: `AWD-${body.code.toUpperCase()}` }
  db.awardTypes.push(row)
  return wait(row)
}

/** PATCH /api/rewards/award-types/:id — code and value_kind immutable once granted */
export const patchAwardType = (id: string, body: Partial<AwardType>) => {
  requireModule('rewards')
  requirePermission('hr.config.write')
  const a = db.awardTypes.find((x) => x.id === id)
  if (!a) fail(404, 'not_found', 'No such award type in this client.')
  const granted = db.grants.some((g) => g.award_type_id === id)
  if (granted && (body.code !== undefined || body.value_kind !== undefined)) {
    fail(409, 'stage_conflict', 'code and value_kind are immutable once grants reference this type.')
  }
  Object.assign(a!, body)
  return wait({ ...a! })
}

/** GET /api/rewards/budgets */
export const listBudgets = (scope?: RewardBudget['scope']): Promise<RewardBudget[]> => {
  requireModule('rewards')
  requirePermission('hr.config.read')
  const rows = scope ? db.budgets.filter((b) => b.scope === scope) : db.budgets
  return wait([...rows])
}

/** POST /api/rewards/budgets */
export const createBudget = (body: {
  scope: RewardBudget['scope']; scope_id: string | null
  amount: number | null; award_count: number | null
  period: string; period_key: string; owner_employee_id: string
}) => {
  requireModule('rewards')
  requirePermission('hr.config.write')
  if (body.amount === null && body.award_count === null) {
    fail(400, 'validation_failed', 'At least one of amount or award_count must be set.')
  }
  if (body.scope !== 'client' && !body.scope_id) {
    fail(400, 'validation_failed', 'scope_id is required unless scope is client.')
  }
  if (db.budgets.some((b) => b.scope === body.scope && b.scope_id === body.scope_id && b.period_key === body.period_key)) {
    fail(409, 'already_exists', 'A pot for this scope and period already exists.')
  }
  const row: RewardBudget = {
    ...body, id: `BDG-${Date.now().toString(36).toUpperCase()}`,
    spent: 0, awards_used: 0,
    remaining: body.amount, awards_remaining: body.award_count,
  }
  db.budgets.push(row)
  return wait(row)
}

/** GET /api/rewards/rules */
export const listRules = (): Promise<Rule[]> => {
  requireModule('rewards')
  requirePermission('hr.config.read')
  return wait([...db.rules])
}

/** POST /api/rewards/rules */
export const createRule = (body: Omit<Rule, 'id'>) => {
  requireModule('rewards')
  requirePermission('hr.config.write')
  if (body.requires_approval && !body.approver_role) {
    fail(400, 'validation_failed', 'approver_role is required when requires_approval is true.')
  }
  const row: Rule = { ...body, id: `RUL-${db.rules.length + 35}` }
  db.rules.push(row)
  return wait(row)
}

export interface GrantQuery {
  award_type_id?: string
  recipient_employee_id?: string
  status?: Grant['status']
  limit?: number
}

/** GET /api/rewards/grants */
export const listGrants = (query: GrantQuery = {}): Promise<Grant[]> => {
  requireModule('rewards')
  let rows = [...db.grants]
  if (query.award_type_id) rows = rows.filter((g) => g.award_type_id === query.award_type_id)
  if (query.recipient_employee_id) rows = rows.filter((g) => g.recipient.id === query.recipient_employee_id)
  if (query.status) rows = rows.filter((g) => g.status === query.status)
  return wait(rows.slice(0, query.limit ?? 200))
}

/** POST /api/rewards/grants — Idempotency-Key required */
export const createGrant = (body: {
  award_type_id: string
  recipient_employee_id: string
  citation: string
  budget_id?: string
  idempotency_key: string
}) => {
  requireModule('rewards')
  requirePermission('reward.grant')
  if (!body.idempotency_key) fail(400, 'validation_failed', 'Idempotency-Key header is required.')
  if (!body.citation.trim()) fail(400, 'validation_failed', 'citation is required.')

  const at = db.awardTypes.find((a) => a.id === body.award_type_id)
  if (!at) fail(404, 'not_found', 'Award type does not resolve.')
  if (at!.requires_nomination) {
    fail(400, 'validation_failed', `${at!.label} only issues through the nomination flow.`)
  }
  const rec = db.employees.find((e) => e.id === body.recipient_employee_id)
  if (!rec) fail(404, 'not_found', 'Recipient does not resolve.')

  // Resolve the nearest pot with headroom: manager -> department -> client.
  const amount = at!.value_amount ?? 0
  let pot = body.budget_id ? db.budgets.find((b) => b.id === body.budget_id) : undefined
  if (!pot && amount > 0) {
    pot =
      db.budgets.find((b) => b.scope === 'manager' && b.scope_id === rec!.manager_employee_id && headroom(b) >= amount) ??
      db.budgets.find((b) => b.scope === 'department' && b.scope_id === rec!.department_id && headroom(b) >= amount) ??
      db.budgets.find((b) => b.scope === 'client' && headroom(b) >= amount)
  }
  if (amount > 0 && !pot) {
    const best = db.budgets.reduce((a, b) => (headroom(a) > headroom(b) ? a : b))
    fail(422, 'budget_exhausted',
      `No resolvable pot covers ₹${(amount / 100).toLocaleString('en-IN')}.`,
      { budget_id: best.id, remaining: headroom(best), required: amount })
  }

  const rule = db.rules.find((r) => r.award_type_id === at!.id)
  const needsApproval = rule?.requires_approval ?? false
  const id = `GRT-${1181 + db.grants.length}`

  const grant: Grant = {
    id, award_type_id: at!.id,
    recipient: { id: rec!.id, name: rec!.name },
    granted_by: { id: db.context.user.id, name: db.context.user.name },
    amount: at!.value_amount,
    status: needsApproval ? 'pending_approval' : 'issued',
    citation: body.citation,
    certificate_id: !needsApproval && at!.certificate_template_id ? `CRT-${2300 + db.grants.length}` : null,
    issued_at: new Date().toISOString(),
  }
  db.grants.unshift(grant)

  if (needsApproval) {
    const apr: ApprovalRequest = {
      id: `APR-${775 + db.approvals.length}`,
      subject_type: 'reward_grant', subject_id: id,
      requested_by: db.context.user.id, current_step: 1,
      steps: [{ step: 1, approver_role: rule!.approver_role ?? 'hr_admin', status: 'pending' }],
      summary: `${at!.label} ${at!.value_amount ? `₹${(at!.value_amount / 100).toLocaleString('en-IN')}` : ''} to ${rec!.name}`.trim(),
      created_at: new Date().toISOString(),
    }
    db.approvals.unshift(apr)
    return wait({ id, status: 'pending_approval' as const, approval_request_id: apr.id })
  }

  if (pot && amount > 0) {
    pot.spent += amount
    pot.awards_used += 1
    pot.remaining = pot.amount === null ? null : pot.amount - pot.spent
    pot.awards_remaining = pot.award_count === null ? null : pot.award_count - pot.awards_used
  }
  return wait({
    id, status: 'issued' as const, amount: at!.value_amount,
    budget_id: pot?.id ?? null, certificate_id: grant.certificate_id, issued_at: grant.issued_at,
  })
}

const headroom = (b: RewardBudget) => (b.amount === null ? Number.MAX_SAFE_INTEGER : b.amount - b.spent)

/** GET /api/rewards/nominations */
export const listNominations = (outcome?: Nomination['outcome']): Promise<Nomination[]> => {
  requireModule('rewards')
  const rows = outcome ? db.nominations.filter((n) => n.outcome === outcome) : db.nominations
  return wait([...rows])
}

/** POST /api/rewards/nominations/:id/decide */
export const decideNomination = (id: string, outcome: 'won' | 'shortlisted' | 'rejected', note?: string) => {
  requireModule('rewards')
  requirePermission('reward.approve')
  const n = db.nominations.find((x) => x.id === id)
  if (!n) fail(404, 'not_found', 'No such nomination in this client.')
  if (n!.outcome === 'won' || n!.outcome === 'rejected') {
    fail(409, 'stage_conflict', `Nomination already decided ${n!.outcome}.`)
  }
  n!.outcome = outcome

  // 'won' atomically issues the grant and renders the certificate.
  if (outcome === 'won') {
    const at = db.awardTypes.find((a) => a.id === n!.award_type_id)!
    const gid = `GRT-${1181 + db.grants.length}`
    const cid = at.certificate_template_id ? `CRT-${2400 + db.grants.length}` : null
    db.grants.unshift({
      id: gid, award_type_id: at.id,
      recipient: n!.nominee, granted_by: { id: db.context.user.id, name: db.context.user.name },
      amount: at.value_amount, status: 'issued', citation: n!.justification,
      certificate_id: cid, issued_at: new Date().toISOString(),
    })
    return wait({ id, outcome, grant_id: gid, certificate_id: cid, decided_by: db.context.user.id, decided_at: new Date().toISOString() })
  }
  return wait({ id, outcome, grant_id: null, certificate_id: null, decided_by: db.context.user.id, decided_at: new Date().toISOString() })
}

/* ===========================================================================
   Approvals
   =========================================================================== */

/** GET /api/approvals/inbox — caller-relative, oldest first */
export const getApprovalInbox = (subjectType?: ApprovalRequest['subject_type']): Promise<ApprovalRequest[]> => {
  const rows = db.approvals.filter((a) => a.current_step !== null)
  const filtered = subjectType ? rows.filter((a) => a.subject_type === subjectType) : rows
  return wait([...filtered].sort((a, b) => a.created_at.localeCompare(b.created_at)))
}

/** GET /api/approvals/:id */
export const getApproval = (id: string): Promise<ApprovalRequest> => {
  const a = db.approvals.find((x) => x.id === id)
  if (!a) fail(404, 'not_found', 'No such request visible to this caller.')
  return wait({ ...a! })
}

/** POST /api/approvals/:id/approve */
export const approveRequest = (id: string, note?: string) => {
  const a = db.approvals.find((x) => x.id === id)
  if (!a) fail(404, 'not_found', 'No such request.')
  if (a!.current_step === null) fail(409, 'stage_conflict', 'Request already fully approved or rejected.')

  const step = a!.steps!.find((s) => s.step === a!.current_step)!
  step.status = 'approved'
  step.acted_by = db.context.user.id
  step.acted_at = new Date().toISOString()
  step.note = note

  const next = a!.steps!.find((s) => s.status === 'pending')
  if (next) {
    a!.current_step = next.step
    return wait({ id, status: 'in_progress' as const, current_step: next.step, subject_result: null })
  }

  a!.current_step = null
  // Final approval executes the subject: a reward grant issues.
  let result: Record<string, string> | null = null
  if (a!.subject_type === 'reward_grant') {
    const g = db.grants.find((x) => x.id === a!.subject_id)
    if (g) {
      g.status = 'issued'
      const at = db.awardTypes.find((t) => t.id === g.award_type_id)
      if (at?.certificate_template_id && !g.certificate_id) {
        g.certificate_id = `CRT-${2500 + db.grants.length}`
      }
      result = { grant_id: g.id, certificate_id: g.certificate_id ?? '' }
    }
  }
  return wait({ id, status: 'approved' as const, current_step: null, subject_result: result })
}

/** POST /api/approvals/:id/reject — terminal, reason mandatory */
export const rejectRequest = (id: string, reason: string) => {
  if (!reason.trim()) fail(400, 'validation_failed', 'A reason is required — the requester always learns why.')
  const a = db.approvals.find((x) => x.id === id)
  if (!a) fail(404, 'not_found', 'No such request.')
  if (a!.current_step === null) fail(409, 'stage_conflict', 'Request already approved or rejected.')

  const step = a!.steps!.find((s) => s.step === a!.current_step)!
  step.status = 'rejected'
  step.acted_by = db.context.user.id
  step.acted_at = new Date().toISOString()
  step.note = reason
  a!.current_step = null

  const g = db.grants.find((x) => x.id === a!.subject_id)
  if (g) g.status = 'rejected'
  return wait({ id, status: 'rejected' as const, rejected_at: new Date().toISOString() })
}

/* ===========================================================================
   Certificates
   =========================================================================== */

/** GET /api/certificates/templates — client's own + global library */
export const listTemplates = (scope: 'own' | 'global' | 'all' = 'all'): Promise<Template[]> => {
  requirePermission('hr.config.read')
  let rows = [...db.templates]
  if (scope === 'own') rows = rows.filter((t) => t.client_id !== null)
  if (scope === 'global') rows = rows.filter((t) => t.client_id === null)
  return wait(rows.sort((a, b) => Number(b.active) - Number(a.active)))
}

/** POST /api/certificates/templates */
export const createTemplate = (body: { name: string; body_html: string; orientation?: Template['orientation']; page_size?: Template['page_size'] }) => {
  requirePermission('hr.config.write')
  // Unknown merge tokens are a 400 — a typo would otherwise render literally.
  const known = new Set(['recipient_name', 'award_label', 'citation', 'grantor_name', 'issued_on', 'client_logo', 'serial'])
  const used = [...body.body_html.matchAll(/\{\{\s*([a-z_]+)\s*\}\}/g)].map((m) => m[1])
  const bad = [...new Set(used.filter((t) => !known.has(t)))]
  if (bad.length) {
    fail(400, 'validation_failed', `Unknown merge token${bad.length > 1 ? 's' : ''}: ${bad.join(', ')}.`, { tokens: bad })
  }
  if (/<script/i.test(body.body_html)) {
    fail(400, 'validation_failed', 'Script tags are stripped server-side and are not allowed.')
  }
  if (db.templates.some((t) => t.client_id === 'CLI-ACME' && t.name === body.name)) {
    fail(409, 'already_exists', 'Template name already used in this client.')
  }
  const row: Template = {
    id: `TPL-${Date.now().toString(36).toUpperCase()}`, client_id: 'CLI-ACME',
    name: body.name, body_html: body.body_html,
    orientation: body.orientation ?? 'landscape', page_size: body.page_size ?? 'A4',
    version: 1, active: true,
  }
  db.templates.unshift(row)
  return wait(row)
}

export const listCertificates = (): Promise<Certificate[]> => wait([...db.certificates])

/** GET /api/certificates/:id */
export const getCertificate = (id: string): Promise<Certificate> => {
  const c = db.certificates.find((x) => x.id === id)
  if (!c) fail(404, 'not_found', 'No such certificate visible to this caller.')
  return wait({ ...c! })
}

/** POST /api/certificates/:id/revoke */
export const revokeCertificate = (id: string, reason: string) => {
  requirePermission('hr.config.write')
  if (!reason.trim()) fail(400, 'validation_failed', 'reason is required.')
  const c = db.certificates.find((x) => x.id === id)
  if (!c) fail(404, 'not_found', 'No such certificate in this client.')
  if (c!.revoked_at) fail(409, 'stage_conflict', 'Certificate already revoked.')
  c!.revoked_at = new Date().toISOString()
  return wait({ id, revoked_at: c!.revoked_at })
}

/* ===========================================================================
   Reporting
   =========================================================================== */

/** GET /api/reports/wallet-summary */
export const getWalletSummary = (periodKey: string): Promise<WalletSummary> => {
  requireModule('flexi')
  requirePermission('hr.config.read')
  const grid = db.allocations['PLN-FY27'] ?? []

  const byBand = db.bands.map((b) => {
    const headcount = db.employees.filter((e) => e.band?.id === b.id && e.status !== 'exited').length
    const perHead = grid.filter((a) => a.band_id === b.id).reduce((s, a) => s + a.amount, 0)
    const allocated = perHead * headcount
    return { band_id: b.id, code: b.code, allocated, spent: Math.round(allocated * 0.38), lapsed: 0 }
  })

  const totalAllocated = byBand.reduce((s, b) => s + b.allocated, 0)
  const byDept = db.departments.map((d) => {
    const headcount = db.employees.filter((e) => e.department_id === d.id && e.status !== 'exited').length
    const share = headcount / Math.max(1, db.employees.length)
    const allocated = Math.round(totalAllocated * share)
    return { department_id: d.id, name: d.name, allocated, spent: Math.round(allocated * 0.38), lapsed: 0 }
  })

  return wait({
    period_key: periodKey,
    totals: {
      allocated: totalAllocated,
      spent: byBand.reduce((s, b) => s + b.spent, 0),
      lapsed: 0,
    },
    by_band: byBand,
    by_department: byDept,
  })
}

/** GET /api/reports/reward-summary */
export const getRewardSummary = (periodKey: string): Promise<RewardSummary> => {
  requireModule('rewards')
  requirePermission('hr.config.read')
  const byType = db.awardTypes.map((a) => {
    const gs = db.grants.filter((g) => g.award_type_id === a.id && g.status === 'issued')
    return {
      award_type_id: a.id, code: a.code, grants: gs.length,
      total_amount: gs.reduce((s, g) => s + (g.amount ?? 0), 0),
      total_points: a.value_kind === 'points' ? gs.length * (a.points ?? 0) : 0,
    }
  })
  return wait({
    period_key: periodKey,
    by_award_type: byType,
    budgets: db.budgets.map((b) => ({
      budget_id: b.id, scope: b.scope, amount: b.amount, spent: b.spent,
      award_count: b.award_count, awards_used: b.awards_used,
      utilisation_pct: b.amount
        ? Math.round((b.spent / b.amount) * 1000) / 10
        : b.award_count
          ? Math.round((b.awards_used / b.award_count) * 1000) / 10
          : 0,
    })),
    pending_approvals: db.approvals.filter((a) => a.current_step !== null).length,
  })
}

/** POST /api/reports/exports */
export const createExport = (kind: ExportKind, periodKey: string, format: 'csv' | 'xlsx' = 'csv') => {
  requirePermission('hr.config.read')
  const running = db.exports.filter((e) => e.status === 'queued' || e.status === 'running').length
  if (running >= 3) {
    fail(429, 'rate_limited', 'Too many concurrent exports for this client (limit 3).')
  }
  const id = `EXP-${5591 + db.exports.length}`
  const job: ExportJob = { export_id: id, kind, status: 'queued', requested_at: new Date().toISOString() }
  db.exports.unshift(job)
  setTimeout(() => { job.status = 'running' }, 900)
  setTimeout(() => {
    job.status = 'ready'
    job.file_url = `https://cdn.workperks.in/exports/${id}.${format}?sig=demo`
    job.row_count = 41 + Math.round(Math.abs(Math.sin(db.exports.length)) * 900)
  }, 2600)
  return wait({ export_id: id, status: 'queued' as const })
}

export const listExports = (): Promise<ExportJob[]> => wait([...db.exports], 80)

/* ===========================================================================
   Derived helpers the UI needs but no documented endpoint returns.
   Everything below is computed client-side and flagged in the UI as a gap.
   =========================================================================== */

/** Coverage % — dashboard tile 01 and Reports. No endpoint returns this. */
export const deriveCoverage = () => {
  const eligible = db.employees.filter((e) => e.status === 'active')
  const recognisedIds = new Set(db.grants.filter((g) => g.status === 'issued').map((g) => g.recipient.id))
  const recognised = eligible.filter((e) => recognisedIds.has(e.id))
  return {
    eligible: eligible.length,
    recognised: recognised.length,
    pct: eligible.length ? Math.round((recognised.length / eligible.length) * 1000) / 10 : 0,
    never: eligible.filter((e) => !recognisedIds.has(e.id)),
  }
}

/** Manager scorecard — Reports module. No endpoint returns this. */
export const deriveManagerScorecard = () => {
  const managerIds = [...new Set(db.employees.map((e) => e.manager_employee_id).filter(Boolean))] as string[]
  return managerIds.map((id) => {
    const mgr = db.employees.find((e) => e.id === id)
    const reports = db.employees.filter((e) => e.manager_employee_id === id && e.status === 'active')
    const given = db.grants.filter((g) => g.granted_by.id === id && g.status === 'issued')
    const recognisedIds = new Set(db.grants.filter((g) => g.status === 'issued').map((g) => g.recipient.id))
    const covered = reports.filter((r) => recognisedIds.has(r.id)).length
    return {
      id, name: mgr?.name ?? id,
      department: db.departments.find((d) => d.id === mgr?.department_id)?.name ?? '—',
      reports: reports.length,
      given: given.length,
      spend: given.reduce((s, g) => s + (g.amount ?? 0), 0),
      coverage: reports.length ? Math.round((covered / reports.length) * 100) : 0,
    }
  }).sort((a, b) => a.coverage - b.coverage)
}

export const getDepartments = () => db.departments
export const getBands = () => db.bands
export const getEmployeesSync = () => db.employees
export const getAwardTypesSync = () => db.awardTypes
