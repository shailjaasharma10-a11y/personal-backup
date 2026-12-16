/* ---------------------------------------------------------------------------
   Types transcribed from workperks-api-reference.html — HR portal section.
   Money is integer PAISE at this boundary (the Core-objects tables use rupees;
   conversion happens server-side, never here).
   --------------------------------------------------------------------------- */

export type ISODate = string // YYYY-MM-DD
export type ISODateTime = string // ISO-8601 UTC

/* ---- envelope ---- */
export interface Envelope<T> {
  data: T
  next_cursor?: string | null
  has_more?: boolean
}

export type ErrorCode =
  | 'not_authenticated'
  | 'permission_denied'
  | 'module_disabled'
  | 'validation_failed'
  | 'not_found'
  | 'already_exists'
  | 'stage_conflict'
  | 'budget_exhausted'
  | 'insufficient_balance'
  | 'department_not_empty'
  | 'rate_limited'

export interface ApiError {
  code: ErrorCode
  message: string
  details?: Record<string, unknown>
}

/* ---- GET /api/me/context ---- */
export type Permission =
  | 'hr.config.read'
  | 'hr.config.write'
  | 'reward.grant'
  | 'reward.approve'
  | 'reward.nominate'
  | 'client.modules.write'

export interface Modules {
  flexi: boolean
  rewards: boolean
  voucherify: boolean
}

export interface MeContext {
  user: { id: string; name: string; email: string }
  client: { id: string; name: string }
  permissions: Permission[]
  modules: Modules
}

/* ---- client & org ---- */
export interface Client {
  id: string
  name: string
  logo_url: string | null
  gstin: string | null
  billing_email: string | null
  city: 'Pune' | 'Bangalore' | 'Mumbai' | 'Hyderabad' | null
  created_at: ISODateTime
  updated_at: ISODateTime
}

export interface Department {
  id: string
  name: string
  code: string
  parent_id: string | null
  employee_count: number
}

export interface Band {
  id: string
  code: string
  label: string
  rank: number
}

/* ---- employees ---- */
export type EmployeeStatus = 'active' | 'on_leave' | 'exited'

export interface Employee {
  id: string
  client_id: string
  hrms_employee_id: string
  name: string
  email: string
  /** Raw HRMS grade string, verbatim. Never interpreted directly. */
  grade: string
  /** Resolved ladder position. Null when the grade matched no band. */
  band: { id: string; code: string; rank: number } | null
  bu: string | null
  team: string | null
  department_id: string | null
  manager_employee_id: string | null
  status: EmployeeStatus
  vf_customer_id: string | null
  created_at: ISODateTime
  updated_at: ISODateTime
}

export interface EmployeeDetail extends Employee {
  manager_chain: { id: string; name: string; band: { id: string; code: string; rank: number } | null }[]
}

export interface ImportBatch {
  batch_id: string
  status: 'queued' | 'processing' | 'completed' | 'failed'
  total: number
  processed: number
  created: number
  updated: number
  errors: { row: number; hrms_employee_id: string | null; problem: string }[]
  finished_at: ISODateTime | null
}

/* ---- flexi ---- */
export type PlanStatus = 'draft' | 'published' | 'closed'

export interface FlexiPlan {
  id: string
  name: string
  period: 'annual' | 'monthly'
  effective_from: ISODate
  effective_to: ISODate
  carry_over: boolean
  status: PlanStatus
  pocket_count?: number
  enrolled_count?: number
  published_at?: ISODateTime
}

/** Taxonomy benefits tagged funded_by = 'flexi'. Pockets bind to these directly. */
export const FLEXI_BENEFITS = [
  { id: 'SUB-GYM', label: 'Gym & fitness' },
  { id: 'SUB-STU', label: 'Study & tuition' },
  { id: 'SUB-BOO', label: 'Books & learning' },
  { id: 'SUB-MOB', label: 'Mobile & internet' },
  { id: 'SUB-COW', label: 'Co-working' },
  { id: 'SUB-CAF', label: 'Cafeteria' },
  { id: 'SUB-PER', label: 'Personal care' },
] as const

export interface Pocket {
  id: string
  plan_id: string
  benefit_id: string
  label: string
  spend_rule: 'strict' | 'preferred'
  allocation_count?: number
}

export interface Allocation {
  band_id: string
  pocket_id: string
  /** paise */
  amount: number
}

export interface AllocationGrid {
  allocations: Allocation[]
  band_totals: { band_id: string; total: number }[]
  plan_total: number
}

