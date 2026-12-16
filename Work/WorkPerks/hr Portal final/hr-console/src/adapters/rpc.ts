/**
 * rpcAdapter — the live Postgres functions, through PostgREST.
 *
 * This is the transport that exists today: me_context(), give_reward(),
 * give_reward_by_code(), my_grantable(), and the my_* views. Verified against the database.
 *
 * Two failure branches, never collapsed:
 *
 *   transport  non-2xx PostgREST {code, message, details, hint} where code is a SQLSTATE or
 *              PGRST string. Diagnostic. Never becomes a domain code.
 *   domain     HTTP 200 carrying {ok: false, error: '<code>', ...details}. The domain code
 *              is in `error`, and every other key is a detail.
 *
 * Everything the HR portal needs but the database does not expose throws `unsupported()`.
 * It does not fake a response. Those are the gaps in the report.
 */
import { AppErrorException, domainError, transportError } from '@/contract/errors'
import { moneyField } from '@/contract/money'
import { clampLimit, toPage, type Page, type PageRequest } from '@/contract/pagination'
import { unsupported, type EmployeeFilter, type GrantFilter, type HrConsoleClient, type NominationFilter } from '@/contract/client'
import type {
  Approval,
  AwardType,
  Band,
  Budget,
  Certificate,
  CertificateTemplate,
  Department,
  Employee,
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
import { decodeCertificate, decodeGrantable, decodeMeContext, decodeModules } from './decode'
import { num, str } from './http'

export interface RpcConfig {
  readonly url: string
  readonly anonKey: string
}

const NOT_EXPOSED = 'The hrms schema is not exposed to PostgREST; the storefront reaches it only through SECURITY DEFINER functions, and no function covers this yet.'
const NO_HR_APP = 'No HR portal route or Postgres function exists for this. 01-hr-portal.md: no HR app, no tables.'

export function createRpcAdapter(cfg: RpcConfig): HrConsoleClient {
  async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    let res: Response
    try {
      res = await fetch(`${cfg.url}/rest/v1/${path}`, {
        ...init,
        headers: {
          apikey: cfg.anonKey,
          Accept: 'application/json',
          'Content-Type': 'application/json',
          ...(init.headers as Record<string, string>),
        },
        // The session cookie, not a Bearer token.
        credentials: 'include',
      })
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') throw err
      throw new AppErrorException(
        transportError({ code: 'network', status: null }, 'We could not reach the server. Check your connection and try again.'),
      )
    }

    const text = await res.text()
    let body: unknown = null
    if (text) {
      try {
        body = JSON.parse(text)
      } catch {
        throw new AppErrorException(transportError({ code: 'non_json', status: res.status }, 'The server sent something we could not read.'))
      }
    }

    // ---- transport branch: PostgREST's own error envelope, a SQLSTATE, not a domain code
    if (!res.ok) {
      const pg = (body ?? {}) as { code?: string; message?: string; hint?: string }
      throw new AppErrorException(
        transportError({ code: pg.code ?? `http_${res.status}`, status: res.status, hint: pg.hint }),
      )
    }

    // ---- domain branch: HTTP 200 carrying {ok:false, error:'<code>', ...details}
    if (body && typeof body === 'object' && !Array.isArray(body) && (body as { ok?: unknown }).ok === false) {
      const { ok: _ok, error, message, ...details } = body as Record<string, unknown>
      const code = typeof error === 'string' ? error : 'internal'
      throw new AppErrorException(domainError(code, details, typeof message === 'string' ? message : undefined))
    }

    return body as T
  }

  const rpc = <T,>(fn: string, args?: Record<string, unknown>): Promise<T> =>
    args === undefined
      ? request<T>(`rpc/${fn}`, { method: 'GET' })
      : request<T>(`rpc/${fn}`, { method: 'POST', body: JSON.stringify(args) })

  return {
    kind: 'rpc',

    // ---- session ----
    async getMeContext(): Promise<MeContext> {
      // Returns roles[], permissions[], modules{}, client, employee, customer.
      // With auth.users empty this comes back all-false and all-empty for every caller.
      // That is the mocked-auth blocker, not a bug in this adapter.
      return decodeMeContext(await rpc('me_context'))
    },
    async requestOtp(email: string): Promise<void> {
      await request('/auth/v1/otp'.replace('/rest/v1/', ''), { method: 'POST', body: JSON.stringify({ email }) })
    },
    async verifyOtp(): Promise<MeContext> {
      return unsupported('verifyOtp', 'Supabase auth is not wired: auth.users is empty, so no OTP can be verified and no session cookie can be issued.')
    },
    async signOut(): Promise<void> {
      return unsupported('signOut', 'No session exists to end while auth.users is empty.')
    },

    // ---- org ----
    async listDepartments(): Promise<readonly Department[]> {
      return unsupported('listDepartments', NOT_EXPOSED)
    },
    async createDepartment(): Promise<Department> {
      return unsupported('createDepartment', NO_HR_APP)
    },
    async deleteDepartment(): Promise<void> {
      return unsupported('deleteDepartment', NO_HR_APP)
    },
    async listBands(): Promise<readonly Band[]> {
      return unsupported('listBands', NOT_EXPOSED)
    },
    async createBand(): Promise<Band> {
      return unsupported('createBand', NO_HR_APP)
    },
    async updateBand(): Promise<Band> {
      return unsupported('updateBand', NO_HR_APP)
    },

    // ---- people ----
    async listEmployees(_filter: EmployeeFilter, _page: PageRequest): Promise<Page<Employee>> {
      return unsupported('listEmployees', NOT_EXPOSED)
    },
    async getEmployee(): Promise<Employee> {
      return unsupported('getEmployee', NOT_EXPOSED)
    },
    async updateEmployeeOverrides(): Promise<Employee> {
      return unsupported('updateEmployeeOverrides', NO_HR_APP)
    },
    async importEmployees() {
      return unsupported('importEmployees', NO_HR_APP)
    },
    async getImportStatus() {
      return unsupported('getImportStatus', NO_HR_APP)
    },

    // ---- rewards ----
    async listAwardTypes(): Promise<Page<AwardType>> {
      return unsupported('listAwardTypes', `${NOT_EXPOSED} my_grantable() covers what the caller may give, but not the full catalogue an admin configures.`)
    },
    async createAwardType(): Promise<AwardType> {
      return unsupported('createAwardType', NO_HR_APP)
    },
    async listBudgets(): Promise<Page<Budget>> {
      return unsupported('listBudgets', `${NOT_EXPOSED} my_grantable() exposes budget_remaining per rule, which is what the give screen needs.`)
    },
    async createBudget(): Promise<Budget> {
      return unsupported('createBudget', NO_HR_APP)
    },

    async getGrantableAwards(): Promise<readonly Grantable[]> {
      // Roles ∩ active rules ∩ remaining budget, computed server-side so the UI never
      // offers an award that will be refused. Nothing here is recomputed in the browser.
      const rows = await rpc<unknown[]>('my_grantable')
      return (Array.isArray(rows) ? rows : []).map(decodeGrantable)
    },

    async listGrants(_filter: GrantFilter, page: PageRequest): Promise<Page<Grant>> {
      // The my_* view. Returns zero rows for every caller until auth lands.
      const limit = clampLimit(page.limit)
      const rows = await request<unknown[]>(`my_reward_grants?select=*&limit=${limit}&order=created_at.desc`, { method: 'GET' })
      const items = (Array.isArray(rows) ? rows : []).map(decodeGrantRow)
      return toPage(items, null, items.length === limit)
    },

    async grantAward(input: GrantRequest): Promise<Grant> {
      // give_reward_by_code takes 'SPOT' and needs no uuid lookup table the client
      // maintains by hand. budget_id is deliberately not sent — the server resolves
      // manager → department → client.
      const useCode = !!input.awardCode
      const fn = useCode ? 'give_reward_by_code' : 'give_reward'
      const args = useCode
        ? {
            p_award_code: input.awardCode,
            p_recipient_employee_id: input.recipientEmployeeId,
            p_citation: input.citation,
            p_idempotency_key: input.idempotencyKey,
          }
        : {
            p_award_type_id: input.awardTypeId,
            p_recipient_employee_id: input.recipientEmployeeId,
            p_citation: input.citation,
            p_idempotency_key: input.idempotencyKey,
          }
      const r = await rpc<Record<string, unknown>>(fn, args)
      return decodeGrantRow(r)
    },

    // ---- nominations ----
    async listNominations(_f: NominationFilter, _p: PageRequest): Promise<Page<Nomination>> {
      return unsupported('listNominations', NOT_EXPOSED)
    },
    async nominate(): Promise<Nomination> {
      return unsupported('nominate', NO_HR_APP)
    },
    async decideNomination(_id: string, _outcome: NominationOutcome): Promise<Nomination> {
      return unsupported('decideNomination', NO_HR_APP)
    },

    // ---- approvals ----
    async listApprovalInbox(): Promise<Page<Approval>> {
      return unsupported('listApprovalInbox', `${NOT_EXPOSED} give_reward() returns approval_required with an approval_request_id, but no function reads the inbox back.`)
    },
    async getApproval(): Promise<Approval> {
      return unsupported('getApproval', NOT_EXPOSED)
    },
    async approve(): Promise<Approval> {
      return unsupported('approve', NO_HR_APP)
    },
    async reject(): Promise<Approval> {
      return unsupported('reject', NO_HR_APP)
    },

    // ---- certificates ----
    async listCertificateTemplates(): Promise<Page<CertificateTemplate>> {
      return unsupported('listCertificateTemplates', NOT_EXPOSED)
    },
    async createCertificateTemplate(): Promise<CertificateTemplate> {
      return unsupported('createCertificateTemplate', NO_HR_APP)
    },
    async uploadTemplateAsset(): Promise<void> {
      return unsupported('uploadTemplateAsset', NO_HR_APP)
    },
    async getCertificate(id: string): Promise<Certificate> {
      const rows = await request<unknown[]>(`my_certificates?select=*&id=eq.${encodeURIComponent(id)}`, { method: 'GET' })
      const row = Array.isArray(rows) ? rows[0] : null
      if (!row) throw new AppErrorException(domainError('not_found', { id }))
      return decodeCertificate(row)
    },
    async revokeCertificate(): Promise<Certificate> {
      return unsupported('revokeCertificate', NO_HR_APP)
    },

    // ---- client and modules ----
    async getModules(): Promise<Modules> {
      const ctx = await rpc<Record<string, unknown>>('me_context')
      return decodeModules(ctx?.modules)
    },
    async updateModules(): Promise<Modules> {
      return unsupported('updateModules', 'Module toggles are per-client configuration; no function writes them.')
    },

    // ---- reports ----
    async getWalletSummary(): Promise<unknown> {
      return unsupported('getWalletSummary', NOT_EXPOSED)
    },
    async getRewardSummary(): Promise<unknown> {
      return unsupported('getRewardSummary', NOT_EXPOSED)
    },
    async startExport(_kind: ExportKind): Promise<ExportJob> {
      return unsupported('startExport', NO_HR_APP)
    },
    async getExportStatus(): Promise<ExportJob> {
      return unsupported('getExportStatus', NO_HR_APP)
    },
  }
}

/**
 * give_reward() returns one of:
 *   {ok:true, grant_id, status:'issued', amount, points, ledger_id}
 *   {ok:true, grant_id, status:'pending_approval'}
 * `amount` is rupees. The failure branch was already thrown in request().
 *
 * PostgREST has no Idempotency-Replayed header — replay is the function's own concern,
 * keyed on p_idempotency_key. When it starts reporting a replay in the body, read it here.
 */
function decodeGrantRow(v: unknown): Grant {
  const r = (v ?? {}) as Record<string, unknown>
  return {
    id: String(r.grant_id ?? r.id ?? ''),
    status: String(r.status ?? 'issued'),
    amount: moneyField('hrms.reward_grant.amount', r.amount as number | null),
    points: num(r.points),
    ledgerId: str(r.ledger_id),
    certificateId: str(r.certificate_id),
    approvalRequestId: str(r.approval_request_id),
    replayed: r.replayed === true,
  }
}
