/**
 * Kinds of award.
 *
 * `value_kind` decides everything downstream, and the check constraint enforces coherence:
 * money implies value_amount, points implies points, symbolic implies neither. A symbolic
 * award never touches a budget or a wallet, so it shows no figure at all — a thank-you must
 * not look like it costs something.
 */
import { useQuery } from '@tanstack/react-query'
import { useCan, useClient } from '@/app/ClientProvider'
import { formatMoney } from '@/contract/money'
import type { AwardType, ValueKind } from '@/contract/types'
import { Async } from '@/ui/Screen'
import { Empty } from '@/ui/Empty'
import { DataTable, PageHead, Pill } from '@/ui/Page'
import { SkeletonTable } from '@/ui/Loading'

const KIND: Record<ValueKind, { label: string; tone: 'blue' | 'violet' | 'gray' }> = {
  money: { label: 'Money', tone: 'blue' },
  points: { label: 'Points', tone: 'violet' },
  symbolic: { label: 'No money', tone: 'gray' },
}

export function Awards() {
  const client = useClient()
  const can = useCan()

  const list = useQuery({
    queryKey: ['award-types'],
    queryFn: () => client.listAwardTypes({ limit: 100 }),
    retry: false,
  })

  return (
    <>
      <PageHead title="Kinds of award" sub="What each one is worth, and who has to sign it off" />
      <Async
        query={list}
        loading={<SkeletonTable rows={5} columns={['34%', '18%', '22%', '26%']} />}
        isEmpty={(p) => p.items.length === 0}
        empty={
          <div className="card">
            <Empty
              title="No kinds of award yet"
              {...(can('hr.config.write') ? { action: { label: 'Create the first one', onClick: () => {} } } : {})}
            >
              An award can be worth money, worth points, or worth neither — a thank-you needs
              no budget behind it. Create one and it becomes available to whoever your rules allow.
            </Empty>
          </div>
        }
      >
        {(page) => (
          <DataTable<AwardType>
            columns={[
              {
                key: 'label',
                header: 'Award',
                width: '34%',
                render: (a) => (
                  <>
                    <b>{a.label}</b>
                    <div className="dim mono" style={{ fontSize: 12 }}>{a.code}</div>
                  </>
                ),
              },
              { key: 'kind', header: 'Kind', width: '18%', render: (a) => <Pill tone={KIND[a.valueKind].tone}>{KIND[a.valueKind].label}</Pill> },
              {
                key: 'worth',
                header: 'Worth',
                width: '22%',
                numeric: true,
                render: (a) =>
                  a.valueKind === 'money' ? (
                    formatMoney(a.valueAmount)
                  ) : a.valueKind === 'points' ? (
                    `${a.points ?? 0} pts`
                  ) : (
                    // Symbolic. No figure, because there is no funding behind it.
                    <span className="dim">—</span>
                  ),
              },
              {
                key: 'nom',
                header: 'How it is given',
                width: '26%',
                render: (a) => (a.requiresNomination ? 'Nominated, then judged' : 'Given directly'),
              },
            ]}
            rows={page.items}
            rowKey={(a) => a.id}
          />
        )}
      </Async>
    </>
  )
}