export interface Enrolment {
  id: string
  plan_id: string
  employee_id: string
  elections: { pocket_id: string; elected_amount: number }[]
  band_ceiling: number
  locked_at: ISODateTime | null
}

/* ---- rewards ---- */
export interface Programme {
  id: string
  name: string
  period: string
  effective_from: ISODate
  effective_to: ISODate
  /** paise per point */
  points_rate: number | null
}

export type ValueKind = 'money' | 'points' | 'symbolic'

export interface AwardType {
  id: string
  code: string
  label: string
  value_kind: ValueKind
  /** paise; set iff value_kind = 'money' */
  value_amount: number | null
  points: number | null
  certificate_template_id: string | null
  requires_nomination: boolean
  icon: string
}

export type BudgetScope = 'client' | 'department' | 'manager'

export interface RewardBudget {
  id: string
  scope: BudgetScope
  scope_id: string | null
  /** paise; nullable */
  amount: number | null
  award_count: number | null
  period: string
  period_key: string
  owner_employee_id: string
  spent: number
  awards_used: number
  remaining: number | null
  awards_remaining: number | null
}

export interface Rule {
  id: string
  grantor_role: string
  grantor_min_band_id: string | null
  award_type_id: string
  recipient_scope: 'direct_reports' | 'department' | 'client'
  recipient_max_band_id: string | null
  max_per_period: number | null
  requires_approval: boolean
  approver_role: string | null
}

export type GrantStatus = 'issued' | 'pending_approval' | 'rejected'

export interface Grant {
  id: string
  award_type_id: string
  recipient: { id: string; name: string }
  granted_by: { id: string; name: string }
  amount: number | null
  status: GrantStatus
  citation: string
  certificate_id: string | null
  issued_at: ISODateTime
}

export type NominationOutcome = 'open' | 'shortlisted' | 'won' | 'rejected'

export interface Nomination {
  id: string
  award_type_id: string
  nominee: { id: string; name: string }
  nominated_by: { id: string; name: string }
  justification: string
  period_key: string
  outcome: NominationOutcome
  created_at: ISODateTime
}

/* ---- approvals ---- */
export type SubjectType = 'reward_grant' | 'order' | 'policy_purchase'

export interface ApprovalStep {
  step: number
  approver_role?: string
  approver_employee_id?: string
  status: 'pending' | 'approved' | 'rejected'
  acted_by?: string
  acted_at?: ISODateTime
  note?: string
}

export interface ApprovalRequest {
  id: string
  subject_type: SubjectType
  subject_id: string
  requested_by: string
  current_step: number | null
  steps?: ApprovalStep[]
  summary: string
  created_at: ISODateTime
}

/* ---- certificates ---- */
export interface Template {
  id: string
  /** null = global stock library, visible to all clients, editable by none */
  client_id: string | null
  name: string
  body_html: string
  orientation: 'portrait' | 'landscape'
  page_size: 'A4' | 'letter'
  version: number
  active: boolean
}

export const MERGE_TOKENS = [
  'recipient_name',
  'award_label',
  'citation',
  'grantor_name',
  'issued_on',
  'client_logo',
  'serial',
] as const

export interface Certificate {
  id: string
  grant_id: string
  template_id: string
  template_version: number
  serial: string
  rendered_values: Record<string, string>
  file_url: string
  issued_at: ISODateTime
  revoked_at: ISODateTime | null
}

/* ---- reporting ---- */
export interface WalletSummary {
  period_key: string
  totals: { allocated: number; spent: number; lapsed: number }
  by_band: { band_id: string; code: string; allocated: number; spent: number; lapsed: number }[]
  by_department: { department_id: string; name: string; allocated: number; spent: number; lapsed: number }[]
}

export interface RewardSummary {
  period_key: string
  by_award_type: { award_type_id: string; code: string; grants: number; total_amount: number; total_points: number }[]
  budgets: {
    budget_id: string
    scope: BudgetScope
    amount: number | null
    spent: number
    award_count: number | null
    awards_used: number
    utilisation_pct: number
  }[]
  pending_approvals: number
}

export type ExportKind = 'wallet_ledger' | 'reward_grants' | 'enrolments' | 'approvals'

export interface ExportJob {
  export_id: string
  kind?: ExportKind
  status: 'queued' | 'running' | 'ready' | 'failed'
  file_url?: string
  row_count?: number
  error?: string
  requested_at?: ISODateTime
}
