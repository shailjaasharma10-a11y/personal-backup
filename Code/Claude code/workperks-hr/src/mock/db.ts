/* ---------------------------------------------------------------------------
   Seeded in-memory dataset for Acme Corp (CLI-ACME).
   Shapes match the API reference exactly. Money is integer paise.
   --------------------------------------------------------------------------- */

import type {
  ApprovalRequest, AwardType, Band, Certificate, Client, Department, Employee,
  Enrolment, ExportJob, FlexiPlan, Grant, MeContext, Nomination, Pocket,
  Programme, RewardBudget, Rule, Template, Allocation,
} from '../types'

export const L = (rupees: number) => Math.round(rupees * 100) // rupees -> paise

export const context: MeContext = {
  user: { id: 'USR-HR-014', name: 'Anita Rao', email: 'anita@acme.com' },
  client: { id: 'CLI-ACME', name: 'Acme Corp' },
  permissions: ['hr.config.read', 'hr.config.write', 'reward.approve', 'reward.grant', 'reward.nominate'],
  modules: { flexi: true, rewards: true, voucherify: false },
}

export const client: Client = {
  id: 'CLI-ACME',
  name: 'Acme Corporation Pvt Ltd',
  logo_url: null,
  gstin: '27AAACA1234F1Z5',
  billing_email: 'ap@acme.com',
  city: 'Pune',
  created_at: '2026-04-01T06:30:00Z',
  updated_at: '2026-08-12T11:05:41Z',
}

export const departments: Department[] = [
  { id: 'DEP-ENG', name: 'Engineering', code: 'ENG', parent_id: null, employee_count: 18 },
  { id: 'DEP-PLT', name: 'Platform', code: 'PLT', parent_id: 'DEP-ENG', employee_count: 9 },
  { id: 'DEP-DS', name: 'Data Science', code: 'DS', parent_id: 'DEP-ENG', employee_count: 5 },
  { id: 'DEP-SAL', name: 'Sales', code: 'SAL', parent_id: null, employee_count: 14 },
  { id: 'DEP-MKT', name: 'Marketing', code: 'MKT', parent_id: null, employee_count: 7 },
  { id: 'DEP-HR', name: 'People Ops', code: 'HR', parent_id: null, employee_count: 6 },
  { id: 'DEP-FIN', name: 'Finance', code: 'FIN', parent_id: null, employee_count: 4 },
]

export const bands: Band[] = [
  { id: 'BND-A1', code: 'A1', label: 'Analyst', rank: 10 },
  { id: 'BND-A2', code: 'A2', label: 'Senior Analyst', rank: 20 },
  { id: 'BND-M2', code: 'M2', label: 'Manager II', rank: 30 },
  { id: 'BND-M3', code: 'M3', label: 'Manager III', rank: 40 },
  { id: 'BND-D1', code: 'D1', label: 'Director', rank: 50 },
]

const FIRST = ['Rahul', 'Priya', 'Meera', 'Arjun', 'Divya', 'Vikram', 'Sneha', 'Karan', 'Anjali', 'Rohit',
  'Nisha', 'Aditya', 'Kavya', 'Sanjay', 'Pooja', 'Manish', 'Ritu', 'Farhan', 'Ishita', 'Nikhil',
  'Tara', 'Varun', 'Shreya', 'Gaurav', 'Neha', 'Akash', 'Lakshmi', 'Siddharth', 'Ananya', 'Deepak']
const LAST = ['Menon', 'Nair', 'Shah', 'Rao', 'Iyer', 'Kulkarni', 'Sharma', 'Gupta', 'Reddy', 'Patel',
  'Joshi', 'Desai', 'Bhat', 'Chopra', 'Malhotra', 'Sinha', 'Pillai', 'Kapoor', 'Verma', 'Mehta']

const BU_BY_DEPT: Record<string, string> = {
  'DEP-ENG': 'Technology', 'DEP-PLT': 'Technology', 'DEP-DS': 'Technology',
  'DEP-SAL': 'Commercial', 'DEP-MKT': 'Commercial', 'DEP-HR': 'Corporate', 'DEP-FIN': 'Corporate',
}

