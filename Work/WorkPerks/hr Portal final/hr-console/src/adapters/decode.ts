/**
 * Wire → domain. Every Money in the app is constructed here or in the rpc adapter, and
 * nowhere else. Each construction names the api_contract() field it came from, so a field
 * that stops being money fails loudly instead of rendering a plausible wrong number.
 */
import { moneyField, moneyFromRupees } from '@/contract/money'
import { asEmployeeId, asHrmsEmployeeId } from '@/contract/types'
import type {
  Approval,
  ApprovalStep,
  AwardType,
  Band,
  Budget,
  Certificate,
  CertificateTemplate,
  Department,
  Employee,
  EmployeeId,
  Grantable,
  MeContext,
  Modules,
  Nomination,
  ValueKind,
} from '@/contract/types'
import { bool, num, str } from './http'

type Row = Record<string, unknown>

const VALUE_KINDS: readonly ValueKind[] = ['money', 'points', 'symbolic']
const valueKind = (v: unknown): ValueKind => (VALUE_KINDS.includes(v as ValueKind) ? (v as ValueKind) : 'symbolic')

export function decodeModules(v: unknown): Modules {
  const m = (v ?? {}) as Row
  return {
    flexi: bool(m.flexi),
    rewards: bool(m.rewards),
    voucherify: bool(m.voucherify),
    approvals: bool(m.approvals),
    hrms_sync: bool(m.hrms_sync),
    certificates: bool(m.certificates),
    gyftr: bool(m.gyftr),
  }
}

export function decodeMeContext(v: unknown): MeContext {
  const r = (v ?? {}) as Row
  const user = (r.user ?? null) as Row | null
  const employee = (r.employee ?? null) as Row | null
  const client = (r.client ?? null) as Row | null
  return {
    user: user ? { id: String(user.id ?? ''), name: String(user.name ?? ''), email: String(user.email ?? '') } : null,
    employee: employee ? { id: asEmployeeId(String(employee.id ?? '')), name: String(employee.name ?? '') } : null,
    client: client ? { id: String(client.id ?? ''), name: String(client.name ?? '') } : null,
    permissions: Array.isArray(r.permissions) ? (r.permissions as string[]) : [],
    roles: Array.isArray(r.roles) ? (r.roles as string[]) : [],
    modules: decodeModules(r.modules),
  }
}

export function decodeBand(v: unknown): Band {
  const r = (v ?? {}) as Row
  return {
    id: String(r.id ?? ''),
    code: String(r.code ?? ''),
    label: String(r.label ?? r.code ?? ''),
    rank: num(r.rank) ?? 0,
  }
}

export function decodeDepartment(v: unknown): Department {
  const r = (v ?? {}) as Row
  return {
    id: String(r.id ?? ''),
    name: String(r.name ?? ''),
    code: String(r.code ?? ''),
    // Nullable — departments are a tree. A flat list is the prototype's mistake.
    parentId: str(r.parent_id),
    employeeCount: num(r.employee_count),
  }
}

export function decodeEmployee(v: unknown): Employee {
  const r = (v ?? {}) as Row
  return {
    // Two ids, and they never share a field.
    id: asEmployeeId(String(r.id ?? '')),
    hrmsEmployeeId: asHrmsEmployeeId(String(r.hrms_employee_id ?? '')),
    name: String(r.name ?? ''),
    email: String(r.email ?? ''),
    grade: str(r.grade),
    band: r.band ? decodeBand(r.band) : null,
    bu: str(r.bu),
    team: str(r.team),
    departmentId: str(r.department_id),
    managerEmployeeId: str(r.manager_employee_id) as EmployeeId | null,
    status: String(r.status ?? 'active'),
  }
}

export function decodeAwardType(v: unknown): AwardType {
  const r = (v ?? {}) as Row
  return {
    id: String(r.id ?? ''),
    code: String(r.code ?? ''),
    label: String(r.label ?? ''),
    description: str(r.description),
    valueKind: valueKind(r.value_kind),
    valueAmount: moneyField('hrms.award_type.value_amount', r.value_amount as number | null),
    points: num(r.points),
    icon: str(r.icon),
    certificateTemplateId: str(r.certificate_template_id),
    requiresNomination: bool(r.requires_nomination),
    active: bool(r.active, true),
  }
}

export function decodeBudget(v: unknown): Budget {
  const r = (v ?? {}) as Row
  return {
    id: String(r.id ?? ''),
    scope: (str(r.scope) ?? 'client') as Budget['scope'],
    scopeId: str(r.scope_id),
    // null is UNCAPPED, not zero and not unknown.
    amount: moneyField('hrms.reward_budget.amount', r.amount as number | null),
    awardCount: num(r.award_count),
    period: String(r.period ?? ''),
    periodKey: String(r.period_key ?? ''),
    ownerEmployeeId: str(r.owner_employee_id) as EmployeeId | null,
    active: bool(r.active, true),
    remaining: moneyFromRupees(r.remaining as number | null),
    awardsRemaining: num(r.awards_remaining),
  }
}

