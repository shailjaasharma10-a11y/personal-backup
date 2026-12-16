/**
 * The domain client interface — the whole app's only way to reach a backend.
 *
 * Written in domain terms (grantAward, listApprovalInbox, getGrantableAwards), never HTTP
 * terms. Two adapters satisfy it: expressAdapter against the documented REST routes, and
 * rpcAdapter against the live Postgres functions. One config switch chooses.
 *
 * Every screen talks to this. Nothing imports an adapter directly. If a screen reaches past
 * this interface, that is a bug — the prototype had a LIVE flag and 235 call sites that read
 * its in-memory store instead, which is exactly why flipping the flag did nothing.
 *
 * Methods reject with AppErrorException. They never return an error shape.
 */
import { AppErrorException, gapError } from './errors'
import type { Page, PageRequest } from './pagination'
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
} from './types'

export interface EmployeeFilter {
  readonly q?: string
  readonly departmentId?: string
  readonly bandId?: string
  readonly status?: string
}

export interface GrantFilter {
  readonly periodKey?: string
  readonly awardTypeId?: string
  readonly recipientEmployeeId?: EmployeeId
}

export interface NominationFilter {
  readonly awardTypeId?: string
  readonly periodKey?: string
  readonly outcome?: string
}

/** Local overrides only — HRMS wins on the next sync. Every edit screen must say so. */
export type EmployeeOverrides = Partial<Pick<Employee, 'name' | 'email' | 'bu' | 'team'>> & {
  readonly bandId?: string
  readonly departmentId?: string
}

export interface HrConsoleClient {
  /** Which adapter is answering. Shown in the dev panel; never branched on by a screen. */
  readonly kind: 'express' | 'rpc'

  // ---- session ----
  /** Reads permissions[] and modules. Call before rendering navigation. */
  getMeContext(): Promise<MeContext>
  requestOtp(email: string): Promise<void>
  verifyOtp(email: string, code: string): Promise<MeContext>
  signOut(): Promise<void>

  // ---- org ----
  /** Flat rows with nullable parentId. Build the tree with treeify(); do not assume order. */
  listDepartments(): Promise<readonly Department[]>
  createDepartment(input: { name: string; code: string; parentId?: string | null }): Promise<Department>
  deleteDepartment(id: string): Promise<void>
  listBands(): Promise<readonly Band[]>
  createBand(input: { code: string; label: string; rank: number }): Promise<Band>
  updateBand(id: string, input: Partial<{ code: string; label: string; rank: number }>): Promise<Band>

  // ---- people ----
  listEmployees(filter: EmployeeFilter, page: PageRequest): Promise<Page<Employee>>
  getEmployee(id: EmployeeId): Promise<Employee>
  updateEmployeeOverrides(id: EmployeeId, input: EmployeeOverrides): Promise<Employee>
  importEmployees(payload: unknown): Promise<{ batchId: string }>
  getImportStatus(batchId: string): Promise<{
    total: number
    created: number
    updated: number
    errors: readonly { row: number; message: string }[]
  }>

  // ---- rewards ----
  listAwardTypes(page: PageRequest): Promise<Page<AwardType>>
  createAwardType(input: Partial<AwardType>): Promise<AwardType>
  listBudgets(filter: { scope?: string; periodKey?: string }, page: PageRequest): Promise<Page<Budget>>
  createBudget(input: Partial<Budget>): Promise<Budget>

  /** What the caller may give right now. Server-computed. Never recomputed client-side. */
  getGrantableAwards(): Promise<readonly Grantable[]>
  listGrants(filter: GrantFilter, page: PageRequest): Promise<Page<Grant>>
  /** Idempotency-Key required; a replay returns the original result with replayed: true. */
  grantAward(input: GrantRequest): Promise<Grant>

  // ---- nominations ----
  listNominations(filter: NominationFilter, page: PageRequest): Promise<Page<Nomination>>
  nominate(input: { awardTypeId: string; nomineeEmployeeId: EmployeeId; justification: string }): Promise<Nomination>
  /** Deciding `won` issues the grant, which issues the certificate. One call. */
  decideNomination(id: string, outcome: NominationOutcome, note?: string): Promise<Nomination>

  // ---- approvals ----
  /** Only what awaits THIS user. The badge count comes from here. */
  listApprovalInbox(page: PageRequest): Promise<Page<Approval>>
  getApproval(id: string): Promise<Approval>
  approve(id: string, note?: string): Promise<Approval>
  reject(id: string, reason: string): Promise<Approval>

  // ---- certificates ----
  listCertificateTemplates(page: PageRequest): Promise<Page<CertificateTemplate>>
  createCertificateTemplate(input: {
    name: string
    bodyHtml: string
    orientation: string
    pageSize: string
  }): Promise<CertificateTemplate>
  uploadTemplateAsset(templateId: string, kind: 'logo' | 'signature' | 'seal', file: File): Promise<void>
  getCertificate(id: string): Promise<Certificate>
  revokeCertificate(id: string, reason: string): Promise<Certificate>

  // ---- client and modules ----
  getModules(): Promise<Modules>
  /** ops-only permission */
  updateModules(input: Partial<Modules>): Promise<Modules>

  // ---- reports ----
  getWalletSummary(periodKey: string): Promise<unknown>
  getRewardSummary(periodKey: string): Promise<unknown>
  /** 202 + poll id. `kind` is an enum, not free text. */
  startExport(kind: ExportKind, periodKey: string): Promise<ExportJob>
  getExportStatus(id: string): Promise<ExportJob>
}

/**
 * Routes the interface names but no transport implements yet. An adapter throws
 * `unsupported()` rather than pretending, and the screen shows the gap honestly.
 */
export function unsupported(method: string, why: string): never {
  throw new AppErrorException(gapError(method, why))
}
