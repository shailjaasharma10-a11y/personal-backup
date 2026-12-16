import { Link } from 'react-router-dom'
import {
  ApiErrorState, Bar, Card, CardHead, Column, DataTable, GapBanner, Icon,
  Loading, Metric, PageHeader, StatusChip, useAsync,
} from '../components/ui'
import {
  deriveCoverage, getApprovalInbox, getRewardSummary, listBudgets, listGrants, getAwardTypesSync,
} from '../mock/api'
import type { ApprovalRequest, Grant } from '../types'
import { dateTime, initials, inr, inrCompact, num, pct, relative } from '../lib/format'
import { useSession } from '../session'

const SUBJECT_ICON: Record<string, string> = {
  reward_grant: 'redeem',
  order: 'shopping_bag',
  policy_purchase: 'policy',
}

export function Dashboard() {
  const { user, modules } = useSession()

  const inbox = useAsync(() => getApprovalInbox(), [])
  const summary = useAsync(() => (modules.rewards ? getRewardSummary('2026-Q3') : Promise.resolve(null)), [])
  const budgets = useAsync(() => (modules.rewards ? listBudgets() : Promise.resolve([])), [])
  const grants = useAsync(() => (modules.rewards ? listGrants({ status: 'issued', limit: 8 }) : Promise.resolve([])), [])

  const coverage = deriveCoverage()
  const awardTypes = getAwardTypesSync()

  if (inbox.loading || summary.loading || budgets.loading) return <Loading label="Loading dashboard" />
  if (inbox.error) return <ApiErrorState error={inbox.error} />

  const pots = budgets.data ?? []
  const capped = pots.filter((b) => b.amount !== null)
  const totalBudget = capped.reduce((s, b) => s + (b.amount ?? 0), 0)
  const totalSpent = capped.reduce((s, b) => s + b.spent, 0)
  const burnPct = totalBudget ? (totalSpent / totalBudget) * 100 : 0

  const approvalCols: Column<ApprovalRequest>[] = [
    {
      key: 'summary',
      header: 'Awaiting you',
      render: (r) => (
        <div className="row" style={{ gap: 12 }}>
          <div className="metric-icon" style={{ width: 32, height: 32 }}>
            <Icon name={SUBJECT_ICON[r.subject_type] ?? 'help'} size={18} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="t-body-m" style={{ whiteSpace: 'normal' }}>{r.summary}</div>
            <div className="t-body-s dim">{r.id} · step {r.current_step}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'age',
      header: 'Waiting',
      align: 'right',
      render: (r) => {
        const days = Math.round((Date.parse('2026-08-21T12:00:00Z') - Date.parse(r.created_at)) / 86400000)
        return <StatusChip tone={days >= 3 ? 'warning' : 'neutral'}>{relative(r.created_at)}</StatusChip>
      },
    },
  ]

  const grantCols: Column<Grant>[] = [
    {
      key: 'who',
      header: 'Recipient',
      render: (g) => (
        <div className="row" style={{ gap: 10 }}>
          <div className="avatar sm">{initials(g.recipient.name)}</div>
          <span>{g.recipient.name}</span>
        </div>
      ),
    },
    {
      key: 'award',
      header: 'Award',
      render: (g) => awardTypes.find((a) => a.id === g.award_type_id)?.label ?? g.award_type_id,
    },
    { key: 'by', header: 'Given by', render: (g) => <span className="dim">{g.granted_by.name}</span> },
    { key: 'amount', header: 'Value', align: 'right', render: (g) => inr(g.amount) },
    { key: 'when', header: 'Issued', align: 'right', render: (g) => <span className="dim">{dateTime(g.issued_at)}</span> },
  ]

  return (
    <>
      <PageHeader
        title={`Good morning, ${user.name.split(' ')[0]}`}
        subtitle="What needs a decision, and how the programme is doing."
        endpoints={[
          'GET /api/approvals/inbox',
          'GET /api/reports/reward-summary',
          'GET /api/rewards/budgets',
          'GET /api/rewards/grants',
        ]}
      />

      <div className="stack">
        <div className="grid c4">
          <Metric
            label="Pending approvals"
            value={num(inbox.data?.length ?? 0)}
            caption={inbox.data?.length ? 'Oldest first — act on the stalest' : 'Inbox clear'}
            icon="approval"
            tone={inbox.data?.length ? 'warning' : 'success'}
          />
          <Metric
            label="Coverage"
            value={pct(coverage.pct)}
            caption={`${num(coverage.recognised)} of ${num(coverage.eligible)} eligible recognised`}
            icon="groups"
            tone="tertiary"
            progress={{ value: coverage.pct, tone: coverage.pct < 40 ? 'warning' : 'success' }}
          />
          <Metric
            label="Budget burn"
            value={pct(burnPct)}
            caption={`${inrCompact(totalSpent)} of ${inrCompact(totalBudget)} · 2026-Q3`}
            icon="savings"
            tone="primary"
            progress={{ value: burnPct, tone: burnPct > 85 ? 'error' : 'primary' }}
          />
          <Metric
            label="Tax exposure"
            value="—"
            caption="No endpoint returns this"
            icon="receipt_long"
            tone="error"
          />
        </div>

        <GapBanner title="Two of these four tiles have no backend">
          The artifact's dashboard specifies <strong>Coverage %</strong> and <strong>Tax exposure</strong>.
          Coverage is computed here in the browser from <code>GET /api/employees</code> ×{' '}
          <code>GET /api/rewards/grants</code>, which will not scale past a page of employees and cannot
          be filtered server-side. Tax exposure has no source at all — the reward objects carry no{' '}
          <code>taxable</code> flag and <code>/api/reports/*</code> returns no tax figures.
        </GapBanner>

        <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 1fr)' }}>
          <Card>
            <CardHead
              title="Approval queue"
              subtitle={`${inbox.data?.length ?? 0} waiting on you`}
              icon="approval"
              action={<Link to="/rewards"><md-text-button>Open queue</md-text-button></Link>}
            />
            <DataTable
              columns={approvalCols}
              rows={inbox.data ?? []}
              rowKey={(r) => r.id}
              empty={<div className="empty"><Icon name="task_alt" size={48} /><p className="t-title-m">Inbox clear</p></div>}
            />
          </Card>

          <Card>
            <CardHead title="Budget pots" subtitle="2026-Q3 · live burn" icon="savings"
              action={<Link to="/budgets"><md-text-button>Manage</md-text-button></Link>} />
            <div className="stack tight">
              {pots.map((b) => {
                const isMoney = b.amount !== null
                const used = isMoney ? (b.spent / b.amount!) * 100 : (b.awards_used / (b.award_count ?? 1)) * 100
                return (
                  <div key={b.id} style={{ padding: '10px 0' }}>
                    <div className="row" style={{ marginBottom: 8 }}>
                      <span className="t-body-m" style={{ flex: 1, minWidth: 0 }}>
                        {b.scope === 'client' ? 'Company-wide' : b.scope_id}
                      </span>
                      <span className="t-label-l num">
                        {isMoney
                          ? `${inrCompact(b.spent)} / ${inrCompact(b.amount!)}`
                          : `${b.awards_used} / ${b.award_count} awards`}
                      </span>
                    </div>
                    <Bar value={used} tone={used > 85 ? 'error' : used > 60 ? 'warning' : 'primary'} />
                  </div>
                )
              })}
            </div>
          </Card>
        </div>

        <Card>
          <CardHead
            title="Recent awards"
            subtitle="Issued grants, newest first"
            icon="redeem"
            action={<Link to="/day-to-day"><md-text-button>View all</md-text-button></Link>}
          />
          <DataTable columns={grantCols} rows={(grants.data ?? []).slice(0, 8)} rowKey={(g) => g.id} />
        </Card>

        {coverage.never.length > 0 && (
          <Card variant="filled">
            <CardHead
              title="Never recognised"
              subtitle={`${num(coverage.never.length)} active employees have never received an award`}
              icon="person_alert"
              action={<Link to="/reports"><md-text-button>See report</md-text-button></Link>}
            />
            <div className="row wrap" style={{ gap: 8 }}>
              {coverage.never.slice(0, 14).map((e) => (
                <span key={e.id} className="chip neutral">
                  <div className="avatar sm" style={{ width: 18, height: 18, fontSize: 9 }}>{initials(e.name)}</div>
                  {e.name}
                </span>
              ))}
              {coverage.never.length > 14 && (
                <span className="chip primary">+{coverage.never.length - 14} more</span>
              )}
            </div>
          </Card>
        )}
      </div>
    </>
  )
}