/** Deterministic PRNG so the roster is stable across reloads. */
function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff
    return s / 0x7fffffff
  }
}

function buildRoster(): Employee[] {
  const r = rng(42)
  const out: Employee[] = []
  const deptIds = departments.map((d) => d.id)

  // Leadership first so manager references resolve upward.
  const leaders = [
    { id: 'EMP-1002', name: 'Vikram Shah', dept: 'DEP-ENG', band: 'BND-D1', grade: 'D1' },
    { id: 'EMP-1003', name: 'Lakshmi Pillai', dept: 'DEP-SAL', band: 'BND-D1', grade: 'D1' },
    { id: 'EMP-1004', name: 'Sanjay Verma', dept: 'DEP-HR', band: 'BND-D1', grade: 'D1' },
  ]
  for (const l of leaders) {
    out.push(mkEmployee(l.id, l.name, l.dept, l.band, l.grade, null))
  }

  const managers = [
    { id: 'EMP-4410', name: 'Meera Iyer', dept: 'DEP-PLT', band: 'BND-M3', grade: 'M3', mgr: 'EMP-1002' },
    { id: 'EMP-4411', name: 'Rahul Menon', dept: 'DEP-ENG', band: 'BND-M3', grade: 'M3', mgr: 'EMP-1002' },
    { id: 'EMP-4412', name: 'Karan Kapoor', dept: 'DEP-SAL', band: 'BND-M2', grade: 'M2', mgr: 'EMP-1003' },
    { id: 'EMP-4413', name: 'Nisha Joshi', dept: 'DEP-MKT', band: 'BND-M2', grade: 'M2', mgr: 'EMP-1003' },
    { id: 'EMP-4414', name: 'Aditya Bhat', dept: 'DEP-DS', band: 'BND-M2', grade: 'M2', mgr: 'EMP-1002' },
  ]
  for (const m of managers) {
    out.push(mkEmployee(m.id, m.name, m.dept, m.band, m.grade, m.mgr))
  }

  // Individual contributors.
  for (let i = 0; i < 55; i++) {
    const first = FIRST[Math.floor(r() * FIRST.length)]
    const last = LAST[Math.floor(r() * LAST.length)]
    const dept = deptIds[Math.floor(r() * deptIds.length)]
    const roll = r()
    const bandId = roll < 0.55 ? 'BND-A1' : roll < 0.85 ? 'BND-A2' : 'BND-M2'
    const mgrPool = managers.filter((m) => m.dept === dept)
    const mgr = mgrPool.length ? mgrPool[0].id : managers[Math.floor(r() * managers.length)].id

    // ~6% arrive with a grade string the ladder does not recognise — the
    // "band: null" case the spec calls out. These fall outside allocations.
    const unmatched = r() < 0.06
    const grade = unmatched ? `Band ${Math.floor(r() * 5) + 1}B` : bands.find((b) => b.id === bandId)!.code

    const statusRoll = r()
    const status = statusRoll > 0.94 ? 'exited' : statusRoll > 0.89 ? 'on_leave' : 'active'

    out.push(
      mkEmployee(`EMP-${8000 + i * 7}`, `${first} ${last}`, dept, unmatched ? null : bandId, grade, mgr, status),
    )
  }
  return out
}

function mkEmployee(
  id: string, name: string, deptId: string, bandId: string | null, grade: string,
  managerId: string | null, status: Employee['status'] = 'active',
): Employee {
  const band = bandId ? bands.find((b) => b.id === bandId)! : null
  const slug = name.toLowerCase().replace(/[^a-z]/g, '.')
  return {
    id,
    client_id: 'CLI-ACME',
    hrms_employee_id: `ACME-${id.replace('EMP-', '')}`,
    name,
    email: `${slug}@acme.com`,
    grade,
    band: band ? { id: band.id, code: band.code, rank: band.rank } : null,
    bu: BU_BY_DEPT[deptId] ?? null,
    team: departments.find((d) => d.id === deptId)?.name ?? null,
    department_id: deptId,
    manager_employee_id: managerId,
    status,
    vf_customer_id: null,
    created_at: '2026-05-02T04:11:52Z',
    updated_at: '2026-08-01T09:40:17Z',
  }
}

