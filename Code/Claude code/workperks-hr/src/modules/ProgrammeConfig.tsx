import { useState } from 'react'
import {
  ApiErrorState, Card, CardHead, Column, DataTable, Dialog, Field, GapBanner,
  Icon, Loading, Metric, PageHeader, Select, StatusChip, Switch, useAsync, useToast,
} from '../components/ui'
import {
  ApiFailure, createAwardType, createProgramme, createRule, getBands,
  listAwardTypes, listProgrammes, listRules, patchAwardType,
} from '../mock/api'
import type { AwardType, Programme, Rule, ValueKind } from '../types'
import { inr, num, shortDate } from '../lib/format'
import { useSession } from '../session'

const KIND_TONE: Record<ValueKind, 'primary' | 'tertiary' | 'neutral'> = {
  money: 'primary',
  points: 'tertiary',
  symbolic: 'neutral',
}

export function ProgrammeConfig() {
  const { can } = useSession()
  const [tab, setTab] = useState(0)

  return (
    <>
      <PageHeader
        title="Programme configuration"
        subtitle="What kinds of award exist, worth how much, for whom, and given by whom."
        endpoints={[
          'GET/POST /api/rewards/programmes',
          'GET/POST/PATCH /api/rewards/award-types',
          'GET/POST /api/rewards/rules',
          'GET /api/bands',
        ]}
      />

      <md-tabs
        activeTabIndex={tab}
        onChange={(e: React.SyntheticEvent<HTMLElement & { activeTabIndex: number }>) =>
          setTab(e.currentTarget.activeTabIndex)}
        style={{ marginBottom: 24 }}
      >
        <md-primary-tab>Programmes</md-primary-tab>
        <md-primary-tab>Award types</md-primary-tab>
        <md-primary-tab>Who can give</md-primary-tab>
      </md-tabs>

      {tab === 0 && <Programmes canWrite={can('hr.config.write')} />}
      {tab === 1 && <AwardTypes canWrite={can('hr.config.write')} />}
      {tab === 2 && <Rules canWrite={can('hr.config.write')} />}
    </>
  )
}

/* ---------------------------------------------------------------------------
   Programmes — the recognition window and the points economics
   --------------------------------------------------------------------------- */

