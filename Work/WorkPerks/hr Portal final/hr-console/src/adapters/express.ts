/**
 * expressAdapter — the documented REST routes in 01-hr-portal.md.
 *
 * None of these exist yet. Of the 56 calls tagged EXISTS in the master reference, zero are
 * HR portal routes, and 01-hr-portal.md says it outright: no HR app, no tables. This adapter
 * is written against the spec so the day the service ships, one config switch moves the app
 * onto it with no screen changes.
 *
 * Route corrections against the prototype's facade are applied here:
 *   GET  /approvals            -> GET /api/approvals/inbox   (only what awaits THIS user)
 *   GET  /certificate-templates-> GET /api/certificates/templates
 *   PUT  /certificate-templates/:id -> no update route exists; reported as a gap
 *   POST /flexi/enrolments     -> GET /api/flexi/enrolments   (the backend documents a list)
 *   POST /reports/exports      -> 202 + poll id, `kind` an enum
 */
import { AppErrorException, domainError, transportError } from '@/contract/errors'
import { moneyField, moneyToRupees } from '@/contract/money'
import { pageParams, toPage, type Page, type PageRequest } from '@/contract/pagination'
import { unsupported, type EmployeeFilter, type EmployeeOverrides, type GrantFilter, type HrConsoleClient, type NominationFilter } from '@/contract/client'
import type {
  Approval,
  AwardType,
  Band,
  Budget,
  Certificate,
  CertificateTemplate,
  Department,
  Employee,
  EmployeeId,
  ExportJob,
  ExportKind,
  Grant,
  GrantRequest,
  Grantable,
  MeContext,
  Modules,
  Nomination,
  NominationOutcome,
} from '@/contract/types'
import {
  decodeApproval,
  decodeAwardType,
  decodeBand,
  decodeBudget,
  decodeCertificate,
  decodeDepartment,
  decodeEmployee,
  decodeGrantable,
  decodeMeContext,
  decodeModules,
  decodeNomination,
  decodeTemplate,
} from './decode'
import { httpJson, num, str, wasReplayed, type HttpRequest, type HttpResult } from './http'

interface Envelope<T> {
  data?: T
  next_cursor?: string | null
  has_more?: boolean
  error?: { code?: string; message?: string; details?: Record<string, unknown> }
}

