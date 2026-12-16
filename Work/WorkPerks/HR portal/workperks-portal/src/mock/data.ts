/**
 * Mock data. Every figure here is taken from the spec's own worked examples so
 * the scaffold can be read against the document without translation.
 */

export const inr = (n: number) =>
  '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 });

/** Compact Indian style: 4.1L, 50L, 1.2Cr — how HR actually reads these. */
export const inrShort = (n: number) => {
  if (n >= 1_00_00_000) return `₹${(n / 1_00_00_000).toFixed(1)}Cr`;
  if (n >= 1_00_000) return `₹${(n / 1_00_000).toFixed(1)}L`;
  if (n >= 1_000) return `₹${(n / 1_000).toFixed(0)}k`;
  return inr(n);
};

// ---------------------------------------------------------------------------
// Home — the action block
// ---------------------------------------------------------------------------

export type ActionRow = {
  id: string;
  label: string;
  count: number;
  detail: string;
  to: string;
  kind: 'normal' | 'warning';
};

export const ACTION_ROWS: ActionRow[] = [
  {
    id: 'approvals',
    label: 'Approvals waiting',
    count: 7,
    detail: 'Oldest 4 days',
    to: '/approvals',
    kind: 'normal',
  },
  {
    id: 'topups',
    label: 'Budget top-up requests',
    count: 2,
    detail: 'Sales — West, Engineering',
    to: '/budgets',
    kind: 'normal',
  },
  {
    id: 'unmatched',
    label: "Payroll rows that didn't match",
    count: 3,
    detail: 'From the July file',
    to: '/payroll',
    kind: 'warning',
  },
  {
    id: 'expiring',
    label: 'Balances expiring in 30 days',
    count: 34,
    detail: `${inrShort(410_000)} across 34 people`,
    to: '/people',
    kind: 'normal',
  },
];

export const COVERAGE = {
  recognisedThisCycle: 2424,
  eligible: 4180,
  target: 50,
  neverRecognised: 312,
};

export const coveragePct = Math.round(
  (COVERAGE.recognisedThisCycle / COVERAGE.eligible) * 100,
);

export const BUDGET_SUMMARY = {
  allocated: 50_00_000,
  reserved: 3_20_000,
  spent: 27_80_000,
  yearElapsedPct: 48,
};

export const burnPct = Math.round(
  ((BUDGET_SUMMARY.spent + BUDGET_SUMMARY.reserved) /
    BUDGET_SUMMARY.allocated) *
    100,
);

export const TAX = {
  exemptionLimit: 15_000,
  nearLimit: 18,
  nearLimitWithin: 2_000,
  taxableThisMonth: 6_40_000,
  taxableThisFy: 41_20_000,
  daysToCutoff: 6,
};

// ---------------------------------------------------------------------------
// Approvals
// ---------------------------------------------------------------------------

export type Approval = {
  id: string;
  recipient: string;
  employeeId: string;
  awardType: string;
  amount: number;
  giver: string;
  budget: string;
  waitingDays: number;
  /** Tax headroom left for the recipient this financial year. */
  taxHeadroom: number;
  note: string;
  /** Set when the award cannot be approved at all — the spec's edge cases. */
  blocked?: string;
};

export const APPROVALS: Approval[] = [
  {
    id: 'AW-4821',
    recipient: 'Ananya Rao',
    employeeId: 'E-10482',
    awardType: 'Spot Award',
    amount: 25_000,
    giver: 'Vikram Sethi',
    budget: 'Sales — West',
    waitingDays: 4,
    taxHeadroom: 2_600,
    note: 'Held the Kotak migration together over a bad weekend.',
    blocked:
      'Would take Ananya ₹22,400 past the ₹15,000 exemption line. The line blocks — it cannot be overridden.',
  },
  {
    id: 'AW-4830',
    recipient: 'Imran Qureshi',
    employeeId: 'E-11204',
    awardType: 'Living Our Values',
    amount: 12_000,
    giver: 'Priya Nambiar',
    budget: 'Engineering',
    waitingDays: 3,
    taxHeadroom: 15_000,
    note: 'Rewrote the on-call runbook nobody asked him to rewrite.',
  },
  {
    id: 'AW-4833',
    recipient: 'Sneha Kulkarni',
    employeeId: 'E-10933',
    awardType: 'Spot Award',
    amount: 18_000,
    giver: 'Rahul Menon',
    budget: 'Sales — West',
    waitingDays: 2,
    taxHeadroom: 9_400,
    note: 'Recovered the Pune account after the pricing error.',
  },
  {
    id: 'AW-4840',
    recipient: 'Deepak Iyer',
    employeeId: 'E-10077',
    awardType: '5 Years With Us',
    amount: 30_000,
    giver: 'Automatic — milestone',
    budget: 'Service awards FY27',
    waitingDays: 2,
    taxHeadroom: 15_000,
    note: 'Work anniversary, read from the people feed.',
  },
  {
    id: 'AW-4844',
    recipient: 'Fatima Sheikh',
    employeeId: 'E-11890',
    awardType: 'Spot Award',
    amount: 15_000,
    giver: 'Vikram Sethi',
    budget: 'Sales — West',
    waitingDays: 1,
    taxHeadroom: 15_000,
    note: 'Ran the entire Hyderabad onboarding alone.',
  },
  {
    id: 'AW-4851',
    recipient: 'Joseph Mathew',
    employeeId: 'E-10345',
    awardType: 'Living Our Values',
    amount: 20_000,
    giver: 'Priya Nambiar',
    budget: 'Engineering',
    waitingDays: 1,
    taxHeadroom: 15_000,
    note: 'Mentored three graduates through their first release.',
    blocked:
      'Joseph left on 12 August. Approving would credit a frozen balance. Reject with a reason.',
  },
  {
    id: 'AW-4855',
    recipient: 'Kavya Reddy',
    employeeId: 'E-11556',
    awardType: 'Spot Award',
    amount: 8_000,
    giver: 'Rahul Menon',
    budget: 'Sales — West',
    waitingDays: 1,
    taxHeadroom: 15_000,
    note: 'Caught the duplicate invoicing before the client did.',
  },
];

