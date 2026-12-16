import { useState, type ReactNode } from 'react'
import {
  ApiErrorState, Bar, Card, CardHead, Column, DataTable, Dialog, Field, GapBanner,
  Icon, Loading, Metric, PageHeader, Select, StatusChip, Switch, useAsync, useToast,
} from '../components/ui'
import { getWalletSummary } from '../mock/api'
import type { WalletSummary } from '../types'
import { inr, inrCompact, num, pct, shortDate } from '../lib/format'

/* ---------------------------------------------------------------------------
   Artifact module 04 — "Money lands in rupees and behaves the same for every
   award."

   The artifact describes a reward wallet: FIFO credit lots with an expiry per
   lot, a taxable flag per lot, credited by a reward grant and debited by a
   claim. The API reference has no such object. What it has instead is the
   flexi purse — plan -> pockets -> band x pocket allocation grid — which is an
   allocation model, not a balance model. Both are on this screen, labelled.
   --------------------------------------------------------------------------- */

interface CreditLot {
  id: string
  source: string
  /** paise */
  amount: number
  /** paise */
  remaining: number
  credited_at: string
  expires_at: string
  taxable: boolean
}

/** Invented. Nothing returns this shape — it is the shape the artifact implies. */
const ILLUSTRATIVE_LOTS: CreditLot[] = [
  { id: 'LOT-0001', source: 'GRT-1180 · Spot award', amount: 250000, remaining: 250000, credited_at: '2026-08-21', expires_at: '2027-08-21', taxable: true },
  { id: 'LOT-0002', source: 'GRT-1174 · Long service', amount: 2500000, remaining: 1180000, credited_at: '2026-06-02', expires_at: '2027-06-02', taxable: false },
  { id: 'LOT-0003', source: 'GRT-1169 · Spot award', amount: 250000, remaining: 0, credited_at: '2026-03-14', expires_at: '2027-03-14', taxable: true },
  { id: 'LOT-0004', source: 'GRT-1152 · Employee of the month', amount: 1000000, remaining: 420000, credited_at: '2025-09-30', expires_at: '2026-09-30', taxable: true },
]

const PROPOSED_CONTRACT = `POST /api/wallet/credit
{
  "employee_id": "EMP-4410",
  "amount": 250000,              // paise
  "source_type": "reward_grant",
  "source_id": "GRT-1180",
  "taxable": true,
  "expires_at": "2027-08-21",    // credited_at + policy.expiry_months
  "idempotency_key": "grt-1180-credit"
}

GET /api/wallet/:employee_id/lots?state=open
GET /api/wallet/:employee_id/ledger
POST /api/wallet/debit           // a claim consumes lots oldest-first
GET  /api/wallet/policy
PATCH /api/wallet/policy`

