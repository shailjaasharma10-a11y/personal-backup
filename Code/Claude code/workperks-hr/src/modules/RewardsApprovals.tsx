import { useState } from 'react'
import {
  ApiErrorState, Card, CardHead, Dialog, Field, GapBanner, Icon, Loading,
  Metric, PageHeader, Select, StatusChip, Switch, useAsync, useToast,
} from '../components/ui'
import {
  ApiFailure, createGrant, getEmployeesSync, listAwardTypes, listBudgets, listRules,
} from '../mock/api'
import { inr, inrCompact, num } from '../lib/format'
import { useSession } from '../session'

/* ---------------------------------------------------------------------------
   Artifact module 03 — "Where awards are given from, and what needs a signature."

   The artifact's prototype (p.6) draws a multi-step approval chain with rupee
   thresholds, per-award-type overrides, reminders and escalation. The API
   models approval as one boolean plus one approver_role on a granting rule.
   This screen renders the artifact's design and marks, step by step, what the
   documented API can and cannot express.
   --------------------------------------------------------------------------- */

export function RewardsApprovals() {
  const [tab, setTab] = useState(0)

  return (
    <>
      <PageHeader
        title="Rewards & approvals"
        subtitle="Where awards are given from, and what needs a signature."
        endpoints={[
          'POST /api/rewards/grants',
          'GET /api/rewards/rules',
          '!Approval chain config — no endpoint',
          '!Rupee-threshold routing — no endpoint',
        ]}
      />

      <md-tabs
        activeTabIndex={tab}
        onChange={(e: React.SyntheticEvent<HTMLElement & { activeTabIndex: number }>) =>
          setTab(e.currentTarget.activeTabIndex)}
        style={{ marginBottom: 24 }}
      >
        <md-primary-tab>Give an award</md-primary-tab>
        <md-primary-tab>Approval chain</md-primary-tab>
        <md-primary-tab>Caps & guards</md-primary-tab>
      </md-tabs>

      {tab === 0 && <GiveAward />}
      {tab === 1 && <ApprovalChain />}
      {tab === 2 && <CapsAndGuards />}
    </>
  )
}

/* ---------------------------------------------------------------------------
   Give an award — genuinely backed by POST /api/rewards/grants
   --------------------------------------------------------------------------- */

