import { useState } from 'react'
import {
  ApiErrorState, Bar, Card, CardHead, Column, DataTable, Dialog, Field, GapBanner,
  Icon, Loading, Metric, PageHeader, Select, StatusChip, useAsync, useToast,
} from '../components/ui'
import { ApiFailure, createBudget, getDepartments, getEmployeesSync, listBudgets } from '../mock/api'
import type { BudgetScope, RewardBudget } from '../types'
import { inr, inrCompact, num, pct } from '../lib/format'
import { useSession } from '../session'

const SCOPE_ICON: Record<BudgetScope, string> = {
  client: 'corporate_fare',
  department: 'account_tree',
  manager: 'person',
}

export function Budgets() {
  const { can } = useSession()
  const toast = useToast()
  const [scope, setScope] = useState<'' | BudgetScope>('')
  const [open, setOpen] = useState(false)

  const { data, loading, error, reload } = useAsync(
    () => listBudgets(scope || undefined),
    [scope],
  )
  const departments = getDepartments()
  const employees = getEmployeesSync()

  if (loading) return <Loading />
  if (error) return <ApiErrorState error={error} />

  const pots = data ?? []
  const moneyPots = pots.filter((b) => b.amount !== null)
  const totalAllocated = moneyPots.reduce((s, b) => s + (b.amount ?? 0), 0)
  const totalSpent = moneyPots.reduce((s, b) => s + b.spent, 0)

  const scopeLabel = (b: RewardBudget) => {
    if (b.scope === 'client') return 'Company-wide'
    if (b.scope === 'department') return departments.find((d) => d.id === b.scope_id)?.name ?? b.scope_id ?? '—'
    return employees.find((e) => e.id === b.scope_id)?.name ?? b.scope_id ?? '—'
  }

  const cols: Column<RewardBudget>[] = [
    {
      key: 'scope', header: 'Pot',
      render: (b) => (
        <div className="row" style={{ gap: 12 }}>
          <div className="metric-icon" style={{ width: 32, height: 32 }}>
            <Icon name={SCOPE_ICON[b.scope]} size={18} />
          </div>
          <div>
            <div className="t-body-m">{scopeLabel(b)}</div>
            <div className="t-body-s dim">{b.scope} · {b.id}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'cap', header: 'Cap', align: 'right',
      render: (b) => (
        <div>
          <div className="num">{b.amount === null ? '—' : inr(b.amount)}</div>
          {b.award_count !== null && <div className="t-body-s dim num">{b.award_count} awards</div>}
        </div>
      ),
    },
    { key: 'spent', header: 'Spent', align: 'right', render: (b) => <span className="num">{inr(b.spent)}</span> },
    {
      key: 'used', header: 'Used', align: 'right',
      render: (b) => <span className="num">{b.awards_used}{b.award_count !== null && ` / ${b.award_count}`}</span>,
    },
    {
      key: 'burn', header: 'Utilisation', width: 200,
      render: (b) => {
        const u = b.amount !== null
          ? (b.spent / b.amount) * 100
          : b.award_count !== null ? (b.awards_used / b.award_count) * 100 : 0
        return (
          <div>
            <div className="row" style={{ marginBottom: 6 }}>
              <span className="t-body-s num">{pct(u)}</span>
              <div className="spacer" />
              <span className="t-body-s dim num">
                {b.amount === null
                  ? `${b.awards_remaining} left`
                  : `${inrCompact(b.remaining ?? 0)} left`}
              </span>
            </div>
            <Bar value={u} tone={u > 85 ? 'error' : u > 60 ? 'warning' : 'primary'} />
          </div>
        )
      },
    },
    {
      key: 'owner', header: 'Owner',
      render: (b) => <span className="dim">{employees.find((e) => e.id === b.owner_employee_id)?.name ?? b.owner_employee_id}</span>,
    },
  ]

  return (
    <>
      <PageHeader
        title="Budgets"
        subtitle="Several pots, cascading down the org, never negative. Either cap may be null but at least one must be set — a manager budget is often twelve spot awards a quarter, not a rupee figure."
        endpoints={['GET /api/rewards/budgets', 'POST /api/rewards/budgets', '!PATCH/DELETE — no endpoint']}
        actions={can('hr.config.write') && (
          <md-filled-button onClick={() => setOpen(true)}>
            <md-icon slot="icon">add</md-icon>
            New pot
          </md-filled-button>
        )}
      />

      <div className="stack">
        <div className="grid c4">
          <Metric label="Pots" value={num(pots.length)} icon="savings" />
          <Metric label="Allocated" value={inrCompact(totalAllocated)} caption="money-capped pots only" icon="account_balance" tone="primary" />
          <Metric label="Spent" value={inrCompact(totalSpent)} caption="2026-Q3" icon="payments" tone="tertiary" />
          <Metric
            label="Utilisation"
            value={pct(totalAllocated ? (totalSpent / totalAllocated) * 100 : 0)}
            icon="donut_large"
            tone="success"
            progress={{ value: totalAllocated ? (totalSpent / totalAllocated) * 100 : 0 }}
          />
        </div>

        <Card>
          <div className="row wrap" style={{ gap: 8, marginBottom: 16 }}>
            {([['', 'All scopes'], ['client', 'Client'], ['department', 'Department'], ['manager', 'Manager']] as const).map(
              ([v, label]) => (
                <button
                  key={v}
                  className={`chip ${scope === v ? 'primary' : 'neutral'}`}
                  style={{ border: 'none', cursor: 'pointer', height: 32, padding: '0 14px' }}
                  onClick={() => setScope(v as '' | BudgetScope)}
                >
                  {label}
                </button>
              ),
            )}
          </div>
          <DataTable columns={cols} rows={pots} rowKey={(b) => b.id} />
        </Card>

        <div className="grid c2">
          <Card variant="filled">
            <CardHead title="Cascading resolution" subtitle="How a grant finds its pot" icon="account_tree" />
            <p className="t-body-m dim">
              When a grant omits <code>budget_id</code>, the server walks manager → department → client and
              debits the nearest pot with headroom. That cascade is real and it works. What the artifact
              additionally specifies — a <code>parent_pool_id</code> so pots nest structurally, and
              cascading <em>caps</em> where a child cannot exceed its parent — has no field in the API.
            </p>
          </Card>

          <Card variant="filled">
            <CardHead title="Reserve-on-award" subtitle="committed vs spent" icon="lock_clock" />
            <p className="t-body-m dim">
              The artifact's budget model carries three figures: <code>allocated</code>,{' '}
              <code>committed</code> (credited but not yet spent) and <code>spent</code>, with the
              invariant <code>committed + spent ≤ allocated</code> checked at approval. The API's pot
              carries only <code>spent</code> and <code>awards_used</code>. So an award sitting in an
              approval queue reserves nothing — two approvers can each approve against the same headroom,
              and the second one fails at 422 rather than being blocked up front.
            </p>
            <div className="row wrap" style={{ gap: 6, marginTop: 12 }}>
              <span className="endpoint missing">budget.committed — no field</span>
            </div>
          </Card>
        </div>

        <GapBanner title="Pots can be created but never edited or removed">
          <code>POST /api/rewards/budgets</code> exists; there is no PATCH and no DELETE. A pot created
          with the wrong cap or the wrong owner stays that way for the period. One pot per
          (scope, scope_id, period_key) is enforced with a 409, so it cannot be superseded by creating a
          replacement either.
        </GapBanner>
      </div>

      <NewPotDialog
        open={open}
        onClose={() => setOpen(false)}
        onSaved={() => { setOpen(false); reload(); toast('Budget pot created') }}
      />
    </>
  )
}

function NewPotDialog({ open, onClose, onSaved }: {
  open: boolean; onClose: () => void; onSaved: () => void
}) {
  const toast = useToast()
  const departments = getDepartments()
  const employees = getEmployeesSync()
  const [scope, setScope] = useState<BudgetScope>('department')
  const [scopeId, setScopeId] = useState('')
  const [capKind, setCapKind] = useState<'money' | 'count' | 'both'>('money')
  const [amount, setAmount] = useState('500000')
  const [count, setCount] = useState('12')
  const [owner, setOwner] = useState('')
  const [periodKey, setPeriodKey] = useState('2026-Q4')

  const submit = async () => {
    try {
      await createBudget({
        scope,
        scope_id: scope === 'client' ? null : scopeId,
        amount: capKind === 'count' ? null : Math.round(Number(amount) * 100),
        award_count: capKind === 'money' ? null : Number(count),
        period: 'quarterly',
        period_key: periodKey,
        owner_employee_id: owner,
      })
      onSaved()
    } catch (e) {
      toast(e instanceof ApiFailure ? e.body.message : 'Failed', 'error')
    }
  }

  const scopeOptions = scope === 'department'
    ? departments.map((d) => ({ value: d.id, label: d.name }))
    : employees.filter((e) => e.status === 'active').slice(0, 50).map((e) => ({ value: e.id, label: e.name }))

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="New budget pot"
      width={580}
      actions={
        <>
          <md-text-button onClick={onClose}>Cancel</md-text-button>
          <md-filled-button onClick={submit}>Create</md-filled-button>
        </>
      }
    >
      <div className="stack">
        <Select
          label="Scope" value={scope} onChange={(v) => { setScope(v as BudgetScope); setScopeId('') }}
          options={[
            { value: 'client', label: 'Client — company-wide' },
            { value: 'department', label: 'Department' },
            { value: 'manager', label: 'Manager' },
          ]}
        />

        {scope !== 'client' && (
          <Select
            label={scope === 'department' ? 'Department' : 'Manager'}
            value={scopeId} onChange={setScopeId}
            supporting="Required unless the scope is client."
            options={[{ value: '', label: 'Select…' }, ...scopeOptions]}
          />
        )}

        <Select
          label="Cap type" value={capKind} onChange={(v) => setCapKind(v as 'money' | 'count' | 'both')}
          supporting="At least one cap must be set — both cannot be null."
          options={[
            { value: 'money', label: 'Money only' },
            { value: 'count', label: 'Award count only' },
            { value: 'both', label: 'Both' },
          ]}
        />

        <div className="grid c2">
          {capKind !== 'count' && (
            <Field label="Money cap" value={amount} onChange={setAmount} prefix="₹" type="number" />
          )}
          {capKind !== 'money' && (
            <Field label="Award count cap" value={count} onChange={setCount} type="number" />
          )}
        </div>

        <div className="grid c2">
          <Field label="Period key" value={periodKey} onChange={setPeriodKey} supporting="e.g. 2026-Q4" />
          <Select
            label="Accountable owner" value={owner} onChange={setOwner}
            options={[{ value: '', label: 'Select…' },
              ...employees.filter((e) => e.status === 'active').slice(0, 50).map((e) => ({ value: e.id, label: e.name }))]}
          />
        </div>
      </div>
    </Dialog>
  )
}