export function Wallet() {
  const toast = useToast()
  const summary = useAsync<WalletSummary>(() => getWalletSummary('FY2027'), [])

  // No endpoint reads or writes any of this, so it lives here and dies on reload.
  const [expiryMonths, setExpiryMonths] = useState('12')
  const [yearlyCap, setYearlyCap] = useState('60000')
  const [taxCounter, setTaxCounter] = useState(true)
  const [exitFreeze, setExitFreeze] = useState(true)
  const [graceDays, setGraceDays] = useState('30')
  const [contractOpen, setContractOpen] = useState(false)

  const totals = summary.data?.totals
  const utilisation = totals && totals.allocated > 0 ? (totals.spent / totals.allocated) * 100 : 0

  const openLots = ILLUSTRATIVE_LOTS.filter((l) => l.remaining > 0)
  const illustrativeBalance = openLots.reduce((s, l) => s + l.remaining, 0)
  const illustrativeTaxable = openLots.filter((l) => l.taxable).reduce((s, l) => s + l.remaining, 0)

  const bandCols: Column<WalletSummary['by_band'][number]>[] = [
    { key: 'band', header: 'Band', render: (r) => <StatusChip tone="primary">{r.code}</StatusChip> },
    { key: 'allocated', header: 'Allocated', align: 'right', render: (r) => <span className="num">{inr(r.allocated)}</span> },
    { key: 'spent', header: 'Spent', align: 'right', render: (r) => <span className="num">{inr(r.spent)}</span> },
    {
      key: 'burn',
      header: 'Utilisation',
      render: (r) => {
        const u = r.allocated ? (r.spent / r.allocated) * 100 : 0
        return (
          <div className="row" style={{ gap: 10 }}>
            <div style={{ width: 110 }}><Bar value={u} tone={u > 85 ? 'error' : u > 60 ? 'warning' : 'primary'} /></div>
            <span className="t-body-s dim num">{pct(u)}</span>
          </div>
        )
      },
    },
    {
      key: 'lapsed',
      header: 'Lapsed',
      align: 'right',
      render: (r) => <span className="num dim">{inr(r.lapsed)}</span>,
    },
    { key: 'expiry', header: 'Next expiry', align: 'right', render: () => <span className="dim">no field</span> },
  ]

  const lotCols: Column<CreditLot>[] = [
    {
      key: 'lot',
      header: 'Lot',
      render: (l) => (
        <div style={{ minWidth: 0 }}>
          <div className="t-body-m num">{l.id}</div>
          <div className="t-body-s dim">{l.source}</div>
        </div>
      ),
    },
    { key: 'amount', header: 'Credited', align: 'right', render: (l) => <span className="num">{inr(l.amount)}</span> },
    {
      key: 'remaining',
      header: 'Remaining',
      align: 'right',
      render: (l) => (
        <span className="num" style={{ color: l.remaining === 0 ? 'var(--md-sys-color-on-surface-variant)' : undefined }}>
          {inr(l.remaining)}
        </span>
      ),
    },
    { key: 'credited', header: 'Credited on', align: 'right', render: (l) => <span className="dim">{shortDate(l.credited_at)}</span> },
    {
      key: 'expires',
      header: 'Expires',
      align: 'right',
      render: (l) => {
        const days = Math.round((Date.parse(l.expires_at) - Date.parse('2026-08-21')) / 86400000)
        if (l.remaining === 0) return <StatusChip tone="neutral">consumed</StatusChip>
        return (
          <StatusChip tone={days < 60 ? 'error' : days < 180 ? 'warning' : 'neutral'} dot={days < 60}>
            {shortDate(l.expires_at)}
          </StatusChip>
        )
      },
    },
    {
      key: 'taxable',
      header: 'Taxable',
      render: (l) => (l.taxable
        ? <StatusChip tone="warning">perquisite</StatusChip>
        : <StatusChip tone="success">exempt</StatusChip>),
    },
  ]

  return (
    <>
      <PageHeader
        title="Wallet"
        subtitle="Money lands in rupees and behaves the same for every award. The artifact's wallet is a stack of dated credit lots consumed oldest-first; the API's money object is a flexi allocation grid. They are not the same thing and one of them does not exist."
        endpoints={[
          'GET /api/reports/wallet-summary',
          '!GET /api/wallet/policy — does not exist',
          '!PATCH /api/wallet/policy — does not exist',
          '!GET /api/wallet/:employee_id/lots — does not exist',
          '!POST /api/wallet/credit — does not exist',
          '!POST /api/wallet/debit — does not exist',
        ]}
        actions={
          <md-outlined-button onClick={() => setContractOpen(true)}>
            <md-icon slot="icon">data_object</md-icon>
            Contract this screen needs
          </md-outlined-button>
        }
      />

      <div className="stack">
        <GapBanner title="The backend has two money models, and neither one is this">
          <p style={{ marginBottom: 8 }}>
            <strong>(a) The flexi purse, which exists.</strong> A plan holds pockets, and a{' '}
            <code>band × pocket</code> grid sets an amount per cell. Money is <em>allocated</em> at
            publish and either carries over or lapses at period end depending on{' '}
            <code>plan.carry_over</code>. <code>GET /api/flexi/plans</code>,{' '}
            <code>GET /api/flexi/plans/:id/allocations</code> and{' '}
            <code>GET /api/flexi/enrolments</code> all serve this. It is an entitlement model — there
            is no balance object, no credit event and no per-lot lifetime.
          </p>
          <p style={{ marginBottom: 8 }}>
            <strong>(b) The reward wallet, which the artifact describes and the API does not have.</strong>{' '}
            FIFO credit lots, each with its own <code>expires_at</code> twelve months out and its own{' '}
            <code>taxable</code> flag, credited when a grant issues and debited when a claim settles.
            No endpoint creates a lot, reads a lot, expires a lot or reports on one. The word wallet
            appears in the API exactly once, in a report name.
          </p>
          <p>
            <strong>The report is not a bridge.</strong> <code>GET /api/reports/wallet-summary</code>{' '}
            returns <code>allocated</code> / <code>spent</code> / <code>lapsed</code> broken down by
            band and department — but it reports on the <em>flexi</em> purse, carries no expiry
            horizon and no tax split, and has no employee-level rows. It cannot answer "what expires
            in November" or "how much of this is a perquisite".
          </p>
        </GapBanner>

        <div className="grid c4">
          <Metric
            label="Allocated · flexi"
            value={inrCompact(totals?.allocated)}
            caption="FY2027 · from wallet-summary"
            icon="account_balance_wallet"
            tone="primary"
          />
          <Metric
            label="Spent · flexi"
            value={inrCompact(totals?.spent)}
            caption={`${pct(utilisation)} of allocation`}
            icon="shopping_cart_checkout"
            tone="tertiary"
            progress={{ value: utilisation, tone: utilisation > 85 ? 'error' : 'primary' }}
          />
          <Metric
            label="Expiring in 60 days"
            value="—"
            caption="Nothing in the API carries an expiry date"
            icon="hourglass_bottom"
            tone="error"
          />
          <Metric
            label="Taxable balance"
            value="—"
            caption="No taxable flag exists on any reward object"
            icon="receipt_long"
            tone="error"
          />
        </div>

        {/* ---- policy form: real controls, no persistence ---- */}
        <Card>
          <CardHead
            title="Wallet policy"
            subtitle="Four settings the artifact specifies. All four are local state on this page."
            icon="tune"
            action={
              <md-filled-button
                onClick={() => toast('Nothing was saved — there is no endpoint behind this form.', 'error')}
              >
                <md-icon slot="icon">save</md-icon>
                Save policy
              </md-filled-button>
            }
          />

          <div className="stack tight">
            <Setting
              title="Credit expiry"
              body="Each lot expires this many months after it is credited. Consumption is oldest-lot-first, so a long expiry only ever delays a lapse, it never prevents one."
              control={
                <Select
                  label="Expiry"
                  value={expiryMonths}
                  onChange={setExpiryMonths}
                  options={[
                    { value: '6', label: '6 months' },
                    { value: '12', label: '12 months' },
                    { value: '18', label: '18 months' },
                    { value: '24', label: '24 months' },
                  ]}
                />
              }
            />
            <md-divider />
            <Setting
              title="Yearly cap per employee"
              body="Total credit an employee can receive in a financial year across every award type. A grant that would cross the cap should fail closed, the way POST /api/rewards/grants already fails with budget_exhausted."
              control={
                <Field
                  label="Cap"
                  value={yearlyCap}
                  onChange={setYearlyCap}
                  type="number"
                  prefix="₹"
                  supporting={`${inr(Number(yearlyCap || 0) * 100)} per person per FY`}
                />
              }
            />
            <md-divider />
            <Setting
              title="Tax counter"
              body="Accumulate a per-employee running total of taxable credit for the payroll file. Requires a taxable flag on the credit lot, which no API object has — so this switch has nothing to count."
              control={
                <div className="row" style={{ gap: 10 }}>
                  <Switch checked={taxCounter} onChange={setTaxCounter} />
                  <span className="t-label-l">{taxCounter ? 'On' : 'Off'}</span>
                </div>
              }
            />
            <md-divider />
            <Setting
              title="Exit freeze"
              body="When an employee's status flips to exited on the next HRMS sync, freeze new credits immediately and give the remaining balance a grace window before it lapses."
              control={
                <div className="row" style={{ gap: 12 }}>
                  <Switch checked={exitFreeze} onChange={setExitFreeze} />
                  <div style={{ width: 150 }}>
                    <Select
                      label="Grace"
                      value={graceDays}
                      onChange={setGraceDays}
                      disabled={!exitFreeze}
                      options={[
                        { value: '0', label: 'None' },
                        { value: '15', label: '15 days' },
                        { value: '30', label: '30 days' },
                        { value: '60', label: '60 days' },
                        { value: '90', label: '90 days' },
                      ]}
                    />
                  </div>
                </div>
              }
            />
          </div>

          <div className="row" style={{ gap: 8, marginTop: 16 }}>
            <Icon name="info" size={18} />
            <span className="t-body-s dim">
              These controls are interactive so the shape of the policy is reviewable, but nothing
              persists. There is no <code>GET /api/wallet/policy</code> to read on mount and no{' '}
              <code>PATCH</code> to write on save — reload the page and every value returns to the
              default shown here.
            </span>
          </div>
        </Card>

        {/* ---- what the API really returns ---- */}
        <Card>
          <CardHead
            title="What the API actually returns today"
            subtitle="GET /api/reports/wallet-summary — flexi allocation data, not reward-wallet data"
            icon="query_stats"
            action={<span className="endpoint">GET /api/reports/wallet-summary</span>}
          />

          {summary.loading && <Loading label="Loading wallet summary" />}
          {summary.error && <ApiErrorState error={summary.error} />}
          {summary.data && (
            <>
              <div className="row wrap" style={{ gap: 8, marginBottom: 14 }}>
                <StatusChip tone="primary">period_key {summary.data.period_key}</StatusChip>
                <StatusChip tone="neutral">{num(summary.data.by_band.length)} band rows</StatusChip>
                <StatusChip tone="neutral">{num(summary.data.by_department.length)} department rows</StatusChip>
                <StatusChip tone="error" dot>0 employee rows</StatusChip>
                <StatusChip tone="error" dot>no expiry field</StatusChip>
                <StatusChip tone="error" dot>no tax field</StatusChip>
              </div>

              <DataTable columns={bandCols} rows={summary.data.by_band} rowKey={(r) => r.band_id} />

              <p className="t-body-s dim" style={{ marginTop: 14 }}>
                <strong>Read this carefully before trusting it.</strong> Allocated is the published{' '}
                <code>band × pocket</code> grid multiplied by headcount in that band — it is what
                employees are entitled to elect, not money that has been credited to anyone. Lapsed
                reads zero for every band because the FY2027 plan has not closed, and when it does it
                lapses on <code>plan.effective_to</code>, not on a per-credit anniversary. The
                "Next expiry" column has no source field at all.
              </p>
            </>
          )}
        </Card>

        {/* ---- the shape the artifact implies ---- */}
        <Card variant="filled">
          <CardHead
            title="Credit lots — mock of the shape the artifact implies"
            subtitle="Hand-written rows. No request produced them and none can."
            icon="layers"
            action={<span className="endpoint missing">GET /api/wallet/:employee_id/lots</span>}
          />

          <div className="grid c3" style={{ marginBottom: 16 }}>
            <Figure label="Open balance" value={inr(illustrativeBalance)} caption={`${num(openLots.length)} lots with remainder`} />
            <Figure label="Of which taxable" value={inr(illustrativeTaxable)} caption="Would drive the perquisite file" />
            <Figure label="Oldest open lot" value={shortDate('2025-09-30')} caption="Consumed first on the next claim" />
          </div>

          <DataTable columns={lotCols} rows={ILLUSTRATIVE_LOTS} rowKey={(l) => l.id} />

          <p className="t-body-s dim" style={{ marginTop: 14 }}>
            Every value above is invented. The table exists to make the missing contract concrete: a
            lot needs an amount, an independently draining remainder, a credit date, an expiry
            derived from the policy above, a link back to the grant that created it, and a taxable
            flag. Six fields, none of which any documented object carries. Until{' '}
            <code>POST /api/wallet/credit</code> exists, a reward grant issuing in{' '}
            <code>POST /api/rewards/grants</code> moves budget but never becomes spendable money.
          </p>
        </Card>
      </div>

      <Dialog
        open={contractOpen}
        onClose={() => setContractOpen(false)}
        title="The contract this screen would need"
        width={640}
        actions={<md-text-button onClick={() => setContractOpen(false)}>Close</md-text-button>}
      >
        <div className="stack">
          <p className="t-body-m dim">
            Six endpoints, none of which appear in the API reference. Written out so the gap is a
            specification rather than a complaint.
          </p>
          <pre
            className="num"
            style={{
              margin: 0, padding: 16, overflowX: 'auto',
              background: 'var(--md-sys-color-surface-container-high)',
              borderRadius: 'var(--md-sys-shape-corner-medium)',
              font: 'var(--md-sys-typescale-body-small)',
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            }}
          >
            {PROPOSED_CONTRACT}
          </pre>
          <p className="t-body-s dim">
            Amounts stay integer paise to match every other money field at this boundary.{' '}
            <code>idempotency_key</code> mirrors <code>POST /api/rewards/grants</code> so a retried
            grant cannot double-credit a wallet.
          </p>
        </div>
      </Dialog>
    </>
  )
}

/* --------------------------------------------------------------------------- */

function Setting({ title, body, control }: { title: string; body: string; control: ReactNode }) {
  return (
    <div className="row wrap" style={{ gap: 16, padding: '14px 0', alignItems: 'flex-start' }}>
      <div style={{ flex: '1 1 320px', minWidth: 0 }}>
        <p className="t-title-s">{title}</p>
        <p className="t-body-s dim" style={{ marginTop: 3, maxWidth: '62ch' }}>{body}</p>
      </div>
      <div style={{ flex: 'none', width: 260, display: 'flex', justifyContent: 'flex-end' }}>{control}</div>
    </div>
  )
}

function Figure({ label, value, caption }: { label: string; value: string; caption: string }) {
  return (
    <div>
      <div className="t-label-m dim">{label}</div>
      <div className="t-title-l num" style={{ marginTop: 2 }}>{value}</div>
      <div className="t-body-s dim">{caption}</div>
    </div>
  )
}
