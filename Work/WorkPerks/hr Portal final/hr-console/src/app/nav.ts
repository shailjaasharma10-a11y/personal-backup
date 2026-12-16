/**
 * Navigation, gated twice.
 *
 * `module` — read from me_context() BEFORE rendering navigation. A disabled module removes
 *   its feature entirely: absent, not greyed out, not disabled. This is why module_disabled
 *   is a distinct code from permission_denied.
 * `permission` — from the server-expanded permissions[]. Never a role name.
 *
 * Group and item names are the prototype's, kept verbatim.
 */
import type { ModuleName } from '@/contract/types'

export interface NavItem {
  readonly to: string
  readonly label: string
  readonly permission?: string
  readonly module?: ModuleName
  /** Reads its count from the approvals inbox, so it counts only what awaits this user. */
  readonly badge?: 'approvals'
}

export interface NavGroup {
  readonly group: string
  readonly items: readonly NavItem[]
}

export const NAV: readonly NavGroup[] = [
  {
    group: 'Every day',
    items: [
      { to: '/', label: 'Home' },
      { to: '/waiting', label: 'Waiting for you', badge: 'approvals', module: 'approvals' },
      { to: '/give', label: 'Give recognition', permission: 'reward.grant', module: 'rewards' },
      { to: '/nominations', label: 'Nominations', module: 'rewards' },
    ],
  },
  {
    group: 'Your programme',
    items: [
      { to: '/awards', label: 'Kinds of award', module: 'rewards' },
      { to: '/budgets', label: 'Budgets', module: 'rewards' },
      { to: '/people', label: 'People' },
      { to: '/reports', label: 'Reports' },
    ],
  },
  {
    group: 'Setup',
    items: [
      { to: '/teams', label: 'Teams & levels', permission: 'hr.config.write' },
      { to: '/certificates', label: 'Certificates', permission: 'hr.config.write', module: 'certificates' },
      { to: '/requests', label: 'Sign-off requests' },
      { to: '/plan', label: 'Your plan' },
    ],
  },
]