export function createExpressAdapter(baseUrl: string): HrConsoleClient {
  /**
   * The single normalisation point for this transport.
   *
   * The domain code is read from the BODY. HTTP status is a hint and never the source —
   * that is the prototype's bug, where 422 became validation_failed and swallowed
   * budget_exhausted's shortfall, and 401 fell through to internal so an expired session
   * never routed to sign-in.
   */
  async function call<T>(req: HttpRequest): Promise<HttpResult<Envelope<T>>> {
    const res = await httpJson<Envelope<T>>(baseUrl, req)
    if (res.status >= 200 && res.status < 300) return res

    const err = res.body?.error
    if (err?.code) {
      throw new AppErrorException(domainError(err.code, err.details ?? {}, err.message))
    }
    // A non-2xx with no domain code in the body never reached the domain layer.
    throw new AppErrorException(
      transportError({ code: `http_${res.status}`, status: res.status }),
    )
  }

  const unwrap = <T,>(res: HttpResult<Envelope<T>>): T => (res.body?.data ?? res.body) as T

  async function list<T, D>(path: string, page: PageRequest, filters: Record<string, unknown>, decode: (v: unknown) => D): Promise<Page<D>> {
    const res = await call<T[]>({ method: 'GET', path: `${path}?${pageParams(page, filters)}` })
    const rows = (unwrap(res) ?? []) as unknown[]
    return toPage(rows.map(decode), res.body?.next_cursor, res.body?.has_more)
  }

  return {
    kind: 'express',

    // ---- session ----
    async getMeContext(): Promise<MeContext> {
      return decodeMeContext(unwrap(await call({ method: 'GET', path: '/api/auth/me' })))
    },
    async requestOtp(email: string): Promise<void> {
      await call({ method: 'POST', path: '/api/auth/login', body: { email } })
    },
    async verifyOtp(email: string, code: string): Promise<MeContext> {
      // The cookie arrives on this response; nothing is stored client-side.
      return decodeMeContext(unwrap(await call({ method: 'POST', path: '/api/auth/verify', body: { email, code } })))
    },
    async signOut(): Promise<void> {
      await call({ method: 'POST', path: '/api/auth/logout' })
    },

    // ---- org ----
    async listDepartments(): Promise<readonly Department[]> {
      const res = await call<unknown[]>({ method: 'GET', path: '/api/departments' })
      return ((unwrap(res) ?? []) as unknown[]).map(decodeDepartment)
    },
    async createDepartment(input): Promise<Department> {
      return decodeDepartment(
        unwrap(await call({ method: 'POST', path: '/api/departments', body: { name: input.name, code: input.code, parent_id: input.parentId ?? null } })),
      )
    },
    async deleteDepartment(id: string): Promise<void> {
      // 409 department_not_empty carries {employee_count, child_count}. The body code wins.
      await call({ method: 'DELETE', path: `/api/departments/${encodeURIComponent(id)}` })
    },
    async listBands(): Promise<readonly Band[]> {
      const res = await call<unknown[]>({ method: 'GET', path: '/api/bands' })
      return ((unwrap(res) ?? []) as unknown[]).map(decodeBand)
    },
    async createBand(input): Promise<Band> {
      return decodeBand(unwrap(await call({ method: 'POST', path: '/api/bands', body: input })))
    },
    async updateBand(id, input): Promise<Band> {
      return decodeBand(unwrap(await call({ method: 'PATCH', path: `/api/bands/${encodeURIComponent(id)}`, body: input })))
    },

    // ---- people ----
    listEmployees(filter: EmployeeFilter, page: PageRequest) {
      return list('/api/employees', page, { q: filter.q, department_id: filter.departmentId, band_id: filter.bandId, status: filter.status }, decodeEmployee)
    },
    async getEmployee(id: EmployeeId): Promise<Employee> {
      return decodeEmployee(unwrap(await call({ method: 'GET', path: `/api/employees/${encodeURIComponent(id)}` })))
    },
    async updateEmployeeOverrides(id: EmployeeId, input: EmployeeOverrides): Promise<Employee> {
      // Local overrides only — HRMS wins on the next sync. The edit screen says so.
      return decodeEmployee(
        unwrap(await call({ method: 'PATCH', path: `/api/employees/${encodeURIComponent(id)}`, body: { ...input, band_id: input.bandId, department_id: input.departmentId } })),
      )
    },
    async importEmployees(payload: unknown) {
      const r = unwrap(await call<Record<string, unknown>>({ method: 'POST', path: '/api/employees/import', body: payload }))
      return { batchId: String(r?.batch_id ?? '') }
    },
    async getImportStatus(batchId: string) {
      const r = (unwrap(await call<Record<string, unknown>>({ method: 'GET', path: `/api/employees/import/${encodeURIComponent(batchId)}` })) ?? {}) as Record<string, unknown>
      return {
        total: num(r.total) ?? 0,
        created: num(r.created) ?? 0,
        updated: num(r.updated) ?? 0,
        errors: (Array.isArray(r.errors) ? r.errors : []) as { row: number; message: string }[],
      }
    },

    // ---- rewards ----
    listAwardTypes(page: PageRequest) {
      return list('/api/rewards/award-types', page, {}, decodeAwardType)
    },
    async createAwardType(input: Partial<AwardType>): Promise<AwardType> {
      return decodeAwardType(
        unwrap(
          await call({
            method: 'POST',
            path: '/api/rewards/award-types',
            body: {
              code: input.code,
              label: input.label,
              value_kind: input.valueKind,
              // Rupees back out. The one place a Money leaves the app.
              value_amount: input.valueAmount ? moneyToRupees(input.valueAmount) : null,
              points: input.points ?? null,
              certificate_template_id: input.certificateTemplateId ?? null,
              requires_nomination: input.requiresNomination ?? false,
            },
          }),
        ),
      )
    },
    listBudgets(filter, page) {
      return list('/api/rewards/budgets', page, { scope: filter.scope, period_key: filter.periodKey }, decodeBudget)
    },
    async createBudget(input: Partial<Budget>): Promise<Budget> {
      return decodeBudget(
        unwrap(
          await call({
            method: 'POST',
            path: '/api/rewards/budgets',
            body: {
              scope: input.scope,
              scope_id: input.scopeId ?? null,
              amount: input.amount ? moneyToRupees(input.amount) : null,
              award_count: input.awardCount ?? null,
              period: input.period,
              owner_employee_id: input.ownerEmployeeId ?? null,
            },
          }),
        ),
      )
    },

    async getGrantableAwards(): Promise<readonly Grantable[]> {
      const res = await call<unknown[]>({ method: 'GET', path: '/api/rewards/grantable' })
      return ((unwrap(res) ?? []) as unknown[]).map(decodeGrantable)
    },
    listGrants(filter: GrantFilter, page: PageRequest) {
      return list(
        '/api/rewards/grants',
        page,
        { period_key: filter.periodKey, award_type_id: filter.awardTypeId, recipient_employee_id: filter.recipientEmployeeId },
        (v) => decodeGrantRow(v, false),
      )
    },
    async grantAward(input: GrantRequest): Promise<Grant> {
      const res = await call<Record<string, unknown>>({
        method: 'POST',
        path: '/api/rewards/grants',
        idempotencyKey: input.idempotencyKey,
        body: {
          award_type_id: input.awardTypeId,
          award_code: input.awardCode,
          recipient_employee_id: input.recipientEmployeeId,
          citation: input.citation,
          // Omitted by default — the server resolves manager → department → client.
          ...(input.budgetId ? { budget_id: input.budgetId } : {}),
        },
      })
      // 202 means the rule requires sign-off; both are successes, distinguished by status.
      return decodeGrantRow(unwrap(res), wasReplayed(res.headers), res.status)
    },

    // ---- nominations ----
    listNominations(filter: NominationFilter, page: PageRequest) {
      return list('/api/rewards/nominations', page, { award_type_id: filter.awardTypeId, period_key: filter.periodKey, outcome: filter.outcome }, decodeNomination)
    },
    async nominate(input): Promise<Nomination> {
      return decodeNomination(
        unwrap(
          await call({
            method: 'POST',
            path: '/api/rewards/nominations',
            body: { award_type_id: input.awardTypeId, nominee_employee_id: input.nomineeEmployeeId, justification: input.justification },
          }),
        ),
      )
    },
    async decideNomination(id: string, outcome: NominationOutcome, note?: string): Promise<Nomination> {
      // `won` issues the grant, which issues the certificate. One call.
      return decodeNomination(
        unwrap(await call({ method: 'POST', path: `/api/rewards/nominations/${encodeURIComponent(id)}/decide`, body: { outcome, note } })),
      )
    },

    // ---- approvals ----
    listApprovalInbox(page: PageRequest) {
      // /inbox, not /approvals — the badge count is what awaits THIS user, and listing
      // everything shows admins other people's queues.
      return list('/api/approvals/inbox', page, {}, decodeApproval)
    },
    async getApproval(id: string): Promise<Approval> {
      return decodeApproval(unwrap(await call({ method: 'GET', path: `/api/approvals/${encodeURIComponent(id)}` })))
    },
    async approve(id: string, note?: string): Promise<Approval> {
      return decodeApproval(unwrap(await call({ method: 'POST', path: `/api/approvals/${encodeURIComponent(id)}/approve`, body: { note } })))
    },
    async reject(id: string, reason: string): Promise<Approval> {
      return decodeApproval(unwrap(await call({ method: 'POST', path: `/api/approvals/${encodeURIComponent(id)}/reject`, body: { reason } })))
    },

    // ---- certificates ----
    listCertificateTemplates(page: PageRequest) {
      // Client templates plus the global library (client_id: null), active first.
      return list('/api/certificates/templates', page, {}, decodeTemplate)
    },
    async createCertificateTemplate(input): Promise<CertificateTemplate> {
      return decodeTemplate(
        unwrap(await call({ method: 'POST', path: '/api/certificates/templates', body: { name: input.name, body_html: input.bodyHtml, orientation: input.orientation, page_size: input.pageSize } })),
      )
    },
    async uploadTemplateAsset(templateId: string, kind, file: File): Promise<void> {
      const form = new FormData()
      form.append(kind, file)
      const res = await fetch(`${baseUrl}/api/certificates/templates/${encodeURIComponent(templateId)}/assets`, {
        method: 'POST',
        body: form,
        credentials: 'include',
      })
      if (!res.ok) {
        const body = await res.json().catch(() => null)
        const code = body?.error?.code
        if (code) throw new AppErrorException(domainError(code, body.error.details ?? {}, body.error.message))
        throw new AppErrorException(transportError({ code: `http_${res.status}`, status: res.status }))
      }
    },
    async getCertificate(id: string): Promise<Certificate> {
      return decodeCertificate(unwrap(await call({ method: 'GET', path: `/api/certificates/${encodeURIComponent(id)}` })))
    },
    async revokeCertificate(id: string, reason: string): Promise<Certificate> {
      return decodeCertificate(unwrap(await call({ method: 'POST', path: `/api/certificates/${encodeURIComponent(id)}/revoke`, body: { reason } })))
    },

    // ---- client and modules ----
    async getModules(): Promise<Modules> {
      return decodeModules(unwrap(await call({ method: 'GET', path: '/api/client/modules' })))
    },
    async updateModules(input: Partial<Modules>): Promise<Modules> {
      return decodeModules(unwrap(await call({ method: 'PATCH', path: '/api/client/modules', body: input })))
    },

    // ---- reports ----
    async getWalletSummary(periodKey: string) {
      return unwrap(await call({ method: 'GET', path: `/api/reports/wallet-summary?period_key=${encodeURIComponent(periodKey)}` }))
    },
    async getRewardSummary(periodKey: string) {
      return unwrap(await call({ method: 'GET', path: `/api/reports/reward-summary?period_key=${encodeURIComponent(periodKey)}` }))
    },
    async startExport(kind: ExportKind, periodKey: string): Promise<ExportJob> {
      // 202 + poll id. `kind` is an enum; the prototype sent free-form text.
      const r = (unwrap(await call<Record<string, unknown>>({ method: 'POST', path: '/api/reports/exports', body: { kind, period_key: periodKey } })) ?? {}) as Record<string, unknown>
      return { id: String(r.id ?? ''), status: String(r.status ?? 'queued'), url: str(r.url) }
    },
    async getExportStatus(id: string): Promise<ExportJob> {
      const r = (unwrap(await call<Record<string, unknown>>({ method: 'GET', path: `/api/reports/exports/${encodeURIComponent(id)}` })) ?? {}) as Record<string, unknown>
      return { id: String(r.id ?? id), status: String(r.status ?? 'queued'), url: str(r.url) }
    },
  }
}

/** Shared by grantAward and listGrants. */
function decodeGrantRow(v: unknown, replayed: boolean, status?: number): Grant {
  const r = (v ?? {}) as Record<string, unknown>
  return {
    id: String(r.grant_id ?? r.id ?? ''),
    status: String(r.status ?? (status === 202 ? 'pending_approval' : 'issued')),
    amount: moneyField('hrms.reward_grant.amount', r.amount as number | null),
    points: num(r.points),
    ledgerId: str(r.ledger_id),
    certificateId: str(r.certificate_id),
    approvalRequestId: str(r.approval_request_id),
    replayed,
  }
}

// keep `unsupported` referenced for the documented gaps below
export const EXPRESS_GAPS = {
  updateCertificateTemplate: () =>
    unsupported('updateCertificateTemplate', 'The backend creates via POST /api/certificates/templates and documents no update route.'),
}