export const employees: Employee[] = buildRoster()

export const importBatches: Record<string, import('../types').ImportBatch> = {
  'IMB-2033': {
    batch_id: 'IMB-2033',
    status: 'completed',
    total: 412,
    processed: 412,
    created: 17,
    updated: 393,
    errors: [
      { row: 88, hrms_employee_id: 'ACME-60112', problem: "unknown department_code 'ENGG'" },
      { row: 301, hrms_employee_id: null, problem: 'hrms_employee_id missing' },
      { row: 355, hrms_employee_id: 'ACME-51230', problem: 'duplicate email' },
    ],
    finished_at: '2026-08-21T07:58:31Z',
  },
}

/* ---- flexi ---- */
export const plans: FlexiPlan[] = [
  {
    id: 'PLN-FY27', name: 'FY27 Flexi Benefits', period: 'annual',
    effective_from: '2026-04-01', effective_to: '2027-03-31',
    carry_over: false, status: 'published', pocket_count: 4, enrolled_count: 318,
    published_at: '2026-03-20T06:15:00Z',
  },
  {
    id: 'PLN-FY28', name: 'FY28 Flexi Benefits (draft)', period: 'annual',
    effective_from: '2027-04-01', effective_to: '2028-03-31',
    carry_over: true, status: 'draft', pocket_count: 3, enrolled_count: 0,
  },
  {
    id: 'PLN-FY26', name: 'FY26 Flexi Benefits', period: 'annual',
    effective_from: '2025-04-01', effective_to: '2026-03-31',
    carry_over: false, status: 'closed', pocket_count: 3, enrolled_count: 274,
  },
]

export const pockets: Pocket[] = [
  { id: 'PKT-GYM', plan_id: 'PLN-FY27', benefit_id: 'SUB-GYM', label: 'Gym & fitness', spend_rule: 'strict', allocation_count: 5 },
  { id: 'PKT-BOO', plan_id: 'PLN-FY27', benefit_id: 'SUB-BOO', label: 'Books & learning', spend_rule: 'preferred', allocation_count: 5 },
  { id: 'PKT-MOB', plan_id: 'PLN-FY27', benefit_id: 'SUB-MOB', label: 'Mobile & internet', spend_rule: 'strict', allocation_count: 5 },
  { id: 'PKT-CAF', plan_id: 'PLN-FY27', benefit_id: 'SUB-CAF', label: 'Cafeteria', spend_rule: 'preferred', allocation_count: 5 },
  { id: 'PKT-STU', plan_id: 'PLN-FY28', benefit_id: 'SUB-STU', label: 'Study & tuition', spend_rule: 'strict', allocation_count: 3 },
  { id: 'PKT-COW', plan_id: 'PLN-FY28', benefit_id: 'SUB-COW', label: 'Co-working', spend_rule: 'preferred', allocation_count: 3 },
  { id: 'PKT-PER', plan_id: 'PLN-FY28', benefit_id: 'SUB-PER', label: 'Personal care', spend_rule: 'strict', allocation_count: 0 },
]

const gridFor = (planId: string): Allocation[] => {
  const ps = pockets.filter((p) => p.plan_id === planId)
  const out: Allocation[] = []
  bands.forEach((b, bi) => {
    ps.forEach((p, pi) => {
      // Higher bands get more; last pocket of the draft plan left at zero so the
      // publish-time 422 (band total zero) is reachable.
      const base = (bi + 1) * 3000 + pi * 1200
      const amount = planId === 'PLN-FY28' && pi === 2 ? 0 : L(base)
      out.push({ band_id: b.id, pocket_id: p.id, amount })
    })
  })
  return out
}

export const allocations: Record<string, Allocation[]> = {
  'PLN-FY27': gridFor('PLN-FY27'),
  'PLN-FY28': gridFor('PLN-FY28'),
  'PLN-FY26': [],
}