function Programmes({ canWrite }: { canWrite: boolean }) {
  const toast = useToast()
  const { data, loading, error, reload } = useAsync(() => listProgrammes(), [])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    name: '', period: 'annual', effective_from: '2027-04-01',
    effective_to: '2028-03-31', points_rate: '100',
  })

  const submit = async () => {
    try {
      await createProgramme({
        name: form.name, period: form.period,
        effective_from: form.effective_from, effective_to: form.effective_to,
        points_rate: form.points_rate ? Number(form.points_rate) : null,
      })
      toast('Programme created')
      setOpen(false)
      reload()
    } catch (e) {
      toast(e instanceof ApiFailure ? e.body.message : 'Failed', 'error')
    }
  }

  if (loading) return <Loading />
  if (error) return <ApiErrorState error={error} />

  const cols: Column<Programme>[] = [
    { key: 'name', header: 'Programme', render: (p) => <span className="t-body-m">{p.name}</span> },
    { key: 'period', header: 'Period', render: (p) => <StatusChip>{p.period}</StatusChip> },
    {
      key: 'window', header: 'Effective window',
      render: (p) => <span className="dim">{shortDate(p.effective_from)} → {shortDate(p.effective_to)}</span>,
    },
    {
      key: 'rate', header: 'Points rate', align: 'right',
      render: (p) => p.points_rate
        ? <span className="num">{inr(p.points_rate)} <span className="dim">/ point</span></span>
        : <span className="dim">—</span>,
    },
  ]

  return (
    <div className="stack">
      <Card>
        <CardHead
          title="Reward programmes"
          subtitle="A programme defines the recognition window and the points economics"
          icon="calendar_month"
          action={canWrite && (
            <md-filled-button onClick={() => setOpen(true)}>
              <md-icon slot="icon">add</md-icon>
              New programme
            </md-filled-button>
          )}
        />
        <DataTable columns={cols} rows={data ?? []} rowKey={(p) => p.id} />
        <p className="t-body-s dim" style={{ marginTop: 14 }}>
          <code>points_rate</code> lives on the programme, not the award type — the fixed conversion for
          every points award in the window. Points cannot be worth different amounts in different award
          types. An overlapping active programme is rejected with 409.
        </p>
      </Card>

      <Card variant="filled">
        <CardHead title="Cycles" subtitle="Nomination contests run on period_key buckets" icon="repeat" />
        <p className="t-body-m dim">
          The artifact lists <strong>Cycles</strong> as a programme setting. Nominations do carry a{' '}
          <code>period_key</code> (e.g. <code>2026-08</code>), but there is no endpoint to open or close a
          cycle — no <code>nomination_cycle</code> resource with <code>opens_at</code> / <code>closes_at</code>{' '}
          exists. A cycle is implicit in whatever bucket a nomination is filed against.
        </p>
        <div className="row wrap" style={{ gap: 6, marginTop: 12 }}>
          <span className="endpoint missing">POST /api/rewards/nomination-cycles — does not exist</span>
        </div>
      </Card>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="New programme"
        width={560}
        actions={
          <>
            <md-text-button onClick={() => setOpen(false)}>Cancel</md-text-button>
            <md-filled-button onClick={submit}>Create</md-filled-button>
          </>
        }
      >
        <div className="stack">
          <Field label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
          <Select
            label="Period" value={form.period} onChange={(v) => setForm({ ...form, period: v })}
            options={[{ value: 'annual', label: 'Annual' }, { value: 'quarterly', label: 'Quarterly' }]}
          />
          <div className="grid c2">
            <Field label="Effective from" type="date" value={form.effective_from} onChange={(v) => setForm({ ...form, effective_from: v })} />
            <Field label="Effective to" type="date" value={form.effective_to} onChange={(v) => setForm({ ...form, effective_to: v })} />
          </div>
          <Field
            label="Points rate (paise per point)" type="number"
            value={form.points_rate} onChange={(v) => setForm({ ...form, points_rate: v })}
            supporting="Required if any award type will use value_kind = points. 100 means 1 point = ₹1."
          />
        </div>
      </Dialog>
    </div>
  )
}

/* ---------------------------------------------------------------------------
   Award types — value_kind decides everything downstream
   --------------------------------------------------------------------------- */

function AwardTypes({ canWrite }: { canWrite: boolean }) {
  const toast = useToast()
  const { data, loading, error, reload } = useAsync(() => listAwardTypes(), [])
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<AwardType | null>(null)

  if (loading) return <Loading />
  if (error) return <ApiErrorState error={error} />

  const types = data ?? []

  return (
    <div className="stack">
      <div className="grid c4">
        <Metric label="Award types" value={num(types.length)} icon="category" />
        <Metric label="Money awards" value={num(types.filter((t) => t.value_kind === 'money').length)} icon="payments" tone="primary" />
        <Metric label="Points awards" value={num(types.filter((t) => t.value_kind === 'points').length)} icon="stars" tone="tertiary" />
        <Metric label="Nomination-only" value={num(types.filter((t) => t.requires_nomination).length)} icon="how_to_vote" tone="warning" />
      </div>

      <Card>
        <CardHead
          title="Award catalogue"
          subtitle="value_kind decides everything downstream"
          icon="category"
          action={canWrite && (
            <md-filled-button onClick={() => setOpen(true)}>
              <md-icon slot="icon">add</md-icon>
              New award type
            </md-filled-button>
          )}
        />
        <div className="grid c3">
          {types.map((t) => (
            <Card key={t.id} variant="filled">
              <div className="row" style={{ alignItems: 'flex-start', marginBottom: 12 }}>
                <div className="metric-icon" style={{ width: 40, height: 40 }}>
                  <Icon name={t.icon} size={22} />
                </div>
                <div className="spacer" />
                <StatusChip tone={KIND_TONE[t.value_kind]}>{t.value_kind}</StatusChip>
              </div>
              <p className="t-title-m">{t.label}</p>
              <p className="t-body-s dim" style={{ marginTop: 2 }}>
                <span className="endpoint">{t.code}</span>
              </p>
              <p className="t-headline-s num" style={{ marginTop: 12 }}>
                {t.value_kind === 'money' && inr(t.value_amount)}
                {t.value_kind === 'points' && `${num(t.points ?? 0)} pts`}
                {t.value_kind === 'symbolic' && <span className="dim t-title-m">No value</span>}
              </p>
              <div className="row wrap" style={{ gap: 6, marginTop: 14 }}>
                {t.requires_nomination && <StatusChip tone="warning" dot>nomination only</StatusChip>}
                {t.certificate_template_id
                  ? <StatusChip tone="success" dot>certificate</StatusChip>
                  : <StatusChip>no certificate</StatusChip>}
              </div>
              {canWrite && (
                <div className="row" style={{ marginTop: 14 }}>
                  <md-text-button onClick={() => setEditing(t)}>Edit</md-text-button>
                </div>
              )}
            </Card>
          ))}
        </div>
        <p className="t-body-s dim" style={{ marginTop: 16 }}>
          <strong>money</strong> debits a budget · <strong>points</strong> credits a points balance at the
          programme's <code>points_rate</code> · <strong>symbolic</strong> costs nothing — a thank-you must
          never need a budget.
        </p>
      </Card>

      {(open || editing) && (
        <AwardTypeDialog
          existing={editing}
          onClose={() => { setOpen(false); setEditing(null) }}
          onSaved={() => { setOpen(false); setEditing(null); reload() }}
        />
      )}
    </div>
  )
}

