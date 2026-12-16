/**
 * Give recognition — the pattern screen, wired end to end.
 *
 * What this screen deliberately does NOT do, all of which the prototype did in the browser:
 *
 *   - It does not compute what may be given. my_grantable() returns roles ∩ active rules ∩
 *     remaining budget, server-side, "so the UI never offers an award that will be refused".
 *   - It does not pick the budget. budget_id is omitted and the server resolves
 *     manager → department → client.
 *   - It does not walk a manager chain to find an approver.
 *   - It does no arithmetic on money. The shortfall line is built from what the error
 *     carries, in one component.
 *
 * The button says what happens when it is used, and keeps its name through the flow: "Give
 * it now" produces "Given"; "Send for sign-off" produces "Sent for sign-off". Which one it
 * says is decided by requiresApproval BEFORE the click, not after.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCan, useClient, useHasModule } from '@/app/ClientProvider'
import { formatMoney } from '@/contract/money'
import { asEmployeeId, type Grantable } from '@/contract/types'
import { BlockedOnAuth, Empty } from '@/ui/Empty'
import { ErrorState, toAppError } from '@/ui/ErrorState'
import { SkeletonCard, SkeletonForm } from '@/ui/Loading'

/** One key per (award, recipient) draft, so a retry replays rather than double-grants. */
function useIdempotencyKey(awardCode: string, recipientId: string) {
  const keys = useRef(new Map<string, string>())
  const k = `${awardCode}|${recipientId}`
  if (!keys.current.has(k)) keys.current.set(k, crypto.randomUUID())
  return {
    key: keys.current.get(k)!,
    /** Called once the grant lands, so the next one is a genuinely new request. */
    clear: () => keys.current.delete(k),
  }
}

/** What the award is worth, in the award's own terms. A symbolic award has no figure. */
function Worth({ g }: { g: Grantable }) {
  if (g.valueKind === 'money') return <span className="mono">{formatMoney(g.valueAmount)}</span>
  if (g.valueKind === 'points') return <span className="mono">{g.points ?? '—'} pts</span>
  // A thank-you must not need funding, so it must not show a rupee figure either.
  return <span className="dim">no money</span>
}

/** null means uncapped — not zero, and not unknown. Printing "0 left" here would be a lie. */
function BudgetLine({ g }: { g: Grantable }) {
  if (g.valueKind === 'symbolic') return <span className="dim">Costs nothing</span>
  if (g.budgetRemaining === null && g.awardsRemaining === null) return <span className="dim">No cap set</span>
  if (g.budgetRemaining !== null) return <span className="mono">{formatMoney(g.budgetRemaining)}</span>
  return (
    <span className="mono">
      {g.awardsRemaining} {g.awardsRemaining === 1 ? 'award' : 'awards'}
    </span>
  )
}

