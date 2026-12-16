/**
 * Home.
 *
 * Every figure here is server-computed. The prototype derives coverage, budget percentages
 * and the lapse total in the browser from its in-memory store; those are report queries and
 * belong in the backend, so where the route does not exist the panel says so rather than
 * inventing a number.
 */
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useClient, useHasModule, useMe } from '@/app/ClientProvider'
import { Async } from '@/ui/Screen'
import { Empty } from '@/ui/Empty'
import { PageHead, Section, Stat } from '@/ui/Page'
import { SkeletonMetrics, SkeletonTable } from '@/ui/Loading'
import { DataTable } from '@/ui/Page'
import type { Approval } from '@/contract/types'

function greeting(d: Date): string {
  const h = d.getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

const DATE_FMT = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })

export function Home() {
  const client = useClient()
  const me = useMe()
  const hasModule = useHasModule()
  const now = new Date()

  const inbox = useQuery({
    queryKey: ['approvals', 'inbox'],
    queryFn: () => client.listApprovalInbox({ limit: 50 }),
    retry: false,
  })

  const first = me?.user?.name?.split(' ')[0]

  return (
    <>
      <PageHead
        title={first ? `${greeting(now)}, ${first}` : greeting(now)}
        sub={DATE_FMT.format(now)}
        actions={
          <>
            {hasModule('rewards') && (
              <Link className="btn" to="/give" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
                Recognise someone
              </Link>
            )}
            <Link className="btn ter" to="/reports" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
              Reports
            </Link>
          </>
        }
      />

      <Async
        query={inbox}
        loading={<SkeletonMetrics count={1} />}
        isEmpty={() => false}
      >
        {(page) => {
          const oldest = page.items.reduce<number | null>((m, a) => (a.ageDays == null ? m : Math.max(m ?? 0, a.ageDays)), null)
          return (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
              <Stat
                label="Waiting for you"
                value={page.items.length + (page.hasMore ? '+' : '')}
                caption={page.items.length === 0 ? 'All clear' : oldest != null ? `Oldest ${oldest} days` : undefined}
                tone={page.items.length === 0 ? 'good' : page.items.length >= 4 ? 'bad' : undefined}
              />
            </div>
          )
        }}
      </Async>

      <Section title="Waiting for you" note="oldest first">
        <Async
          query={inbox}
          loading={<SkeletonTable rows={4} columns={['52%', '28%', '20%']} />}
          isEmpty={(p) => p.items.length === 0}
          empty={
            <div className="card">
              <Empty title="Nothing needs your signature">
                Awards that need a sign-off from you appear here, oldest first, with the
                budget they would come out of.
              </Empty>
            </div>
          }
        >
          {(page) => (
            <DataTable<Approval>
              columns={[
                { key: 'summary', header: 'Request', width: '52%', render: (a) => <b>{a.summary}</b> },
                { key: 'from', header: 'From', width: '28%', render: (a) => a.requestedBy },
                {
                  key: 'age',
                  header: 'Waiting',
                  width: '20%',
                  numeric: true,
                  render: (a) => (a.ageDays == null ? '—' : `${a.ageDays} days`),
                },
              ]}
              rows={page.items}
              rowKey={(a) => a.id}
            />
          )}
        </Async>
      </Section>
    </>
  )
}