function AwardTypeDialog({ existing, onClose, onSaved }: {
  existing: AwardType | null; onClose: () => void; onSaved: () => void
}) {
  const toast = useToast()
  const [code, setCode] = useState(existing?.code ?? '')
  const [label, setLabel] = useState(existing?.label ?? '')
  const [kind, setKind] = useState<ValueKind>(existing?.value_kind ?? 'money')
  const [amount, setAmount] = useState(existing?.value_amount ? String(existing.value_amount / 100) : '')
  const [points, setPoints] = useState(existing ? String(existing.points ?? '') : '')
  const [nomination, setNomination] = useState(existing?.requires_nomination ?? false)
  const [icon, setIcon] = useState(existing?.icon ?? 'bolt')
  const [err, setErr] = useState<string | null>(null)

  const save = async () => {
    setErr(null)
    try {
      if (existing) {
        await patchAwardType(existing.id, {
          label,
          value_amount: kind === 'money' ? Math.round(Number(amount) * 100) : null,
          points: kind === 'points' ? Number(points) : null,
          requires_nomination: nomination,
          icon,
        })
      } else {
        await createAwardType({
          code, label, value_kind: kind,
          value_amount: kind === 'money' ? Math.round(Number(amount) * 100) : null,
          points: kind === 'points' ? Number(points) : null,
          certificate_template_id: null,
          requires_nomination: nomination,
          icon,
        })
      }
      toast(existing ? 'Award type updated' : 'Award type created')
      onSaved()
    } catch (e) {
      const msg = e instanceof ApiFailure ? e.body.message : 'Failed'
      setErr(msg)
      toast(msg, 'error')
    }
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={existing ? `Edit ${existing.label}` : 'New award type'}
      width={560}
      actions={
        <>
          <md-text-button onClick={onClose}>Cancel</md-text-button>
          <md-filled-button onClick={save}>{existing ? 'Save' : 'Create'}</md-filled-button>
        </>
      }
    >
      <div className="stack">
        {err && <div className="gap-banner" style={{ background: 'var(--md-sys-color-error-container)', color: 'var(--md-sys-color-on-error-container)' }}>
          <Icon name="error" size={20} /><div className="t-body-s">{err}</div>
        </div>}

        <div className="grid c2">
          <Field
            label="Code" value={code} onChange={setCode}
            disabled={!!existing}
            supporting={existing ? 'Immutable once grants exist' : 'Uppercase, unique per client'}
          />
          <Field label="Display label" value={label} onChange={setLabel} />
        </div>

        <Select
          label="Value kind" value={kind} onChange={(v) => setKind(v as ValueKind)}
          disabled={!!existing}
          supporting={existing
            ? 'Immutable once grants exist — retire and create instead'
            : 'money debits a budget · points credits a balance · symbolic costs nothing'}
          options={[
            { value: 'money', label: 'Money' },
            { value: 'points', label: 'Points' },
            { value: 'symbolic', label: 'Symbolic' },
          ]}
        />

        {kind === 'money' && (
          <Field label="Value" type="number" value={amount} onChange={setAmount} prefix="₹"
            supporting="Stored as paise. Changing this applies to future grants only." />
        )}
        {kind === 'points' && (
          <Field label="Points" type="number" value={points} onChange={setPoints}
            supporting="Needs an active programme with a points_rate." />
        )}

        <Field label="Icon slug" value={icon} onChange={setIcon} supporting="A Material Symbols name, e.g. trophy, bolt, stars" />

        <div className="row">
          <Switch checked={nomination} onChange={setNomination} />
          <div>
            <p className="t-body-m">Requires nomination</p>
            <p className="t-body-s dim">
              Only reachable through the nomination flow — a direct grant is rejected with 400.
            </p>
          </div>
        </div>
      </div>
    </Dialog>
  )
}