export function GiveRecognition() {
  const client = useClient()
  const can = useCan()
  const hasModule = useHasModule()
  const qc = useQueryClient()

  const [awardCode, setAwardCode] = useState('')
  const [recipientId, setRecipientId] = useState('')
  const [citation, setCitation] = useState('')

  const grantable = useQuery({
    queryKey: ['grantable'],
    queryFn: () => client.getGrantableAwards(),
    retry: false,
  })

  const people = useQuery({
    queryKey: ['employees', { status: 'active' }],
    queryFn: () => client.listEmployees({ status: 'active' }, { limit: 200 }),
    retry: false,
  })

  const selected = useMemo<Grantable | undefined>(
    () => grantable.data?.find((g) => g.awardCode === awardCode) ?? grantable.data?.[0],
    [grantable.data, awardCode],
  )

  // Keep the selection valid when the list arrives or changes underneath.
  useEffect(() => {
    if (selected && selected.awardCode !== awardCode) setAwardCode(selected.awardCode)
  }, [selected, awardCode])

  const idem = useIdempotencyKey(selected?.awardCode ?? '', recipientId)

  const give = useMutation({
    mutationFn: () =>
      client.grantAward({
        awardCode: selected!.awardCode,
        recipientEmployeeId: asEmployeeId(recipientId),
        citation,
        // budget_id omitted on purpose — the server resolves the pot.
        idempotencyKey: idem.key,
      }),
    onSuccess: (grant) => {
      idem.clear()
      setCitation('')
      qc.invalidateQueries({ queryKey: ['grantable'] })
      qc.invalidateQueries({ queryKey: ['approvals', 'inbox'] })
      void grant
    },
  })

  // A disabled module removes the feature entirely — absent, not greyed out.
  if (!hasModule('rewards')) return null
  if (!can('reward.grant')) return null

  if (grantable.isPending || people.isPending) {
    return (
      <div className="two" style={{ display: 'grid', gridTemplateColumns: '1fr minmax(260px, 320px)', gap: 24 }}>
        <SkeletonForm fields={3} />
        <SkeletonCard rows={4} />
      </div>
    )
  }

  if (grantable.isError) {
    return <ErrorState error={grantable.error} onRetry={() => grantable.refetch()} />
  }

  if (!grantable.data?.length) {
    return (
      <>
        <Empty
          title="There is nothing you can give right now"
          note={<BlockedOnAuth what="Awards you can give" />}
        >
          Awards you are allowed to give appear here, with what is left in the budget behind
          each one. An HR owner sets that up under rewards.
        </Empty>
      </>
    )
  }

  const g = selected!
  const recipients = people.data?.items ?? []
  const ready = !!g && !!recipientId && citation.trim().length > 0
  // Decided before the click, from the rule — not from what the server says afterwards.
  const label = g.requiresApproval ? 'Send for sign-off' : 'Give it now'
  const result = give.data

  return (
    <div className="two" style={{ display: 'grid', gridTemplateColumns: '1fr minmax(260px, 320px)', gap: 24 }}>
      <div>
        <label className="f">
          <span className="lb">Which award</span>
          <select value={g.awardCode} onChange={(e) => setAwardCode(e.target.value)}>
            {grantable.data.map((row) => (
              <option key={row.ruleId} value={row.awardCode}>
                {row.awardLabel} —{' '}
                {row.valueKind === 'money'
                  ? formatMoney(row.valueAmount)
                  : row.valueKind === 'points'
                    ? `${row.points ?? 0} points`
                    : 'no money'}
              </option>
            ))}
          </select>
        </label>

        <label className="f">
          <span className="lb">Who is it for</span>
          {recipients.length === 0 ? (
            <BlockedOnAuth what="The list of people" />
          ) : (
            <select value={recipientId} onChange={(e) => setRecipientId(e.target.value)}>
              <option value="">Choose someone</option>
              {recipients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          )}
        </label>

        <label className="f">
          <span className="lb">Why</span>
          <span className="hp">Printed on their certificate.</span>
          <textarea
            value={citation}
            onChange={(e) => setCitation(e.target.value)}
            placeholder="Rebuilt the deployment process this quarter and halved our release time."
          />
        </label>

        {give.isError && (
          <div style={{ marginBottom: 16 }}>
            <ErrorState error={give.error} onRetry={() => give.mutate()}>
              {/* The prototype's escape hatch, kept: when the money is the problem, offer
                  the award that needs none. */}
              {['budget_exhausted', 'no_budget', 'permission_denied'].includes(toAppError(give.error).code) &&
                grantable.data.some((r) => r.valueKind === 'symbolic') && (
                  <button
                    type="button"
                    className="btn ter"
                    onClick={() => setAwardCode(grantable.data!.find((r) => r.valueKind === 'symbolic')!.awardCode)}
                  >
                    Send a thank-you instead — no budget, no signature
                  </button>
                )}
            </ErrorState>
          </div>
        )}

        {result && (
          <div className={`msg ${result.status === 'pending_approval' ? 'm-info' : 'm-info'}`} role="status" style={{ marginBottom: 16 }}>
            <span className="ic" aria-hidden="true">
              ✓
            </span>
            <div>
              <div className="t">{result.status === 'pending_approval' ? 'Sent for sign-off' : 'Given'}</div>
              <div className="s">
                {result.status === 'pending_approval'
                  ? 'It is now waiting for a signature.'
                  : result.certificateId
                    ? 'They have been recognised, and their certificate is ready.'
                    : 'They have been recognised.'}
              </div>
              {/* The prototype sends the key and ignores the header, so a retried grant
                  looks like a fresh one. This says what actually happened. */}
              {result.replayed && (
                <div className="detail">This is the award you already gave, not a second one.</div>
              )}
            </div>
          </div>
        )}

        <button type="button" className="btn" disabled={!ready || give.isPending} onClick={() => give.mutate()}>
          {give.isPending ? 'Working…' : label}
        </button>
      </div>

      <div>
        <div className="card">
          <div className="dim" style={{ fontSize: 11, letterSpacing: 0.6, marginBottom: 16 }}>
            SUMMARY
          </div>
          <div className="spread" style={{ padding: '8px 0' }}>
            <span className="dim">Worth</span>
            <b>
              <Worth g={g} />
            </b>
          </div>
          <div className="spread" style={{ padding: '8px 0' }}>
            <span className="dim">Budget left</span>
            <b>
              <BudgetLine g={g} />
            </b>
          </div>
          <div className="spread" style={{ padding: '8px 0' }}>
            <span className="dim">Sign-off</span>
            <b>{g.requiresApproval ? 'Needed' : 'Not needed'}</b>
          </div>
          {g.maxPerPeriod !== null && (
            <div className="spread" style={{ padding: '8px 0' }}>
              <span className="dim">Your limit</span>
              <b className="mono">{g.maxPerPeriod} per period</b>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
