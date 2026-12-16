/**
 * Reports.
 *
 * Exports are asynchronous: POST returns 202 with a poll id, and `kind` is an enum —
 * wallet_ledger | reward_grants | enrolments | approvals. The prototype sends free-form
 * text, which no backend can dispatch on.
 *
 * The prototype computes coverage and tax figures in the browser. Those are report queries
 * over data the browser does not hold, so where the route does not exist this says so
 * rather than showing a number nobody can reproduce.
 */
import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useClient } from '@/app/ClientProvider'
import { EXPORT_KINDS, type ExportKind } from '@/contract/types'
import { Async } from '@/ui/Screen'
import { ErrorState } from '@/ui/ErrorState'
import { PageHead, Section } from '@/ui/Page'
import { SkeletonCard } from '@/ui/Loading'

const KIND_LABEL: Record<ExportKind, string> = {
  wallet_ledger: 'Wallet movements',
  reward_grants: 'Awards given',
  enrolments: 'Flexi enrolments',
  approvals: 'Sign-off history',
}

function Exports() {
  const client = useClient()
  const [kind, setKind] = useState<ExportKind>('reward_grants')
  const [periodKey, setPeriodKey] = useState('2026-Q3')
  const [jobId, setJobId] = useState<string | null>(null)

  const start = useMutation({
    mutationFn: () => client.startExport(kind, periodKey),
    onSuccess: (job) => setJobId(job.id),
  })

  // Polls until the file is ready. Stops as soon as it is, so a finished export costs nothing.
  const status = useQuery({
    queryKey: ['exports', jobId],
    queryFn: () => client.getExportStatus(jobId!),
    enabled: !!jobId,
    refetchInterval: (q) => {
      const s = q.state.data?.status
      return s === 'ready' || s === 'failed' ? false : 2000
    },
    retry: false,
  })

  return (
    <Section title="Take a copy away" note="prepared in the background">
      <div className="card">
        <div className="row" style={{ alignItems: 'flex-end', gap: 16 }}>
          <label className="f" style={{ marginBottom: 0, minWidth: 220 }}>
            <span className="lb">What</span>
            <select value={kind} onChange={(e) => setKind(e.target.value as ExportKind)}>
              {EXPORT_KINDS.map((k) => (
                <option key={k} value={k}>
                  {KIND_LABEL[k]}
                </option>
              ))}
            </select>
          </label>
          <label className="f" style={{ marginBottom: 0, width: 160 }}>
            <span className="lb">Period</span>
            <input value={periodKey} onChange={(e) => setPeriodKey(e.target.value)} placeholder="2026-Q3" />
          </label>
          <button type="button" className="btn" onClick={() => start.mutate()} disabled={start.isPending}>
            {start.isPending ? 'Working…' : 'Prepare it'}
          </button>
        </div>

        {start.isError && (
          <div style={{ marginTop: 16 }}>
            <ErrorState error={start.error} onRetry={() => start.mutate()} />
          </div>
        )}

        {jobId && status.data && (
          <div className="msg m-info" style={{ marginTop: 16 }} role="status">
            <span className="ic" aria-hidden="true">{status.data.status === 'ready' ? '✓' : '…'}</span>
            <div>
              <div className="t">
                {status.data.status === 'ready' ? 'Ready' : status.data.status === 'failed' ? 'It did not finish' : 'Being prepared'}
              </div>
              <div className="s">
                {status.data.status === 'ready' && status.data.url ? (
                  <a href={status.data.url}>Download it</a>
                ) : status.data.status === 'failed' ? (
                  'Nothing was produced. Try again, and tell us if it keeps failing.'
                ) : (
                  'This runs in the background — you can leave the page.'
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </Section>
  )
}

export function Reports() {
  const client = useClient()
  const periodKey = '2026-Q3'

  const rewards = useQuery({
    queryKey: ['reports', 'rewards', periodKey],
    queryFn: () => client.getRewardSummary(periodKey),
    retry: false,
  })

  return (
    <>
      <PageHead title="Reports" sub="July to September" />

      <Section title="Awards given">
        <Async query={rewards} loading={<SkeletonCard rows={4} />} isEmpty={() => false}>
          {(data) => (
            <div className="card">
              <pre style={{ margin: 0, overflowX: 'auto', fontSize: 12.5 }}>{JSON.stringify(data, null, 2)}</pre>
            </div>
          )}
        </Async>
      </Section>

      <Exports />
    </>
  )
}
