/**
 * Nominations.
 *
 * Deciding `won` issues the grant, which issues the certificate — one call, server-side.
 * The screen does not issue a grant of its own afterwards, and does not pick a budget to
 * pay for it.
 *
 * An action keeps its name through the flow: "Award it" produces "Awarded", not "Granted".
 */
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useClient } from '@/app/ClientProvider'
import { Async } from '@/ui/Screen'
import { Empty } from '@/ui/Empty'
import { BlockedOnAuth } from '@/ui/Empty'
import { ErrorState } from '@/ui/ErrorState'
import { PageHead, Pill } from '@/ui/Page'
import { SkeletonCard } from '@/ui/Loading'
import type { Nomination, NominationOutcome } from '@/contract/types'

const OUTCOME: Record<string, { label: string; tone: 'green' | 'blue' | 'gray' | 'amber' }> = {
  won: { label: 'Won', tone: 'green' },
  shortlisted: { label: 'Shortlisted', tone: 'blue' },
  rejected: { label: 'Set aside', tone: 'gray' },
}

function Row({ nomination }: { nomination: Nomination }) {
  const client = useClient()
  const qc = useQueryClient()
  const [decided, setDecided] = useState<NominationOutcome | null>(null)

  const decide = useMutation({
    mutationFn: (outcome: NominationOutcome) => client.decideNomination(nomination.id, outcome),
    onSuccess: (_, outcome) => {
      setDecided(outcome)
      qc.invalidateQueries({ queryKey: ['nominations'] })
      // Deciding `won` issued a grant and a certificate, so both lists moved.
      if (outcome === 'won') {
        qc.invalidateQueries({ queryKey: ['grants'] })
        qc.invalidateQueries({ queryKey: ['certificates'] })
      }
    },
  })

  const settled = nomination.outcome ?? decided
  const badge = settled ? OUTCOME[settled] : null

  return (
    <div className="card" style={{ marginBottom: 12 }}>
      <div className="spread">
        <div style={{ minWidth: 0 }}>
          <div className="row" style={{ gap: 10 }}>
            <b>{nomination.nomineeEmployeeId}</b>
            {badge ? <Pill tone={badge.tone}>{badge.label}</Pill> : <Pill tone="amber">New</Pill>}
          </div>
          <p style={{ marginTop: 10, marginBottom: 0, lineHeight: '20px' }}>{nomination.justification}</p>
        </div>

        {!settled && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 150, flex: 'none' }}>
            <button type="button" className="btn" onClick={() => decide.mutate('won')} disabled={decide.isPending}>
              Award it
            </button>
            <button type="button" className="btn ter" onClick={() => decide.mutate('shortlisted')} disabled={decide.isPending}>
              Shortlist
            </button>
            <button type="button" className="btn gh" onClick={() => decide.mutate('rejected')} disabled={decide.isPending}>
              Set aside
            </button>
          </div>
        )}
      </div>

      {decide.isError && (
        <div style={{ marginTop: 16 }}>
          {/* budget_exhausted here means nothing was saved and the nomination stays open. */}
          <ErrorState error={decide.error} />
        </div>
      )}

      {decided === 'won' && (
        <div className="msg m-info" role="status" style={{ marginTop: 16 }}>
          <span className="ic" aria-hidden="true">✓</span>
          <div>
            <div className="t">Awarded</div>
            <div className="s">They have the award and their certificate is ready.</div>
          </div>
        </div>
      )}
    </div>
  )
}

export function Nominations() {
  const client = useClient()
  const list = useQuery({
    queryKey: ['nominations'],
    queryFn: () => client.listNominations({}, { limit: 50 }),
    retry: false,
  })

  return (
    <>
      <PageHead title="Nominations" sub="Put forward by colleagues, decided by you" />
      <Async
        query={list}
        loading={<SkeletonCard rows={3} />}
        isEmpty={(p) => p.items.length === 0}
        empty={
          <div className="card">
            <Empty title="Nobody has been put forward yet" note={<BlockedOnAuth what="Nominations" />}>
              Nominations for awards that need one — employee of the month, say — collect here
              until you decide. Awarding one issues the certificate at the same time.
            </Empty>
          </div>
        }
      >
        {(page) => (
          <>
            {page.items.map((n) => (
              <Row key={n.id} nomination={n} />
            ))}
          </>
        )}
      </Async>
    </>
  )
}
