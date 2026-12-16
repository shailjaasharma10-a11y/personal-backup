/**
 * Failure scenarios, dev only.
 *
 * The prototype has seven togglable ones and they are how the team demos a failure state
 * without breaking a real environment. Kept, with one difference: these wrap the client
 * rather than living inside a mock server, so they exercise the real adapter, the real
 * normalisation and the real components — only the response is substituted.
 *
 * Tree-shaken out of a production build: nothing imports this unless VITE_DEV_PANEL is on.
 */
import type { HrConsoleClient } from '@/contract/client'
import { AppErrorException, domainError } from '@/contract/errors'
import type { MeContext } from '@/contract/types'

export interface Scenario {
  readonly key: string
  /** The prototype's own labels, kept verbatim. */
  readonly label: string
}

export const SCENARIOS: readonly Scenario[] = [
  { key: 'rewardsOff', label: 'Recognition isn’t in the plan' },
  { key: 'syncFailed', label: 'People list has stopped updating' },
  { key: 'forceBudgetExhausted', label: 'Budgets have run dry' },
  { key: 'forceStageConflict', label: 'A colleague got there first' },
  { key: 'forceServerError', label: 'Something breaks at our end' },
  { key: 'rateLimited', label: 'Too many changes at once' },
  { key: 'readOnlyUser', label: 'Signed in with read-only access' },
]

export type ScenarioState = Record<string, boolean>

const STORAGE_KEY = 'hr-console.scenarios'

export function loadScenarios(): ScenarioState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as ScenarioState) : {}
  } catch {
    return {}
  }
}

export function saveScenarios(state: ScenarioState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* a private window, or storage is blocked. The panel still works for this session. */
  }
}

const fail = (code: string, details: Record<string, unknown> = {}): never => {
  throw new AppErrorException(domainError(code, details))
}

/**
 * Wraps a real client. Scenarios that describe a *transport* failure hit every method;
 * scenarios that describe one domain outcome hit only the calls that can produce it.
 */
export function withScenarios(client: HrConsoleClient, get: () => ScenarioState): HrConsoleClient {
  const on = (k: string) => !!get()[k]

  const guardAll = () => {
    if (on('forceServerError')) fail('internal', { ref: 'REF-DEMO' })
    if (on('rateLimited')) fail('rate_limited', { retry_after: 18 })
  }

  return new Proxy(client, {
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver)
      if (typeof value !== 'function') return value

      return async (...args: unknown[]) => {
        guardAll()

        if (prop === 'getMeContext') {
          const me = (await (value as (...a: unknown[]) => Promise<MeContext>).apply(target, args)) as MeContext
          return {
            ...me,
            // A module toggled off removes the feature entirely — the nav has nothing to hide.
            modules: { ...me.modules, rewards: on('rewardsOff') ? false : me.modules.rewards },
            permissions: on('readOnlyUser') ? me.permissions.filter((p) => p.endsWith('.read')) : me.permissions,
          }
        }

        if (prop === 'grantAward' && on('forceBudgetExhausted')) {
          // Rupees, because that is what the backend sends. The adapter converts; this
          // stands in for the adapter's input, so it must look like the wire.
          fail('budget_exhausted', { budget_id: 'BDG-ENG-Q3', remaining: 1200.0, required: 2500.0 })
        }

        if ((prop === 'approve' || prop === 'reject' || prop === 'decideNomination') && on('forceStageConflict')) {
          fail('stage_conflict', { current_stage: 'approved', submitted_at: '2026-08-30T09:12:00Z' })
        }

        if (prop === 'listEmployees' && on('syncFailed')) {
          fail('internal', { ref: 'SYNC-TIMEOUT' })
        }

        return (value as (...a: unknown[]) => unknown).apply(target, args)
      }
    },
  })
}
