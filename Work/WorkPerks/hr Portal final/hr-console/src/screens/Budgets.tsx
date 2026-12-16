/**
 * Budgets.
 *
 * A budget is capped by `amount` and/or `awardCount`, either nullable, at least one set — a
 * manager budget is often "12 spot awards a quarter", not a rupee figure. The two kinds are
 * shown separately because a percentage of an award count and a percentage of a rupee
 * figure are not the same measure and should not share a column.
 *
 * `remaining: null` means uncapped. It is never rendered as zero.
 */
import { useQuery } from '@tanstack/react-query'
import { useCan, useClient } from '@/app/ClientProvider'
import { formatMoney, ratio, subMoney } from '@/contract/money'
import { Async } from '@/ui/Screen'
import { Empty } from '@/ui/Empty'
import { DataTable, Meter, PageHead, Pill, Section } from '@/ui/Page'
import { SkeletonTable } from '@/ui/Loading'
import type { Budget } from '@/contract/types'

const SCOPE: Record<string, string> = {
  client: 'Everyone',
  department: 'One team',
  manager: 'One manager',
}

/** Used share, only when both figures exist. Null when the budget is uncapped. */
function usedRatio(b: Budget): number | null {
  if (!b.amount || !b.remaining) return null
  return ratio(subMoney(b.amount, b.remaining), b.amount)
}

export function Budgets() {
  const client = useClient()
  const can = useCan()

  const budgets = useQuery({
    queryKey: ['budgets'],
    queryFn: () => client.listBudgets({}, { limit: 200 }),
    retry: false,
  })

  return (
    <>
      <PageHead title="Budgets" sub="A budget can never go under" />

      <Async
        query={budgets}
        loading={<SkeletonTable rows={5} columns={['34%', '24%', '24%', '18%']} />}
        isEmpty={(p) => p.items.length === 0}
        empty={
          <div className="card">
            <Empty
              title="No budgets set"
              {...(can('hr.config.write') ? { action: { label: 'Set the first budget', onClick: () => {} } } : {})}
            >
              A budget decides how much a team or a manager can give away, and over what
              period. Set one for the whole company first, then break it down where you need to.
            </Empty>
          </div>
        }
      >
        {(page) => {
          const money = page.items.filter((b) => b.amount !== null)
          const counted = page.items.filter((b) => b.amount === null && b.awardCount !== null)

          return (
            <>
              {money.length > 0 && (
                <Section title="Money budgets">
                  <DataTable<Budget>
                    columns={[
                      {
                        key: 'scope',
                        header: 'Budget',
                        width: '34%',
                        render: (b) => (
                          <>
                            <b>{b.scopeId ?? SCOPE[b.scope] ?? b.scope}</b>
                            <div className="dim" style={{ fontSize: 12.5 }}>{SCOPE[b.scope] ?? b.scope}</div>
                          </>
                        ),
                      },
                      { key: 'period', header: 'Period', width: '24%', render: (b) => <span className="mono">{b.periodKey}</span> },
                      {
                        key: 'left',
                        header: 'Left',
                        width: '24%',
                        numeric: true,
                        // null is uncapped, and says so rather than showing a figure.
                        render: (b) => (b.remaining === null ? <span className="dim">No cap</span> : formatMoney(b.remaining)),
                      },
                      {
                        key: 'used',
                        header: 'Used',
                        width: '18%',
                        numeric: true,
                        render: (b) => {
                          const r = usedRatio(b)
                          if (r === null) return <span className="dim">—</span>
                          const pct = Math.round(r * 100)
                          // Colour only when the number is itself the warning.
                          return pct > 90 ? <Pill tone="red">{pct}%</Pill> : <span className="mono">{pct}%</span>
                        },
                      },
                    ]}
                    rows={money}
                    rowKey={(b) => b.id}
                  />
                </Section>
              )}

              {counted.length > 0 && (
                <Section title="Award-count budgets" note="a number of awards rather than an amount">
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
                    {counted.map((b) => {
                      const total = b.awardCount ?? 0
                      const left = b.awardsRemaining
                      const used = left === null ? null : total - left
                      return (
                        <div className="card" key={b.id}>
                          <div className="spread">
                            <div style={{ fontWeight: 500 }}>{b.scopeId ?? SCOPE[b.scope]}</div>
                            <div className="mono" style={{ fontSize: 20 }}>
                              {used ?? '—'}
                              <span className="dim" style={{ fontSize: 14 }}> / {total}</span>
                            </div>
                          </div>
                          <div style={{ marginTop: 14 }}>
                            <Meter
                              value={used === null || total === 0 ? 0 : used / total}
                              tone={left !== null && left <= 1 ? 'bad' : 'neutral'}
                            />
                          </div>
                          <p className="dim" style={{ marginTop: 10, fontSize: 12.5 }}>
                            {left === null ? 'No cap set' : `${left} left this period`}
                          </p>
                        </div>
                      )
                    })}
                  </div>
                </Section>
              )}
            </>
          )
        }}
      </Async>
    </>
  )
}
