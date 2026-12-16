/**
 * The shell. Navigation is built after me_context() lands, because a module toggle decides
 * whether an item exists at all — rendering first and hiding later would flash a feature the
 * client has not bought.
 */
import { NavLink, Outlet } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useCan, useClient, useHasModule, useMe, useSession } from './ClientProvider'
import { NAV, type NavItem } from './nav'
import { ErrorState } from '@/ui/ErrorState'
import { SkeletonLine } from '@/ui/Loading'
import { toAppError } from '@/ui/ErrorState'
import { isGap } from '@/contract/errors'

function ApprovalBadge() {
  const client = useClient()
  // The count comes from the inbox — what awaits THIS user — not from a list of everything.
  const q = useQuery({
    queryKey: ['approvals', 'inbox', 'badge'],
    queryFn: () => client.listApprovalInbox({ limit: 200 }),
    retry: false,
  })
  if (q.isError || q.isPending) return null
  const n = q.data.items.length
  if (!n) return null
  return (
    <span
      className="mono"
      style={{ marginLeft: 'auto', fontSize: 11, background: 'var(--primary-container)', color: 'var(--on-primary-container)', borderRadius: 10, padding: '1px 7px' }}
    >
      {n}
      {q.data.hasMore ? '+' : ''}
    </span>
  )
}

function Item({ item }: { item: NavItem }) {
  return (
    <NavLink
      to={item.to}
      end={item.to === '/'}
      style={({ isActive }) => ({
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '9px 16px',
        borderRadius: 20,
        textDecoration: 'none',
        fontWeight: isActive ? 500 : 400,
        color: isActive ? 'var(--on-secondary-container)' : 'var(--on-surface-var)',
        background: isActive ? 'var(--secondary-container)' : 'transparent',
      })}
    >
      {item.label}
      {item.badge === 'approvals' && <ApprovalBadge />}
    </NavLink>
  )
}

export function AppShell() {
  const session = useSession()
  const me = useMe()
  const can = useCan()
  const hasModule = useHasModule()

  if (session.isPending) {
    return (
      <div style={{ padding: 32, maxWidth: 320 }}>
        <SkeletonLine width="60%" height={20} />
        <SkeletonLine width="90%" />
        <SkeletonLine width="75%" />
      </div>
    )
  }

  if (session.isError) {
    const e = toAppError(session.error)
    return (
      <div style={{ padding: 32, maxWidth: 640, margin: '0 auto' }}>
        {isGap(e) ? (
          <div className="blocked">
            <b>Not built yet.</b> {e.message}
          </div>
        ) : (
          <ErrorState error={session.error} onRetry={() => void session.refetch()} />
        )}
      </div>
    )
  }

  const groups = NAV.map((g) => ({
    ...g,
    items: g.items.filter(
      (i) => (!i.module || hasModule(i.module)) && (!i.permission || can(i.permission)),
    ),
  })).filter((g) => g.items.length > 0)

  return (
    <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'flex-start' }}>
      <nav
        aria-label="Sections"
        style={{
          width: 'var(--rail)',
          flex: 'none',
          padding: '24px 12px',
          position: 'sticky',
          top: 0,
          maxHeight: '100vh',
          overflowY: 'auto',
        }}
      >
        <div style={{ padding: '0 16px 20px' }}>
          <div style={{ fontWeight: 500 }}>{me?.client?.name ?? 'Recognition'}</div>
          {me?.user?.name && <div className="dim" style={{ fontSize: 12.5 }}>{me.user.name}</div>}
        </div>
        {groups.map((g) => (
          <div key={g.group} style={{ marginBottom: 20 }}>
            <div className="dim" style={{ fontSize: 11, letterSpacing: 0.6, padding: '0 16px 8px', textTransform: 'uppercase' }}>
              {g.group}
            </div>
            {g.items.map((i) => (
              <Item key={i.to} item={i} />
            ))}
          </div>
        ))}
        {groups.length === 0 && (
          <p className="dim" style={{ padding: '0 16px', lineHeight: '20px' }}>
            Nothing is switched on for this account yet.
          </p>
        )}
      </nav>

      <main style={{ flex: 1, minWidth: 0, padding: '32px 24px', maxWidth: 1080 }}>
        <Outlet />
      </main>
    </div>
  )
}