export const enrolments: Enrolment[] = employees.slice(0, 24).map((e, i) => ({
  id: `ENR-${5500 + i}`,
  plan_id: 'PLN-FY27',
  employee_id: e.id,
  elections: [
    { pocket_id: 'PKT-GYM', elected_amount: L(15000) },
    { pocket_id: 'PKT-BOO', elected_amount: L(9000) },
  ],
  band_ceiling: L(24000),
  locked_at: i % 3 === 0 ? null : '2026-04-05T11:20:00Z',
}))

/* ---- rewards ---- */
export const programmes: Programme[] = [
  {
    id: 'PRG-FY27', name: 'Acme Applause FY27', period: 'annual',
    effective_from: '2026-04-01', effective_to: '2027-03-31', points_rate: 100,
  },
  {
    id: 'PRG-FY26', name: 'Acme Applause FY26', period: 'annual',
    effective_from: '2025-04-01', effective_to: '2026-03-31', points_rate: 100,
  },
]

export const awardTypes: AwardType[] = [
  { id: 'AWD-SPOT', code: 'SPOT', label: 'Spot award', value_kind: 'money', value_amount: L(2500), points: null, certificate_template_id: 'TPL-SPOT', requires_nomination: false, icon: 'bolt' },
  { id: 'AWD-EOM', code: 'EOM', label: 'Employee of the month', value_kind: 'money', value_amount: L(10000), points: null, certificate_template_id: 'TPL-EOM', requires_nomination: true, icon: 'trophy' },
  { id: 'AWD-KUDOS', code: 'KUDOS', label: 'Kudos', value_kind: 'symbolic', value_amount: null, points: null, certificate_template_id: null, requires_nomination: false, icon: 'favorite' },
  { id: 'AWD-PTS', code: 'PTS', label: 'Applause points', value_kind: 'points', value_amount: null, points: 500, certificate_template_id: null, requires_nomination: false, icon: 'stars' },
  { id: 'AWD-LS', code: 'LONGSVC', label: 'Long service', value_kind: 'money', value_amount: L(25000), points: null, certificate_template_id: 'TPL-CLASSIC', requires_nomination: false, icon: 'workspace_premium' },
]

export const budgets: RewardBudget[] = [
  mkBudget('BDG-CLI-Q3', 'client', null, L(2500000), null, 'EMP-1004', L(412500), 63),
  mkBudget('BDG-ENG-Q3', 'department', 'DEP-ENG', L(600000), null, 'EMP-1002', L(102500), 41),
  mkBudget('BDG-SAL-Q3', 'department', 'DEP-SAL', L(450000), null, 'EMP-1003', L(387500), 22),
  mkBudget('BDG-MKT-Q3', 'department', 'DEP-MKT', L(200000), null, 'EMP-1003', L(45000), 9),
  mkBudget('BDG-MGR-4410-Q3', 'manager', 'EMP-4410', null, 12, 'EMP-4410', L(37500), 11),
  mkBudget('BDG-MGR-4412-Q3', 'manager', 'EMP-4412', null, 12, 'EMP-4412', L(15000), 6),
]

function mkBudget(
  id: string, scope: RewardBudget['scope'], scopeId: string | null,
  amount: number | null, awardCount: number | null, owner: string,
  spent: number, used: number,
): RewardBudget {
  return {
    id, scope, scope_id: scopeId, amount, award_count: awardCount,
    period: 'quarterly', period_key: '2026-Q3', owner_employee_id: owner,
    spent, awards_used: used,
    remaining: amount === null ? null : amount - spent,
    awards_remaining: awardCount === null ? null : awardCount - used,
  }
}