export function decodeGrantable(v: unknown): Grantable {
  const r = (v ?? {}) as Row
  return {
    ruleId: String(r.rule_id ?? ''),
    awardTypeId: String(r.award_type_id ?? ''),
    awardCode: String(r.award_code ?? ''),
    awardLabel: String(r.award_label ?? ''),
    valueKind: valueKind(r.value_kind),
    valueAmount: moneyField('hrms.award_type.value_amount', r.value_amount as number | null),
    points: num(r.points),
    icon: str(r.icon),
    recipientScope: String(r.recipient_scope ?? 'client'),
    recipientMaxBandId: str(r.recipient_max_band_id),
    requiresNomination: bool(r.requires_nomination),
    requiresApproval: bool(r.requires_approval),
    budgetSource: str(r.budget_source),
    budgetId: str(r.budget_id),
    maxPerPeriod: num(r.max_per_period),
    // null on either of these means uncapped. The UI must not print "0 left".
    budgetRemaining: moneyField('hrms.reward_budget.amount', r.budget_remaining as number | null),
    awardsRemaining: num(r.awards_remaining),
  }
}

function decodeApprovalStep(v: unknown): ApprovalStep {
  const r = (v ?? {}) as Row
  return {
    step: num(r.step) ?? 0,
    approverRole: String(r.approver_role ?? ''),
    approverEmployeeId: str(r.approver_employee_id) as EmployeeId | null,
    status: String(r.status ?? 'pending'),
    actedBy: str(r.acted_by) as EmployeeId | null,
    note: str(r.note),
  }
}

export function decodeApproval(v: unknown): Approval {
  const r = (v ?? {}) as Row
  return {
    id: String(r.id ?? ''),
    subjectType: String(r.subject_type ?? ''),
    subjectId: String(r.subject_id ?? ''),
    requestedBy: asEmployeeId(String(r.requested_by ?? '')),
    currentStep: num(r.current_step) ?? 1,
    steps: Array.isArray(r.steps) ? r.steps.map(decodeApprovalStep) : [],
    summary: String(r.summary ?? ''),
    ageDays: num(r.age_days),
  }
}

export function decodeNomination(v: unknown): Nomination {
  const r = (v ?? {}) as Row
  return {
    id: String(r.id ?? ''),
    awardTypeId: String(r.award_type_id ?? ''),
    nomineeEmployeeId: asEmployeeId(String(r.nominee_employee_id ?? '')),
    justification: String(r.justification ?? ''),
    periodKey: String(r.period_key ?? ''),
    outcome: (str(r.outcome) as Nomination['outcome']) ?? null,
  }
}

export function decodeTemplate(v: unknown): CertificateTemplate {
  const r = (v ?? {}) as Row
  return {
    id: String(r.id ?? ''),
    // null means the global library — stock and custom designs share one table.
    clientId: str(r.client_id),
    name: String(r.name ?? ''),
    bodyHtml: String(r.body_html ?? ''),
    orientation: String(r.orientation ?? 'portrait'),
    pageSize: String(r.page_size ?? 'A4'),
    version: num(r.version) ?? 1,
    active: bool(r.active, true),
  }
}

export function decodeCertificate(v: unknown): Certificate {
  const r = (v ?? {}) as Row
  return {
    id: String(r.id ?? ''),
    serial: String(r.serial ?? ''),
    // Frozen at issue. A rebrand cannot reach back into a certificate already given.
    templateVersion: num(r.template_version) ?? 1,
    renderedValues: (r.rendered_values ?? {}) as Record<string, string>,
    fileUrl: str(r.file_url),
    revokedAt: str(r.revoked_at),
  }
}

/** Flat rows with nullable parent_id → the tree the screens render. */
export function treeify(rows: readonly Department[]) {
  const byId = new Map(rows.map((d) => [d.id, { ...d, children: [] as unknown[], depth: 0 }]))
  const roots: unknown[] = []
  for (const node of byId.values()) {
    const parent = node.parentId ? byId.get(node.parentId) : undefined
    if (parent) parent.children.push(node)
    else roots.push(node)
  }
  const stamp = (nodes: unknown[], depth: number) => {
    for (const n of nodes as { depth: number; children: unknown[] }[]) {
      n.depth = depth
      stamp(n.children, depth + 1)
    }
  }
  stamp(roots, 0)
  return roots as import('@/contract/types').DepartmentNode[]
}
