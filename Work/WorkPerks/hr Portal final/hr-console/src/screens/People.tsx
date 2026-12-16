/**
 * People.
 *
 * Two things the prototype gets wrong and this screen does not:
 *
 *   - It shows both ids. `hrms_employee_id` (ACME-44192) is the HRMS join key;
 *     `id` (EMP-8821) is internal and is what give_reward takes. They never share a field.
 *   - The edit form says plainly that PATCH writes local overrides only and HRMS wins on
 *     the next sync. Without that, people lose work silently.
 *
 * The list is cursor-paginated. Offsets drift when rows are inserted mid-scroll, which for
 * a list syncing nightly from an HRMS is not hypothetical.
 */
import { useState } from 'react'
import { useInfiniteQuery } from '@tanstack/react-query'
import { useCan, useClient } from '@/app/ClientProvider'
import { Async } from '@/ui/Screen'
import { Empty } from '@/ui/Empty'
import { BlockedOnAuth } from '@/ui/Empty'
import { DataTable, PageHead, Pill } from '@/ui/Page'
import { SkeletonTable } from '@/ui/Loading'
import { flattenPages, type Page } from '@/contract/pagination'
import type { Employee } from '@/contract/types'

export function People() {
  const client = useClient()
  const can = useCan()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<'active' | 'exited' | ''>('')

  const list = useInfiniteQuery({
    queryKey: ['employees', { q, status }],
    queryFn: ({ pageParam }) => client.listEmployees({ q: q || undefined, status: status || undefined }, { cursor: pageParam }),
    initialPageParam: null as string | null,
    getNextPageParam: (last: Page<Employee>) => last.nextCursor,
    retry: false,
  })

  const rows = flattenPages(list.data?.pages)

  return (
    <>
      <PageHead title="People" sub="From your HR system, checked every night" />

      <div className="row" style={{ marginBottom: 20 }}>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name"
          aria-label="Search people by name"
          style={{ maxWidth: 280, height: 40, padding: '0 12px', border: '1px solid var(--outline)', borderRadius: 8 }}
        />
        {([['', 'Everyone'], ['active', 'Here now'], ['exited', 'Left']] as const).map(([v, label]) => (
          <button
            key={v}
            type="button"
            onClick={() => setStatus(v)}
            className={status === v ? 'btn' : 'btn ter'}
            style={{ height: 36, padding: '0 16px' }}
          >
            {label}
          </button>
        ))}
      </div>

      <Async
        query={list}
        loading={<SkeletonTable rows={8} columns={['32%', '24%', '24%', '20%']} />}
        isEmpty={() => rows.length === 0}
        empty={
          <div className="card">
            {q ? (
              <Empty title="Nobody matches">Try another name.</Empty>
            ) : (
              <Empty
                title="No people yet"
                note={<BlockedOnAuth what="Your people list" />}
                {...(can('hr.config.write') ? { action: { label: 'Upload a list', onClick: () => {} } } : {})}
              >
                People arrive from your HR system every night. You can also upload a list to
                get started before that connection is set up.
              </Empty>
            )}
          </div>
        }
      >
        {() => (
          <>
            <DataTable<Employee>
              columns={[
                {
                  key: 'name',
                  header: 'Name',
                  width: '32%',
                  render: (e) => (
                    <>
                      <b>{e.name}</b>
                      <div className="dim" style={{ fontSize: 12.5 }}>{e.email}</div>
                    </>
                  ),
                },
                {
                  key: 'hrms',
                  header: 'HR system id',
                  width: '24%',
                  // The join key for a sync. Kept visibly apart from the internal id.
                  render: (e) => <span className="mono">{e.hrmsEmployeeId || '—'}</span>,
                },
                { key: 'id', header: 'Internal id', width: '24%', render: (e) => <span className="mono">{e.id}</span> },
                {
                  key: 'band',
                  header: 'Level',
                  width: '20%',
                  render: (e) =>
                    e.band ? <span className="mono">{e.band.code}</span> : <Pill tone="red">No level</Pill>,
                },
              ]}
              rows={rows}
              rowKey={(e) => e.id}
            />

            {list.hasNextPage && (
              <div className="row" style={{ marginTop: 16, justifyContent: 'center' }}>
                <button type="button" className="btn ter" onClick={() => void list.fetchNextPage()} disabled={list.isFetchingNextPage}>
                  {list.isFetchingNextPage ? 'Loading…' : 'Show more'}
                </button>
              </div>
            )}

            {can('hr.config.write') && (
              <p className="dim" style={{ marginTop: 16, lineHeight: '20px', maxWidth: 640 }}>
                Changes you make here are overwritten the next time your HR system syncs.
                Fix it there if you want it to stick.
              </p>
            )}
          </>
        )}
      </Async>
    </>
  )
}
