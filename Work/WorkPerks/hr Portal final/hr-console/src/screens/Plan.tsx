/**
 * Your plan.
 *
 * Modules are per-client toggles and any mix is valid. This screen only reports them — it
 * is the one place a switched-off module is visible at all, because everywhere else the
 * feature is simply absent.
 */
import { useQuery } from '@tanstack/react-query'
import { useClient } from '@/app/ClientProvider'
import type { ModuleName, Modules } from '@/contract/types'
import { Async } from '@/ui/Screen'
import { PageHead, Pill } from '@/ui/Page'
import { SkeletonCard } from '@/ui/Loading'

const COPY: Record<ModuleName, { name: string; detail: string }> = {
  rewards: { name: 'Recognition', detail: 'Awards, nominations, certificates and budgets' },
  flexi: { name: 'Flexible benefits', detail: 'Letting people choose how their allowance is spent' },
  voucherify: { name: 'Vouchers', detail: 'Gift vouchers from outside brands' },
  approvals: { name: 'Sign-offs', detail: 'Sending awards and purchases for approval' },
  hrms_sync: { name: 'HR system sync', detail: 'Your people list, refreshed every night' },
  certificates: { name: 'Certificates', detail: 'A printable record of every award given' },
  gyftr: { name: 'Gyftr catalogue', detail: 'The external brand catalogue' },
}

export function Plan() {
  const client = useClient()
  const modules = useQuery({ queryKey: ['modules'], queryFn: () => client.getModules(), retry: false })

  return (
    <>
      <PageHead title="Your plan" sub="Changing this is a conversation with us, not a switch" />
      <Async query={modules} loading={<SkeletonCard rows={6} />} isEmpty={() => false}>
        {(m: Modules) => (
          <div style={{ border: '1px solid var(--outline-var)', borderRadius: 12, background: 'var(--surface)', overflow: 'hidden' }}>
            {(Object.keys(COPY) as ModuleName[]).map((k) => (
              <div key={k} className="spread" style={{ padding: '16px', borderBottom: '1px solid var(--outline-var)', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 500 }}>{COPY[k].name}</div>
                  <div className="dim" style={{ fontSize: 12.5 }}>{COPY[k].detail}</div>
                </div>
                {m[k] ? <Pill tone="green">Included</Pill> : <Pill tone="gray">Not included</Pill>}
              </div>
            ))}
          </div>
        )}
      </Async>
      <p className="dim" style={{ marginTop: 16, lineHeight: '20px', maxWidth: 640 }}>
        Turning something off never loses your data — it simply disappears from the menu
        until it comes back.
      </p>
    </>
  )
}