function GiveAward() {
  const { can } = useSession()
  const toast = useToast()
  const types = useAsync(() => listAwardTypes(), [])
  const budgets = useAsync(() => listBudgets(), [])
  const employees = getEmployeesSync().filter((e) => e.status === 'active')

  const [recipient, setRecipient] = useState('')
  const [awardType, setAwardType] = useState('')
  const [citation, setCitation] = useState('')
  const [budgetId, setBudgetId] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<{ id: string; status: string; approval?: string } | null>(null)

  if (types.loading || budgets.loading) return <Loading />
  if (types.error) return <ApiErrorState error={types.error} />

  const selected = types.data?.find((t) => t.id === awardType)
  const rule = null // rules are evaluated server-side; the form only shapes input

  const submit = async () => {
    setBusy(true)
    setResult(null)
    try {
      // A fresh Idempotency-Key per submission. Replaying a key returns the
      // original result rather than issuing a second award.
      const key = crypto.randomUUID()
      const res = await createGrant({
        award_type_id: awardType,
        recipient_employee_id: recipient,
        citation,
        budget_id: budgetId || undefined,
        idempotency_key: key,
      })
      if (res.status === 'pending_approval') {
        setResult({ id: res.id, status: res.status, approval: (res as { approval_request_id: string }).approval_request_id })
        toast(`Sent for approval — ${(res as { approval_request_id: string }).approval_request_id}`)
      } else {
        setResult({ id: res.id, status: res.status })
        toast(`Issued ${res.id}`)
      }
      setCitation('')
    } catch (e) {
      toast(e instanceof ApiFailure ? e.body.message : 'Grant failed', 'error')
    } finally {
      setBusy(false)
    }
  }

  const ready = recipient && awardType && citation.trim()

  return (
    <div className="stack">
      <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1.1fr) minmax(0, 1fr)' }}>
        <Card>
          <CardHead title="Issue an award" subtitle="HR portal with citation prompt" icon="redeem" />
          <div className="stack">
            <Select
              label="Recipient" value={recipient} onChange={setRecipient}
              options={[{ value: '', label: 'Select an employee' },
                ...employees.slice(0, 60).map((e) => ({ value: e.id, label: `${e.name} · ${e.band?.code ?? 'unmapped'}` }))]}
            />
            <Select
              label="Award type" value={awardType} onChange={setAwardType}
              supporting="Nomination-only types are rejected here with a 400 — they issue through the nomination flow."
              options={[{ value: '', label: 'Select an award type' },
                ...(types.data ?? []).map((t) => ({
                  value: t.id,
                  label: `${t.label}${t.value_amount ? ` · ${inr(t.value_amount)}` : ''}${t.requires_nomination ? ' (nomination only)' : ''}`,
                  disabled: t.requires_nomination,
                }))]}
            />
            <Field
              label="Citation" value={citation} onChange={setCitation} rows={3}
              supporting="Required. Rendered on the certificate as {{citation}}."
            />
            <Select
              label="Budget pot (optional)" value={budgetId} onChange={setBudgetId}
              supporting="Leave blank to let the server resolve the nearest pot with headroom: manager, then department, then client."
              options={[{ value: '', label: 'Resolve automatically' },
                ...(budgets.data ?? []).map((b) => ({
                  value: b.id,
                  label: `${b.scope === 'client' ? 'Company-wide' : b.scope_id} · ${b.amount === null ? `${b.awards_remaining} awards left` : `${inrCompact(b.remaining ?? 0)} left`}`,
                }))]}
            />

            {selected?.value_kind === 'symbolic' && (
              <div className="row" style={{ gap: 8 }}>
                <StatusChip tone="success" dot>no budget needed</StatusChip>
                <span className="t-body-s dim">A symbolic award costs nothing — a thank-you must never need a budget.</span>
              </div>
            )}

            <div className="row">
              <md-filled-button
                onClick={submit}
                {...(!ready || busy || !can('reward.grant') ? { disabled: true } : {})}
              >
                <md-icon slot="icon">send</md-icon>
                {busy ? 'Submitting…' : 'Give award'}
              </md-filled-button>
              <span className="t-body-s dim">
                Sends a fresh <code>Idempotency-Key</code> — replaying a key returns the original result,
                never a second award.
              </span>
            </div>

            {result && (
              <Card variant="filled">
                <div className="row" style={{ gap: 10 }}>
                  <Icon name={result.status === 'issued' ? 'check_circle' : 'schedule'} size={22} />
                  <div>
                    <p className="t-title-s">
                      {result.status === 'issued' ? '201 — issued outright' : '202 — approval required'}
                    </p>
                    <p className="t-body-s dim">
                      {result.id}{result.approval && ` · ${result.approval} opened`}
                    </p>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </Card>

        <Card>
          <CardHead title="Giving surfaces" subtitle="From the artifact's prototype" icon="hub" />
          <div className="stack tight">
            <Surface icon="dashboard" label="HR portal with citation prompt" backed />
            <Surface icon="upload_file" label="Bulk CSV with cost preview" note="No bulk endpoint — POST /api/rewards/grants issues one grant per call" />
            <Surface icon="forum" label="Teams / Slack / email" note="No integration endpoints exist" />
            <Surface icon="switch_account" label="On-behalf-of (HR gives in a manager's name)" note="granted_by is always the caller; no impersonation field" />
            <Surface icon="notifications_active" label="Manager nudges — 'nobody on your team in 60 days'" note="No notification or nudge endpoint" />
          </div>
        </Card>
      </div>

      <Card>
        <CardHead title="Budget resolution order" subtitle="What the server does when budget_id is omitted" icon="account_tree" />
        <div className="step-rail">
          {[
            { t: 'Manager pot', d: "The recipient's manager's pot, if it has headroom for this award." },
            { t: 'Department pot', d: "Otherwise the recipient's department pot." },
            { t: 'Client pot', d: 'Otherwise the company-wide pot.' },
            { t: '422 budget_exhausted', d: 'If none covers it, the grant fails and details.remaining carries the best pot\'s headroom.' },
          ].map((s, i, arr) => (
            <div className="step" key={s.t}>
              <div className="marker">
                <div className={`ring${i === arr.length - 1 ? ' rejected' : ' done'}`}>{i + 1}</div>
                <div className="line" />
              </div>
              <div className="content">
                <p className="t-body-m">{s.t}</p>
                <p className="t-body-s dim">{s.d}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

function Surface({ icon, label, backed, note }: {
  icon: string; label: string; backed?: boolean; note?: string
}) {
  return (
    <div className="row" style={{ gap: 12, padding: '10px 0', alignItems: 'flex-start' }}>
      <Icon name={icon} size={20} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <p className="t-body-m">{label}</p>
        {note && <p className="t-body-s dim" style={{ marginTop: 2 }}>{note}</p>}
      </div>
      {backed
        ? <StatusChip tone="success" dot>backed</StatusChip>
        : <StatusChip tone="error" dot>no endpoint</StatusChip>}
    </div>
  )
}

/* ---------------------------------------------------------------------------
   Approval chain — the artifact's design, and what the API actually supports
   --------------------------------------------------------------------------- */

const ARTIFACT_STEPS = [
  { step: 1, who: 'Self-approve', limit: 'up to ₹10,000', note: 'instant credit' },
  { step: 2, who: 'HR Head', limit: 'up to ₹1,00,000', note: '48h reminder · 5-day escalation' },
  { step: 3, who: 'CHRO', limit: 'above ₹1,00,000', note: 'second approver' },
]

const ARTIFACT_OVERRIDES = [
  { name: 'Long Service', chain: 'Automated → HR Head confirms, no manager step' },
  { name: 'Festival', chain: 'Pre-approved by HR at bulk upload; no per-award approval' },
  { name: 'Star of the Quarter', chain: 'Jury shortlist → CHRO' },
]

function ApprovalChain() {
  const rules = useAsync(() => listRules(), [])
  if (rules.loading) return <Loading />
  if (rules.error) return <ApiErrorState error={rules.error} />

  return (
    <div className="stack">
      <GapBanner title="This is the largest gap between the artifact and the API">
        The chain below is the artifact's specification. The documented API expresses approval as a
        single boolean <code>requires_approval</code> plus one <code>approver_role</code> per granting
        rule. There is no endpoint to define steps, no rupee thresholds (band comparisons run on{' '}
        <code>rank</code>, not amount), no per-award-type override, and no reminder or escalation
        timer. <code>ApprovalRequest.steps[]</code> exists on the read side — the engine can execute a
        chain — but nothing can author one.
      </GapBanner>

      <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)' }}>
        <Card>
          <CardHead title="Approval chain" subtitle="Applies to all award types (default)" icon="linear_scale" />
          <div className="step-rail">
            {ARTIFACT_STEPS.map((s) => (
              <div className="step" key={s.step}>
                <div className="marker">
                  <div className="ring pending">{s.step}</div>
                  <div className="line" />
                </div>
                <div className="content">
                  <div className="row" style={{ gap: 8 }}>
                    <span className="t-body-m">{s.who}</span>
                    <span className="t-title-s num">{s.limit}</span>
                  </div>
                  <p className="t-body-s dim" style={{ marginTop: 2 }}>{s.note}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="row wrap" style={{ gap: 8, marginTop: 16 }}>
            <md-outlined-button disabled>
              <md-icon slot="icon">add</md-icon>
              Add step
            </md-outlined-button>
            <md-outlined-button disabled>
              <md-icon slot="icon">add</md-icon>
              Add override for an award type
            </md-outlined-button>
          </div>
          <p className="t-body-s dim" style={{ marginTop: 12 }}>
            Disabled — there is no <code>POST /api/approval-chains</code>.
          </p>
        </Card>

        <Card>
          <CardHead title="Overrides by award type" subtitle="From the artifact prototype" icon="alt_route" />
          <div className="stack tight">
            {ARTIFACT_OVERRIDES.map((o) => (
              <div key={o.name} style={{ padding: '12px 0' }}>
                <div className="row">
                  <span className="t-body-m" style={{ flex: 1 }}>{o.name}</span>
                  <StatusChip tone="error" dot>not expressible</StatusChip>
                </div>
                <p className="t-body-s dim" style={{ marginTop: 4 }}>{o.chain}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <CardHead
          title="What the API does support today"
          subtitle="One approval flag per granting rule — this is the whole model"
          icon="rule"
        />
        <div className="stack tight">
          {(rules.data ?? []).map((r) => (
            <div key={r.id} className="row" style={{ padding: '10px 0', gap: 12 }}>
              <span className="endpoint">{r.id}</span>
              <span className="t-body-m" style={{ flex: 1, minWidth: 0 }}>
                {r.grantor_role} → {r.recipient_scope.replace('_', ' ')}
              </span>
              {r.requires_approval
                ? <StatusChip tone="warning" dot>one step · {r.approver_role}</StatusChip>
                : <StatusChip tone="success" dot>instant</StatusChip>}
            </div>
          ))}
        </div>
        <p className="t-body-s dim" style={{ marginTop: 14 }}>
          When a step names a role rather than a person, resolution walks{' '}
          <code>manager_employee_id</code> upward from the requester until an employee matching the role
          is found. Reorganise the HRMS and the chains move with it — there is no separate approver
          mapping to maintain and no stale hardcoded list to audit.
        </p>
      </Card>
    </div>
  )
}

/* ---------------------------------------------------------------------------
   Caps & guards — artifact settings, mostly unbacked
   --------------------------------------------------------------------------- */

function CapsAndGuards() {
  const [giverCap, setGiverCap] = useState('50000')
  const [receiverCap, setReceiverCap] = useState('100000')
  const [noSelf, setNoSelf] = useState(true)
  const [noReciprocal, setNoReciprocal] = useState(true)
  const rules = useAsync(() => listRules(), [])

  const capped = (rules.data ?? []).filter((r) => r.max_per_period !== null)

  return (
    <div className="stack">
      <GapBanner title="Three of these four guards have no backend">
        The API offers exactly one cap: <code>rules.max_per_period</code>, a <strong>count</strong> per
        grantor per period. The artifact's caps are <strong>rupee</strong> figures per giver per month
        and per receiver per financial year — a different unit and a different scope, with no field to
        store either. Self-award and reciprocal-pair prevention are stated as enforced-not-policy in the
        artifact; the API only rejects self-<em>nomination</em>, and says nothing about grants.
      </GapBanner>

      <div className="grid c2">
        <Card>
          <CardHead title="Caps" icon="speed" />
          <div className="stack">
            <div>
              <Field label="Per-giver monthly cap" value={giverCap} onChange={setGiverCap} prefix="₹" type="number" />
              <p className="t-body-s dim" style={{ marginTop: 6 }}>
                One manager can't drain a pot. <span className="endpoint missing">no field exists</span>
              </p>
            </div>
            <div>
              <Field label="Per-receiver FY cap" value={receiverCap} onChange={setReceiverCap} prefix="₹" type="number" />
              <p className="t-body-s dim" style={{ marginTop: 6 }}>
                Feeds the tax counter. <span className="endpoint missing">no field exists</span>
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <CardHead title="Guards" icon="gpp_maybe" />
          <div className="stack">
            <div className="row" style={{ alignItems: 'flex-start' }}>
              <Switch checked={noSelf} onChange={setNoSelf} />
              <div style={{ flex: 1 }}>
                <p className="t-body-m">No self-award</p>
                <p className="t-body-s dim">
                  The API rejects self-<em>nomination</em> with a 400, but documents no equivalent check on{' '}
                  <code>POST /api/rewards/grants</code>.
                </p>
              </div>
              <StatusChip tone="warning" dot>partial</StatusChip>
            </div>
            <md-divider />
            <div className="row" style={{ alignItems: 'flex-start' }}>
              <Switch checked={noReciprocal} onChange={setNoReciprocal} />
              <div style={{ flex: 1 }}>
                <p className="t-body-m">No reciprocal-pair loops</p>
                <p className="t-body-s dim">Two people trading awards back and forth. No such check is documented.</p>
              </div>
              <StatusChip tone="error" dot>no endpoint</StatusChip>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <CardHead
          title="The one cap that is real"
          subtitle="rules.max_per_period — a count, per grantor, per period"
          icon="check_circle"
        />
        {capped.length === 0
          ? <p className="t-body-m dim">No rule currently sets a per-period cap.</p>
          : (
            <div className="grid c3">
              {capped.map((r) => (
                <Metric
                  key={r.id}
                  label={`${r.grantor_role} · ${r.id}`}
                  value={num(r.max_per_period ?? 0)}
                  caption="grants per period"
                  icon="speed"
                  tone="success"
                />
              ))}
            </div>
          )}
        <p className="t-body-s dim" style={{ marginTop: 14 }}>
          The budget still applies independently — a cap of 4 does not authorise 4 awards the pot cannot fund.
        </p>
      </Card>
    </div>
  )
}
