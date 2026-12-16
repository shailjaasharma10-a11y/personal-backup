import { useEffect, useState } from 'react'
import { NavLink, useLocation, Outlet } from 'react-router-dom'
import { useSession } from '../session'
import { Icon } from './ui'
import { getApprovalInbox } from '../mock/api'
import { initials } from '../lib/format'

interface NavEntry {
  to: string
  label: string
  icon: string
  /** Hidden entirely when the module is off — absence, not a disabled state. */
  module?: 'flexi' | 'rewards' | 'voucherify'
  badge?: 'approvals'
  /** True for surfaces the artifact never drew but the API exposes. */
  unmapped?: boolean
}

const ARTIFACT_MODULES: NavEntry[] = [
  { to: '/', label: 'Dashboard', icon: 'space_dashboard' },
  { to: '/programme', label: 'Programme configuration', icon: 'tune', module: 'rewards' },
  { to: '/rewards', label: 'Rewards & approvals', icon: 'approval', module: 'rewards', badge: 'approvals' },
  { to: '/wallet', label: 'Wallet', icon: 'account_balance_wallet' },
  { to: '/catalogue', label: 'Catalogue configuration', icon: 'storefront' },
  { to: '/budgets', label: 'Budgets', icon: 'savings', module: 'rewards' },
  { to: '/recognition', label: 'Recognition wall', icon: 'campaign' },
  { to: '/certificates', label: 'Certificates & templates', icon: 'workspace_premium' },
  { to: '/payroll', label: 'Payroll & integrations', icon: 'sync_alt' },
  { to: '/reports', label: 'Reports', icon: 'monitoring' },
  { to: '/day-to-day', label: 'HR day-to-day', icon: 'task_alt', badge: 'approvals' },
]

const BACKEND_ONLY: NavEntry[] = [
  { to: '/employees', label: 'Employees', icon: 'groups', unmapped: true },
  { to: '/organisation', label: 'Departments & bands', icon: 'account_tree', unmapped: true },
  { to: '/flexi', label: 'Flexi plans', icon: 'donut_small', module: 'flexi', unmapped: true },
  { to: '/settings', label: 'Company settings', icon: 'settings', unmapped: true },
]

export function Shell() {
  const { user, client, modules, theme, toggleTheme } = useSession()
  const location = useLocation()
  const [pending, setPending] = useState(0)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    getApprovalInbox().then((rows) => setPending(rows.length))
  }, [location.pathname])

  const visible = (e: NavEntry) => !e.module || modules[e.module]

  const renderItem = (e: NavEntry) => (
    <NavLink
      key={e.to}
      to={e.to}
      end={e.to === '/'}
      className={({ isActive }) => `nav-item${isActive ? ' active' : ''}${e.unmapped ? ' gap-item' : ''}`}
    >
      <Icon name={e.icon} size={24} />
      <span className="label">{e.label}</span>
      {e.badge === 'approvals' && pending > 0 && <span className="badge alert">{pending}</span>}
    </NavLink>
  )

  const title =
    [...ARTIFACT_MODULES, ...BACKEND_ONLY].find((m) =>
      m.to === '/' ? location.pathname === '/' : location.pathname.startsWith(m.to),
    )?.label ?? 'WorkPerks'

  return (
    <div className="shell">
      <nav className="nav-drawer" aria-label="Main">
        <div className="nav-brand">
          <div className="nav-brand-mark">
            <Icon name="redeem" size={22} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="t-title-m" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {client.name}
            </div>
            <div className="t-body-s dim">WorkPerks HR</div>
          </div>
        </div>

        {ARTIFACT_MODULES.filter(visible).map(renderItem)}

        <div className="nav-section" title="Documented in the API reference, absent from the frontend artifact">
          Backend has these — artifact does not
        </div>
        {BACKEND_ONLY.filter(visible).map(renderItem)}

        <div style={{ flex: 1, minHeight: 24 }} />

        <div className="nav-item" style={{ cursor: 'default' }}>
          <div className="avatar">{initials(user.name)}</div>
          <div className="label" style={{ minWidth: 0 }}>
            <div className="t-label-l" style={{ color: 'var(--md-sys-color-on-surface)' }}>{user.name}</div>
            <div className="t-body-s dim" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user.email}
            </div>
          </div>
        </div>
      </nav>

      <main className="pane" onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 8)}>
        <header className={`top-bar${scrolled ? ' scrolled' : ''}`}>
          <h2 className="t-title-l">{title}</h2>
          <div className="spacer" />
          <span className="chip neutral" title="Client scope is resolved server-side from the session cookie">
            <Icon name="shield" size={14} />
            {client.id}
          </span>
          <md-icon-button onClick={toggleTheme} aria-label="Toggle theme">
            <md-icon>{theme === 'light' ? 'dark_mode' : 'light_mode'}</md-icon>
          </md-icon-button>
        </header>
        <div className="page-body">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
