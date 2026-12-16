/**
 * Teams & levels.
 *
 * Departments are a TREE with a nullable parent_id. The prototype models a flat list and
 * renders exactly two levels by hand; anything three deep would silently vanish. This uses
 * treeify() and indents by real depth.
 *
 * Removing a team that still has people returns 409 department_not_empty with
 * {employee_count, child_count}, and both counts are shown — the shared error component
 * reads them from the catalogue's detail_keys.
 */
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCan, useClient } from '@/app/ClientProvider'
import { treeify } from '@/adapters/decode'
import { Async } from '@/ui/Screen'
import { Empty } from '@/ui/Empty'
import { ErrorState } from '@/ui/ErrorState'
import { DataTable, PageHead, Tabs } from '@/ui/Page'
import { SkeletonTable } from '@/ui/Loading'
import type { Band, Department, DepartmentNode } from '@/contract/types'

function flatten(nodes: readonly DepartmentNode[]): readonly DepartmentNode[] {
  return nodes.flatMap((n) => [n, ...flatten(n.children)])
}

function Teams() {
  const client = useClient()
  const can = useCan()
  const qc = useQueryClient()

  const departments = useQuery({
    queryKey: ['departments'],
    queryFn: () => client.listDepartments(),
    retry: false,
  })

  const remove = useMutation({
    mutationFn: (id: string) => client.deleteDepartment(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['departments'] }),
  })

  return (
    <>
      {remove.isError && (
        <div style={{ marginBottom: 16 }}>
          <ErrorState error={remove.error} />
        </div>
      )}

      <Async
        query={departments}
        loading={<SkeletonTable rows={6} columns={['56%', '24%', '20%']} />}
        isEmpty={(d) => d.length === 0}
        empty={
          <div className="card">
            <Empty
              title="No teams yet"
              {...(can('hr.config.write') ? { action: { label: 'Add the first team', onClick: () => {} } } : {})}
            >
              Teams decide how far an award can reach and which budget pays for it. Add your
              top-level teams first, then nest the ones that sit under them.
            </Empty>
          </div>
        }
      >
        {(rows: readonly Department[]) => {
          const nodes = flatten(treeify(rows))
          return (
            <>
              <DataTable<DepartmentNode>
                columns={[
                  {
                    key: 'name',
                    header: 'Team',
                    width: '56%',
                    render: (d) => (
                      // Indented by real depth, so a third level is visible rather than lost.
                      <span style={{ paddingLeft: d.depth * 24 }}>
                        <b>{d.name}</b>
                        <span className="dim mono" style={{ marginLeft: 8, fontSize: 12 }}>{d.code}</span>
                      </span>
                    ),
                  },
                  {
                    key: 'people',
                    header: 'People',
                    width: '24%',
                    numeric: true,
                    render: (d) => (d.employeeCount == null ? '—' : d.employeeCount),
                  },
                  {
                    key: 'act',
                    header: '',
                    width: '20%',
                    numeric: true,
                    render: (d) =>
                      can('hr.config.write') ? (
                        <button type="button" className="btn gh" onClick={() => remove.mutate(d.id)} disabled={remove.isPending}>
                          Remove
                        </button>
                      ) : null,
                  },
                ]}
                rows={nodes}
                rowKey={(d) => d.id}
              />
              <p className="dim" style={{ marginTop: 16, lineHeight: '20px', maxWidth: 640 }}>
                A team can only be removed once it's empty. Moving a team takes its budget with it.
              </p>
            </>
          )
        }}
      </Async>
    </>
  )
}

function Levels() {
  const client = useClient()
  const bands = useQuery({ queryKey: ['bands'], queryFn: () => client.listBands(), retry: false })

  return (
    <Async
      query={bands}
      loading={<SkeletonTable rows={5} columns={['16%', '20%', '44%', '20%']} />}
      isEmpty={(b) => b.length === 0}
      empty={
        <div className="card">
          <Empty title="No levels yet">
            Levels are the ladder an award reaches across — "a manager may reward at or below
            their own level" is a comparison between two of these. Leave a gap of ten between
            them so a new level can be slotted in later.
          </Empty>
        </div>
      }
    >
      {(rows: readonly Band[]) => {
        const sorted = [...rows].sort((a, b) => a.rank - b.rank)
        return (
          <DataTable<Band>
            columns={[
              { key: 'rank', header: 'Order', width: '16%', numeric: true, render: (b) => b.rank },
              { key: 'code', header: 'Code', width: '20%', render: (b) => <span className="mono">{b.code}</span> },
              { key: 'label', header: 'Level', width: '44%', render: (b) => <b>{b.label}</b> },
            ]}
            rows={sorted}
            rowKey={(b) => b.id}
          />
        )
      }}
    </Async>
  )
}

export function TeamsLevels() {
  const [tab, setTab] = useState<'teams' | 'levels'>('teams')
  return (
    <>
      <PageHead title="Teams & levels" sub="Both decide who each award can reach" />
      <Tabs tabs={[['teams', 'Teams'], ['levels', 'Levels']] as const} value={tab} onChange={setTab} />
      {tab === 'teams' ? <Teams /> : <Levels />}
    </>
  )
}