export const rules: Rule[] = [
  { id: 'RUL-31', grantor_role: 'manager', grantor_min_band_id: 'BND-M2', award_type_id: 'AWD-SPOT', recipient_scope: 'direct_reports', recipient_max_band_id: 'BND-M3', max_per_period: 4, requires_approval: true, approver_role: 'hr_admin' },
  { id: 'RUL-32', grantor_role: 'manager', grantor_min_band_id: null, award_type_id: 'AWD-KUDOS', recipient_scope: 'client', recipient_max_band_id: null, max_per_period: null, requires_approval: false, approver_role: null },
  { id: 'RUL-33', grantor_role: 'hr_admin', grantor_min_band_id: null, award_type_id: 'AWD-PTS', recipient_scope: 'client', recipient_max_band_id: null, max_per_period: 20, requires_approval: false, approver_role: null },
  { id: 'RUL-34', grantor_role: 'hr_admin', grantor_min_band_id: 'BND-M3', award_type_id: 'AWD-LS', recipient_scope: 'client', recipient_max_band_id: null, max_per_period: null, requires_approval: true, approver_role: 'hr_head' },
]

const CITATIONS = [
  'Shipped the migration a week early.',
  'Carried the Pune launch single-handed while covering two on-call rotations.',
  'Rebuilt the onboarding deck in two days before the Croma pitch.',
  'Caught the reconciliation bug before month-end close.',
  'Mentored three new joiners through their first quarter.',
  'Turned a churn-risk account into an upsell.',
  'Ran the incident calmly and wrote the cleanest postmortem we have had.',
]

export const grants: Grant[] = Array.from({ length: 38 }, (_, i) => {
  const rec = employees[(i * 5 + 9) % employees.length]
  const gr = employees[(i * 3) % 8]
  const at = awardTypes[i % awardTypes.length]
  const status: Grant['status'] = i < 3 ? 'pending_approval' : i === 7 ? 'rejected' : 'issued'
  const day = String(21 - (i % 20)).padStart(2, '0')
  return {
    id: `GRT-${1180 - i}`,
    award_type_id: at.id,
    recipient: { id: rec.id, name: rec.name },
    granted_by: { id: gr.id, name: gr.name },
    amount: at.value_amount,
    status,
    citation: CITATIONS[i % CITATIONS.length],
    certificate_id: at.certificate_template_id && status === 'issued' ? `CRT-${2201 - i}` : null,
    issued_at: `2026-08-${day}T07:42:00Z`,
  }
})

export const nominations: Nomination[] = Array.from({ length: 9 }, (_, i) => {
  const nom = employees[(i * 11 + 4) % employees.length]
  const by = employees[(i * 2) % 8]
  const outcome: Nomination['outcome'] =
    i < 4 ? 'open' : i < 6 ? 'shortlisted' : i === 6 ? 'won' : 'rejected'
  return {
    id: `NOM-${3307 - i}`,
    award_type_id: 'AWD-EOM',
    nominee: { id: nom.id, name: nom.name },
    nominated_by: { id: by.id, name: by.name },
    justification: CITATIONS[(i + 1) % CITATIONS.length],
    period_key: '2026-08',
    outcome,
    created_at: `2026-08-${String(18 - i).padStart(2, '0')}T10:05:00Z`,
  }
})

/* ---- approvals ---- */
export const approvals: ApprovalRequest[] = [
  {
    id: 'APR-771', subject_type: 'reward_grant', subject_id: 'GRT-1180',
    requested_by: 'EMP-4410', current_step: 2,
    steps: [
      { step: 1, approver_employee_id: 'EMP-2200', status: 'approved', acted_by: 'EMP-2200', acted_at: '2026-08-20T16:40:00Z', note: 'Well earned.' },
      { step: 2, approver_role: 'hr_admin', status: 'pending' },
    ],
    summary: 'Spot award ₹2,500 to Rahul Menon',
    created_at: '2026-08-20T14:12:00Z',
  },
  {
    id: 'APR-772', subject_type: 'reward_grant', subject_id: 'GRT-1179',
    requested_by: 'EMP-4412', current_step: 1,
    steps: [{ step: 1, approver_role: 'hr_admin', status: 'pending' }],
    summary: 'Long service ₹25,000 to Priya Nair',
    created_at: '2026-08-19T09:05:00Z',
  },
  {
    id: 'APR-773', subject_type: 'order', subject_id: 'ORD-5510',
    requested_by: 'EMP-4413', current_step: 1,
    steps: [{ step: 1, approver_role: 'hr_admin', status: 'pending' }],
    summary: 'Storefront order ₹18,400 — Croma voucher, Marketing offsite',
    created_at: '2026-08-18T11:40:00Z',
  },
  {
    id: 'APR-774', subject_type: 'policy_purchase', subject_id: 'POL-118',
    requested_by: 'EMP-4414', current_step: 1,
    steps: [{ step: 1, approver_role: 'hr_admin', status: 'pending' }],
    summary: 'Policy purchase ₹42,000 — Data Science conference passes',
    created_at: '2026-08-17T15:22:00Z',
  },
]

