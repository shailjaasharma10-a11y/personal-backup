/**
 * Waiting for you.
 *
 * Reads GET /api/approvals/inbox — only what awaits THIS user. The prototype lists every
 * approval, so wired as-is an admin sees other people's queues and the badge counts them.
 *
 * The approver chain is walked server-side from manager_employee_id. There is no
 * client-side chain logic here, and no client-side guess at who is next.
 */
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useClient } from '@/app/ClientProvider'
import { Async } from '@/ui/Screen'
import { Empty } from '@/ui/Empty'
import { BlockedOnAuth } from '@/ui/Empty'
import { ErrorState } from '@/ui/ErrorState'
import { DataTable, PageHead, Pill, Section } from '@/ui/Page'
import { SkeletonCard } from '@/ui/Loading'
import type { Approval } from '@/contract/types'

function Decision({ approval, onDone }: { approval: Approval; onDone: () => void }) {
  const client = useClient()
  const qc = useQueryClient()
  const [reason, setReason] = useState('')
  const [rejecting, setRejecting] = useState(false)

  const done = () => {
    qc.invalidateQueries({ queryKey: ['approvals'] })
    onDone()
  }

  const approve = useMutation({ mutationFn: () => client.approve(approval.id), onSuccess: done })
  const reject = useMutation({ mutationFn: () => client.reject(approval.id, reason), onSuccess: done })

  const pending = approve.isPending || reject.isPending
  const error = approve.error ?? reject.error

  return (
    <div className="card">
      <div className="spread">
        <div>
          <div style={{ fontSize: 18, fontWeight: 500 }}>{approval.summary}</div>
          <div className="dim" style={{ marginTop: 4 }}>
            Asked for by {approval.requestedBy}
            {approval.ageDays != null && ` · waiting ${approval.ageDays} days`}
          </div>
        </div>
        <Pill tone="blue">Step {approval.currentStep}</Pill>
      </div>

      {approval.steps.filter((s) => s.status === 'approved').map((s) => (
        <div key={s.step} className="dim" style={{ marginTop: 12 }}>
          ✓ {s.actedBy ?? 'A colleague'} signed step {s.step}
          {s.note && ` · "${s.note}"`}
        </div>
      ))}

      {error && (
        <div style={{ marginTop: 16 }}>
          {/* stage_conflict lands here: someone else decided it while this was open. */}
          <ErrorState error={error} />
        </div>
      )}

      {rejecting ? (
        <div style={{ marginTop: 16 }}>
          <label className="f">
            <span className="lb">Why are you turning it down?</span>
            <span className="hp">They see this, so say what would change your mind.</span>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>
          <div className="row">
            <button type="button" className="btn" onClick={() => reject.mutate()} disabled={!reason.trim() || pending}>
              {reject.isPending ? 'Working…' : 'Turn it down'}
            </button>
            <button type="button" className="btn gh" onClick={() => setRejecting(false)} disabled={pending}>
              Keep it waiting
            </button>
          </div>
        </div>
      ) : (
        <div className="row" style={{ marginTop: 20 }}>
          <button type="button" className="btn" onClick={() => approve.mutate()} disabled={pending}>
            {approve.isPending ? 'Working…' : 'Approve'}
          </button>
          <button type="button" className="btn ter" onClick={() => setRejecting(true)} disabled={pending}>
            Turn it down
          </button>
          <span className="dim mono" style={{ marginLeft: 'auto', fontSize: 11 }}>
            Quote {approval.id} if you ask us about it
          </span>
        </div>
      )}
    </div>
  )
}

export function Approvals() {
  const client = useClient()
  const [selected, setSelected] = useState<string | null>(null)

  const inbox = useQuery({
    queryKey: ['approvals', 'inbox'],
    queryFn: () => client.listApprovalInbox({ limit: 50 }),
    retry: false,
  })

  return (
    <>
      <PageHead title="Waiting for you" sub="Oldest first" />
      <Async
        query={inbox}
        loading={<SkeletonCard rows={3} />}
        isEmpty={(p) => p.items.length === 0}
        empty={
          <div className="card">
            <Empty title="Nothing needs your signature" note={<BlockedOnAuth what="Your sign-off queue" />}>
              Awards that need a sign-off from you appear here, with what they cost and which
              budget they come out of. Managers send them when they give an award above their
              own limit.
            </Empty>
          </div>
        }
      >
        {(page) => {
          const current = page.items.find((a) => a.id === selected) ?? page.items[0]
          const rest = page.items.filter((a) => a.id !== current?.id)
          return (
            <>
              {current && <Decision approval={current} onDone={() => setSelected(null)} />}
              {rest.length > 0 && (
                <Section title="The rest of the queue">
                  <DataTable<Approval>
                    columns={[
                      { key: 'summary', header: 'Request', width: '52%', render: (a) => <b>{a.summary}</b> },
                      { key: 'from', header: 'From', width: '24%', render: (a) => a.requestedBy },
                      {
                        key: 'age',
                        header: 'Waiting',
                        width: '24%',
                        numeric: true,
                        render: (a) => (a.ageDays == null ? '—' : `${a.ageDays} days`),
                      },
                    ]}
                    rows={rest}
                    rowKey={(a) => a.id}
                    onRowClick={(a) => setSelected(a.id)}
                  />
                </Section>
              )}
            </>
          )
        }}
      </Async>
    </>
  )
}
