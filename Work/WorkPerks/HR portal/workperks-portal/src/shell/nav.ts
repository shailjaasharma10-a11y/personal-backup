import {
  Dashboard,
  TaskApproved,
  Trophy,
  Money,
  UserMultiple,
  Receipt,
  ChartLineData,
  Settings,
} from '@carbon/icons-react';
import type { ComponentType } from 'react';

/**
 * Four roles, taken from the access model the spec implies but never defines.
 * Navigation is filtered by role — a finance viewer sees three items, not eight
 * with five permission errors.
 */
export type Role = 'hr-admin' | 'approver' | 'hr-lead' | 'finance-viewer';

export const ROLE_LABELS: Record<Role, string> = {
  'hr-admin': 'HR administrator',
  approver: 'Approver',
  'hr-lead': 'HR lead',
  'finance-viewer': 'Finance viewer',
};

export type Destination = {
  id: string;
  label: string;
  path: string;
  icon: ComponentType<{ size?: number }>;
  /** How often this destination is opened — the axis the structure is built on. */
  cadence: 'Daily' | 'Weekly' | 'Monthly' | 'On demand' | 'Rarely';
  roles: Role[];
};

const ALL: Role[] = ['hr-admin', 'approver', 'hr-lead', 'finance-viewer'];
const HR: Role[] = ['hr-admin', 'hr-lead'];

export const DESTINATIONS: Destination[] = [
  {
    id: 'home',
    label: 'Home',
    path: '/',
    icon: Dashboard,
    cadence: 'Daily',
    roles: ALL,
  },
  {
    id: 'approvals',
    label: 'Approvals',
    path: '/approvals',
    icon: TaskApproved,
    cadence: 'Daily',
    roles: ['hr-admin', 'approver', 'hr-lead'],
  },
  {
    id: 'recognition',
    label: 'Recognition',
    path: '/recognition',
    icon: Trophy,
    cadence: 'Weekly',
    roles: HR,
  },
  {
    id: 'budgets',
    label: 'Budgets',
    path: '/budgets',
    icon: Money,
    cadence: 'Weekly',
    roles: ['hr-admin', 'hr-lead', 'finance-viewer'],
  },
  {
    id: 'people',
    label: 'People',
    path: '/people',
    icon: UserMultiple,
    cadence: 'On demand',
    roles: HR,
  },
  {
    id: 'payroll',
    label: 'Payroll',
    path: '/payroll',
    icon: Receipt,
    cadence: 'Monthly',
    roles: ['hr-admin', 'hr-lead', 'finance-viewer'],
  },
  {
    id: 'reports',
    label: 'Reports',
    path: '/reports',
    icon: ChartLineData,
    cadence: 'Weekly',
    roles: ['hr-admin', 'hr-lead', 'finance-viewer'],
  },
  {
    id: 'setup',
    label: 'Setup',
    path: '/setup',
    icon: Settings,
    cadence: 'Rarely',
    roles: ['hr-lead'],
  },
];

export const visibleTo = (role: Role) =>
  DESTINATIONS.filter((d) => d.roles.includes(role));
