/**
 * Domain types. Written in the language of the product, not of a transport.
 *
 * Money is always `Money | null` — null means the cap is not set, i.e. uncapped, which is
 * not the same as unknown and not the same as zero.
 */
import type { Money } from './money'

// ---- identity and session ---------------------------------------------------

/**
 * Two employee ids, and they must never share a field.
 *   id                EMP-8821    internal, and what give_reward takes
 *   hrmsEmployeeId    ACME-44192  the client's HRMS key, unique per client, the sync join key
 */
export type EmployeeId = string & { readonly __brand: 'EmployeeId' }
export type HrmsEmployeeId = string & { readonly __brand: 'HrmsEmployeeId' }
export type DepartmentId = string
export type BandId = string
export type AwardTypeId = string
export type BudgetId = string

export const asEmployeeId = (s: string): EmployeeId => s as EmployeeId
export const asHrmsEmployeeId = (s: string): HrmsEmployeeId => s as HrmsEmployeeId

/** The module toggles. Any mix is valid; a disabled module removes its feature entirely. */
export interface Modules {
  readonly flexi: boolean
  readonly rewards: boolean
  readonly voucherify: boolean
  readonly approvals: boolean
  readonly hrms_sync: boolean
  readonly certificates: boolean
  readonly gyftr: boolean
}

export type ModuleName = keyof Modules

export interface MeContext {
  readonly user: { readonly id: string; readonly name: string; readonly email: string } | null
  readonly employee: { readonly id: EmployeeId; readonly name: string } | null
  readonly client: { readonly id: string; readonly name: string } | null
  /** Expanded server-side. Gate every affordance on this. */
  readonly permissions: readonly string[]
  /** Coarse grouping only. Never gate on a role name. */
  readonly roles: readonly string[]
  readonly modules: Modules
}

// ---- org --------------------------------------------------------------------

/** Departments are a tree. `parentId` is nullable; the prototype's flat list is wrong. */
export interface Department {
  readonly id: DepartmentId
  readonly name: string
  readonly code: string
  readonly parentId: DepartmentId | null
  readonly employeeCount: number | null
}

export interface DepartmentNode extends Department {
  readonly children: readonly DepartmentNode[]
  readonly depth: number
}

/** `rank` is load-bearing: "may reward at or below their own band" is a rank comparison. */
export interface Band {
  readonly id: BandId
  readonly code: string
  readonly label: string
  readonly rank: number
}

export interface Employee {
  readonly id: EmployeeId
  readonly hrmsEmployeeId: HrmsEmployeeId
  readonly name: string
  readonly email: string
  /** The raw HRMS string. `band` is the resolved ladder position. */
  readonly grade: string | null
  readonly band: Band | null
  readonly bu: string | null
  readonly team: string | null
  readonly departmentId: DepartmentId | null
  readonly managerEmployeeId: EmployeeId | null
  readonly status: 'active' | 'exited' | string
}

// ---- rewards ----------------------------------------------------------------

/** A symbolic award never touches a budget or a wallet. A thank-you must not need funding. */
export type ValueKind = 'money' | 'points' | 'symbolic'

export interface AwardType {
  readonly id: AwardTypeId
  readonly code: string
  readonly label: string
  readonly description: string | null
  readonly valueKind: ValueKind
  readonly valueAmount: Money | null
  readonly points: number | null
  readonly icon: string | null
  readonly certificateTemplateId: string | null
  readonly requiresNomination: boolean
  readonly active: boolean
}

export type BudgetScope = 'client' | 'department' | 'manager'

/**
 * Capped by `amount` and/or `awardCount`, either nullable, at least one set. A manager
 * budget is often "12 spot awards a quarter", not a rupee figure.
 */
export interface Budget {
  readonly id: BudgetId
  readonly scope: BudgetScope
  readonly scopeId: string | null
  readonly amount: Money | null
  readonly awardCount: number | null
  readonly period: string
  readonly periodKey: string
  readonly ownerEmployeeId: EmployeeId | null
  readonly active: boolean
  readonly remaining: Money | null
  readonly awardsRemaining: number | null
}

/**
 * One row of `my_grantable()` — what the caller may give right now: roles ∩ active rules ∩
 * remaining budget, computed server-side so the UI never offers an award that will be
 * refused. Nothing here is recomputed in the browser.
 *
 * `budgetRemaining` / `awardsRemaining` of null means UNCAPPED, not unknown.
 */