/* ---------------------------------------------------------------------------
   Rules — who may grant what to whom. Band comparisons run on rank.
   --------------------------------------------------------------------------- */

function Rules({ canWrite }: { canWrite: boolean }) {
  const toast = useToast()
  const rules = useAsync(() => listRules(), [])
  const types = useAsync(() => listAwardTypes(), [])
  const bands = getBands()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    grantor_role: 'manager', grantor_min_band_id: '', award_type_id: '',
    recipient_scope: 'direct_reports', recipient_max_band_id: '',
    max_per_period: '', requires_approval: false, approver_role: 'hr_admin',
  })

  if (rules.loading || types.loading) return <Loading />
  if (rules.error) return <ApiErrorState error={rules.error} />

  const bandLabel = (id: string | null) => {
    if (!id) return null
    const b = bands.find((x) => x.id === id)
    return b ? `${b.code} (rank ${b.rank})` : id
  }

  const submit = async () => {
    try {
      await createRule({
        grantor_role: form.grantor_role,
        grantor_min_band_id: form.grantor_min_band_id || null,
        award_type_id: form.award_type_id,
        recipient_scope: form.recipient_scope as Rule['recipient_scope'],
        recipient_max_band_id: form.recipient_max_band_id || null,
        max_per_period: form.max_per_period ? Number(form.max_per_period) : null,
        requires_approval: form.requires_approval,
        approver_role: form.requires_approval ? form.approver_role : null,
      })
      toast('Rule created')
      setOpen(false)
      rules.reload()
    } catch (e) {
      toast(e instanceof ApiFailure ? e.body.message : 'Failed', 'error')
    }
  }

  const cols: Column<Rule>[] = [
    {
      key: 'grantor', header: 'Who may give',
      render: (r) => (
        <div>
          <div className="t-body-m">{r.grantor_role}</div>
          {r.grantor_min_band_id && (
            <div className="t-body-s dim">at or above {bandLabel(r.grantor_min_band_id)}</div>
          )}
        </div>
      ),
    },
    {
      key: 'award', header: 'Award',
      render: (r) => types.data?.find((t) => t.id === r.award_type_id)?.label ?? r.award_type_id,
    },
    {
      key: 'recipient', header: 'To whom',
      render: (r) => (
        <div>
          <StatusChip tone="primary">{r.recipient_scope.replace('_', ' ')}</StatusChip>
          {r.recipient_max_band_id && (
            <div className="t-body-s dim" style={{ marginTop: 4 }}>
              at or below {bandLabel(r.recipient_max_band_id)}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'cap', header: 'Cap', align: 'right',
      render: (r) => r.max_per_period
        ? <span className="num">{r.max_per_period} / period</span>
        : <span className="dim">unlimited</span>,
    },
    {
      key: 'approval', header: 'Approval',
      render: (r) => r.requires_approval
        ? <StatusChip tone="warning" dot>{r.approver_role}</StatusChip>
        : <StatusChip tone="success" dot>instant</StatusChip>,
    },
  ]

  return (
    <div className="stack">
      <Card>
        <CardHead
          title="Granting rules"
          subtitle="A grant must satisfy at least one rule for its award type"
          icon="rule"
          action={canWrite && (
            <md-filled-button onClick={() => setOpen(true)}>
              <md-icon slot="icon">add</md-icon>
              New rule
            </md-filled-button>
          )}
        />
        <DataTable columns={cols} rows={rules.data ?? []} rowKey={(r) => r.id} />
        <p className="t-body-s dim" style={{ marginTop: 14 }}>
          Band comparisons use <code>band.rank</code>, so "a manager may reward at or below their own band"
          is an integer check — re-grading the ladder automatically re-scopes every rule. The server
          evaluates rules on every grant; this screen only shapes the form.
        </p>
      </Card>

      <GapBanner title="This is the whole approval model the API offers">
        A rule carries one boolean (<code>requires_approval</code>) plus one <code>approver_role</code>.
        The artifact's approval screen specifies something much larger — a multi-step chain with rupee
        thresholds (self-approve ₹10k → HR Head ₹1L → CHRO above), per-award-type overrides, 48-hour
        reminders and 5-day escalation. None of that can be expressed here. See{' '}
        <strong>Rewards &amp; approvals</strong> for the full comparison.
      </GapBanner>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="New granting rule"
        width={600}
        actions={
          <>
            <md-text-button onClick={() => setOpen(false)}>Cancel</md-text-button>
            <md-filled-button onClick={submit}>Create</md-filled-button>
          </>
        }
      >
        <div className="stack">
          <div className="grid c2">
            <Select
              label="Grantor role" value={form.grantor_role} onChange={(v) => setForm({ ...form, grantor_role: v })}
              options={[
                { value: 'manager', label: 'Manager' },
                { value: 'hr_admin', label: 'HR admin' },
                { value: 'hr_head', label: 'HR head' },
              ]}
            />
            <Select
              label="Grantor minimum band" value={form.grantor_min_band_id}
              onChange={(v) => setForm({ ...form, grantor_min_band_id: v })}
              options={[{ value: '', label: 'Any band' },
                ...bands.map((b) => ({ value: b.id, label: `${b.code} · rank ${b.rank}` }))]}
            />
          </div>

          <Select
            label="Award type" value={form.award_type_id}
            onChange={(v) => setForm({ ...form, award_type_id: v })}
            options={[{ value: '', label: 'Select an award type' },
              ...(types.data ?? []).map((t) => ({ value: t.id, label: t.label }))]}
          />

          <div className="grid c2">
            <Select
              label="Recipient scope" value={form.recipient_scope}
              onChange={(v) => setForm({ ...form, recipient_scope: v })}
              options={[
                { value: 'direct_reports', label: 'Direct reports' },
                { value: 'department', label: 'Department' },
                { value: 'client', label: 'Anyone in the company' },
              ]}
            />
            <Select
              label="Recipient maximum band" value={form.recipient_max_band_id}
              onChange={(v) => setForm({ ...form, recipient_max_band_id: v })}
              options={[{ value: '', label: 'Any band' },
                ...bands.map((b) => ({ value: b.id, label: `${b.code} · rank ${b.rank}` }))]}
            />
          </div>

          <Field
            label="Max per period" type="number" value={form.max_per_period}
            onChange={(v) => setForm({ ...form, max_per_period: v })}
            supporting="Blank means unlimited — the budget still applies."
          />

          <div className="row">
            <Switch checked={form.requires_approval} onChange={(v) => setForm({ ...form, requires_approval: v })} />
            <div>
              <p className="t-body-m">Requires approval</p>
              <p className="t-body-s dim">Grants route through the approvals engine instead of issuing outright.</p>
            </div>
          </div>

          {form.requires_approval && (
            <Select
              label="Approver role" value={form.approver_role}
              onChange={(v) => setForm({ ...form, approver_role: v })}
              supporting="Required when approval is on — resolved by walking the org chart upward."
              options={[
                { value: 'hr_admin', label: 'HR admin' },
                { value: 'hr_head', label: 'HR head' },
                { value: 'finance', label: 'Finance' },
              ]}
            />
          )}
        </div>
      </Dialog>
    </div>
  )
}