// ---------------------------------------------------------------------------
// Budgets
// ---------------------------------------------------------------------------

export type Budget = {
  id: string;
  name: string;
  owner: string;
  ownerLeft?: boolean;
  costCentre: string;
  allocated: number;
  reserved: number;
  spent: number;
  children?: Budget[];
};

export const BUDGETS: Budget[] = [
  {
    id: 'b-root',
    name: 'Northwind India — FY 2026–27',
    owner: 'Meera Krishnan',
    costCentre: 'CC-1000',
    allocated: 50_00_000,
    reserved: 3_20_000,
    spent: 27_80_000,
    children: [
      {
        id: 'b-sales',
        name: 'Sales — West',
        owner: 'Vikram Sethi',
        costCentre: 'CC-2140',
        allocated: 18_00_000,
        reserved: 1_40_000,
        spent: 14_20_000,
      },
      {
        id: 'b-eng',
        name: 'Engineering',
        owner: 'Priya Nambiar',
        costCentre: 'CC-2210',
        allocated: 20_00_000,
        reserved: 1_80_000,
        spent: 9_60_000,
      },
      {
        id: 'b-service',
        name: 'Service awards FY27',
        owner: 'Meera Krishnan',
        costCentre: 'CC-2900',
        allocated: 8_00_000,
        reserved: 0,
        spent: 4_00_000,
      },
      {
        id: 'b-festival',
        name: 'Festival gifting FY27',
        owner: 'Arun Pillai',
        ownerLeft: true,
        costCentre: 'CC-2950',
        allocated: 4_00_000,
        reserved: 0,
        spent: 0,
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------

export type Person = {
  id: string;
  name: string;
  grade: string;
  unit: string;
  balance: number;
  nextExpiry: string;
  taxUsedFy: number;
  awardsFy: number;
  status: 'Active' | 'On notice' | 'Left';
};

export const PEOPLE: Person[] = [
  {
    id: 'E-10482',
    name: 'Ananya Rao',
    grade: 'M2',
    unit: 'Sales — West',
    balance: 12_400,
    nextExpiry: '14 Sep 2026',
    taxUsedFy: 12_400,
    awardsFy: 3,
    status: 'Active',
  },
  {
    id: 'E-11204',
    name: 'Imran Qureshi',
    grade: 'M1',
    unit: 'Engineering',
    balance: 0,
    nextExpiry: '—',
    taxUsedFy: 0,
    awardsFy: 0,
    status: 'Active',
  },
  {
    id: 'E-10933',
    name: 'Sneha Kulkarni',
    grade: 'M3',
    unit: 'Sales — West',
    balance: 5_600,
    nextExpiry: '02 Sep 2026',
    taxUsedFy: 5_600,
    awardsFy: 1,
    status: 'On notice',
  },
  {
    id: 'E-10077',
    name: 'Deepak Iyer',
    grade: 'M4',
    unit: 'Engineering',
    balance: 30_000,
    nextExpiry: '20 Aug 2027',
    taxUsedFy: 0,
    awardsFy: 1,
    status: 'Active',
  },
  {
    id: 'E-10345',
    name: 'Joseph Mathew',
    grade: 'M2',
    unit: 'Engineering',
    balance: 0,
    nextExpiry: '—',
    taxUsedFy: 9_000,
    awardsFy: 2,
    status: 'Left',
  },
];

// ---------------------------------------------------------------------------
// Payroll
// ---------------------------------------------------------------------------

export type PayrollRow = {
  id: string;
  person: string;
  employeeId: string;
  taxableValue: number;
  matched: boolean;
  reason?: string;
};

export const PAYROLL_ROWS: PayrollRow[] = [
  { id: 'p1', person: 'Ananya Rao', employeeId: 'E-10482', taxableValue: 12_400, matched: true },
  { id: 'p2', person: 'Sneha Kulkarni', employeeId: 'E-10933', taxableValue: 5_600, matched: true },
  {
    id: 'p3',
    person: 'Joseph Mathew',
    employeeId: 'E-10345',
    taxableValue: 9_000,
    matched: false,
    reason: 'Left mid-month — no longer on the payroll register',
  },
  {
    id: 'p4',
    person: 'Rohit Bansal',
    employeeId: 'E-12001',
    taxableValue: 4_000,
    matched: false,
    reason: 'Employee ID not present in the July payroll file',
  },
  {
    id: 'p5',
    person: 'Neha Gupta',
    employeeId: 'E-11445',
    taxableValue: 7_500,
    matched: false,
    reason: 'Transferred entity on 03 Aug — ID changed',
  },
];

// ---------------------------------------------------------------------------
// Setup — the go-live checklist, in the order the spec's flow 01 gives
// ---------------------------------------------------------------------------

export type SetupStep = {
  id: string;
  label: string;
  description: string;
  state: 'complete' | 'current' | 'incomplete';
};

export const SETUP_STEPS: SetupStep[] = [
  {
    id: 'budgets',
    label: 'Budgets & cost centres',
    description:
      'Team by team, with an owner and a cost centre on each. Budgets come first — award types and rules are then the same for everyone.',
    state: 'complete',
  },
  {
    id: 'award-types',
    label: 'Award types & values',
    description:
      'The ones without money first, since they work straight away. Whether an award carries money is chosen here and is permanent.',
    state: 'complete',
  },
  {
    id: 'eligibility',
    label: 'Eligibility & who can give',
    description:
      'Who can receive each type, and who can give it. Give forms are generated from this.',
    state: 'current',
  },
  {
    id: 'thresholds',
    label: 'Approval thresholds & caps',
    description:
      'The instant band, the approval chain above it, and the caps that sit outside the chain.',
    state: 'incomplete',
  },
  {
    id: 'wallet',
    label: 'Wallet rules',
    description: 'Expiry, reminders, the yearly cap, and the tax counter.',
    state: 'incomplete',
  },
  {
    id: 'catalogue',
    label: 'Catalogue rules',
    description: 'Which categories this client blocks. Blocking never takes money back.',
    state: 'incomplete',
  },
  {
    id: 'certificates',
    label: 'Certificates & branding',
    description: 'Logo, colours, the client’s own value names, and one template per award type.',
    state: 'incomplete',
  },
  {
    id: 'wall',
    label: 'Wall & broadcast',
    description: 'Who sees what, the office screen, Teams or Slack, and the Friday digest.',
    state: 'incomplete',
  },
  {
    id: 'integrations',
    label: 'Integrations & SSO',
    description: 'The people feed, the payroll cut-off date, and single sign-on.',
    state: 'incomplete',
  },
  {
    id: 'roles',
    label: 'Roles & access',
    description: 'HR administrator, approver, HR lead, finance viewer.',
    state: 'incomplete',
  },
];

// ---------------------------------------------------------------------------
// Recognition
// ---------------------------------------------------------------------------

export type AwardRow = {
  id: string;
  recipient: string;
  awardType: string;
  amount: number | null;
  giver: string;
  when: string;
  state: 'Credited' | 'Awaiting approval' | 'Rejected';
};

export const RECENT_AWARDS: AwardRow[] = [
  { id: 'AW-4812', recipient: 'Nikhil Shetty', awardType: 'Spot Award', amount: 8_000, giver: 'Rahul Menon', when: '2 hours ago', state: 'Credited' },
  { id: 'AW-4809', recipient: 'Divya Raman', awardType: 'Living Our Values', amount: null, giver: 'Priya Nambiar', when: '5 hours ago', state: 'Credited' },
  { id: 'AW-4803', recipient: 'Sameer Kaul', awardType: '5 Years With Us', amount: 30_000, giver: 'Automatic — milestone', when: 'Yesterday', state: 'Credited' },
  { id: 'AW-4799', recipient: 'Lakshmi Nair', awardType: 'Spot Award', amount: 45_000, giver: 'Vikram Sethi', when: 'Yesterday', state: 'Awaiting approval' },
  { id: 'AW-4795', recipient: 'Tarun Ghosh', awardType: 'Spot Award', amount: 6_000, giver: 'Rahul Menon', when: '2 days ago', state: 'Credited' },
];

/** Milestones the people feed produced this week, waiting on one confirmation. */
export const MILESTONES_THIS_WEEK = 14;