export interface Grantable {
  readonly ruleId: string
  readonly awardTypeId: AwardTypeId
  readonly awardCode: string
  readonly awardLabel: string
  readonly valueKind: ValueKind
  readonly valueAmount: Money | null
  readonly points: number | null
  readonly icon: string | null
  readonly recipientScope: 'direct_reports' | 'department' | 'client' | string
  readonly recipientMaxBandId: BandId | null
  readonly requiresNomination: boolean
  readonly requiresApproval: boolean
  readonly budgetSource: string | null
  readonly budgetId: BudgetId | null
  readonly maxPerPeriod: number | null
  readonly budgetRemaining: Money | null
  readonly awardsRemaining: number | null
}

export interface GrantRequest {
  readonly awardTypeId?: AwardTypeId
  /** Preferred: give_reward_by_code takes 'SPOT' and needs no uuid lookup table. */
  readonly awardCode?: string
  readonly recipientEmployeeId: EmployeeId
  readonly citation: string
  /**
   * Optional, and normally omitted — the server resolves manager → department → client.
   * The prototype picks the pot in the browser. It should not.
   */
  readonly budgetId?: BudgetId
  /** Required on every money-moving POST. */
  readonly idempotencyKey: string
}

export interface Grant {
  readonly id: string
  readonly status: 'issued' | 'pending_approval' | string
  readonly amount: Money | null
  readonly points: number | null
  readonly ledgerId: string | null
  readonly certificateId: string | null
  readonly approvalRequestId: string | null
  /**
   * True when the server replayed a previous request with this Idempotency-Key and returned
   * the original result. The prototype sends the key and ignores the header, so a retried
   * grant looks like a fresh one.
   */
  readonly replayed: boolean
}

// ---- approvals --------------------------------------------------------------

export interface ApprovalStep {
  readonly step: number
  readonly approverRole: string
  readonly approverEmployeeId: EmployeeId | null
  readonly status: 'pending' | 'approved' | 'rejected' | string
  readonly actedBy: EmployeeId | null
  readonly note: string | null
}

export interface Approval {
  readonly id: string
  readonly subjectType: string
  readonly subjectId: string
  readonly requestedBy: EmployeeId
  readonly currentStep: number
  readonly steps: readonly ApprovalStep[]
  readonly summary: string
  readonly ageDays: number | null
}

// ---- nominations ------------------------------------------------------------

export type NominationOutcome = 'won' | 'shortlisted' | 'rejected'

export interface Nomination {
  readonly id: string
  readonly awardTypeId: AwardTypeId
  readonly nomineeEmployeeId: EmployeeId
  readonly justification: string
  readonly periodKey: string
  readonly outcome: NominationOutcome | null
}

// ---- certificates -----------------------------------------------------------

/** Backend merge tokens. The prototype's name/award/reason/given_by/date/logo/number are gone. */
export const MERGE_TOKENS = [
  'recipient_name',
  'award_label',
  'citation',
  'grantor_name',
  'issued_on',
  'client_logo',
  'serial',
] as const
export type MergeToken = (typeof MERGE_TOKENS)[number]

export interface CertificateTemplate {
  readonly id: string
  /** null means global library — that is how stock and custom designs share one table. */
  readonly clientId: string | null
  readonly name: string
  readonly bodyHtml: string
  readonly orientation: 'portrait' | 'landscape' | string
  readonly pageSize: string
  readonly version: number
  readonly active: boolean
}

/** Frozen at issue: version + values + serial travel with the file, so a rebrand cannot
 *  retroactively alter a certificate already given. */
export interface Certificate {
  readonly id: string
  readonly serial: string
  readonly templateVersion: number
  readonly renderedValues: Readonly<Record<string, string>>
  readonly fileUrl: string | null
  readonly revokedAt: string | null
}

// ---- reports ----------------------------------------------------------------

/** `kind` is an enum. The prototype sends free-form text. */
export const EXPORT_KINDS = ['wallet_ledger', 'reward_grants', 'enrolments', 'approvals'] as const
export type ExportKind = (typeof EXPORT_KINDS)[number]

export interface ExportJob {
  readonly id: string
  readonly status: 'queued' | 'running' | 'ready' | 'failed' | string
  readonly url: string | null
}