/* ---- certificates ---- */
const SPOT_HTML = `<div class="cert">
  <img src="{{client_logo}}" class="logo"/>
  <h1>{{award_label}}</h1>
  <p class="to">Awarded to <strong>{{recipient_name}}</strong></p>
  <p class="cite">{{citation}}</p>
  <footer>{{grantor_name}} · {{issued_on}} · {{serial}}</footer>
</div>`

export const templates: Template[] = [
  { id: 'TPL-SPOT', client_id: 'CLI-ACME', name: 'Acme spot award', body_html: SPOT_HTML, orientation: 'landscape', page_size: 'A4', version: 3, active: true },
  { id: 'TPL-EOM', client_id: 'CLI-ACME', name: 'Acme employee of the month', body_html: SPOT_HTML, orientation: 'portrait', page_size: 'A4', version: 2, active: true },
  { id: 'TPL-RETIRED', client_id: 'CLI-ACME', name: 'Acme spot award (FY26)', body_html: SPOT_HTML, orientation: 'landscape', page_size: 'A4', version: 5, active: false },
  { id: 'TPL-CLASSIC', client_id: null, name: 'Classic laurel (stock)', body_html: SPOT_HTML, orientation: 'landscape', page_size: 'A4', version: 1, active: true },
  { id: 'TPL-MODERN', client_id: null, name: 'Modern minimal (stock)', body_html: SPOT_HTML, orientation: 'landscape', page_size: 'A4', version: 1, active: true },
  { id: 'TPL-RIBBON', client_id: null, name: 'Ribbon seal (stock)', body_html: SPOT_HTML, orientation: 'portrait', page_size: 'A4', version: 2, active: true },
]

export const certificates: Certificate[] = grants
  .filter((g) => g.certificate_id)
  .slice(0, 14)
  .map((g, i) => ({
    id: g.certificate_id!,
    grant_id: g.id,
    template_id: awardTypes.find((a) => a.id === g.award_type_id)?.certificate_template_id ?? 'TPL-SPOT',
    template_version: 3,
    serial: `WPC-2026-08-${String(4417 - i).padStart(6, '0')}`,
    rendered_values: {
      recipient_name: g.recipient.name,
      award_label: awardTypes.find((a) => a.id === g.award_type_id)?.label ?? '',
      citation: g.citation,
      grantor_name: g.granted_by.name,
      issued_on: g.issued_at.slice(0, 10),
    },
    file_url: `https://cdn.workperks.in/certs/${g.certificate_id}.pdf?sig=demo`,
    issued_at: g.issued_at,
    revoked_at: i === 5 ? '2026-08-21T10:11:00Z' : null,
  }))

export const exports: ExportJob[] = [
  { export_id: 'EXP-5590', kind: 'reward_grants', status: 'ready', file_url: 'https://cdn.workperks.in/exports/EXP-5590.csv?sig=demo', row_count: 41, requested_at: '2026-08-21T06:10:00Z' },
  { export_id: 'EXP-5589', kind: 'wallet_ledger', status: 'ready', file_url: 'https://cdn.workperks.in/exports/EXP-5589.csv?sig=demo', row_count: 1284, requested_at: '2026-08-20T18:02:00Z' },
  { export_id: 'EXP-5588', kind: 'approvals', status: 'failed', error: 'source timeout', requested_at: '2026-08-20T09:44:00Z' },
]
