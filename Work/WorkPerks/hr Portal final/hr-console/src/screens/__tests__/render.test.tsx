/**
 * Screens render, and render honestly.
 *
 * These mount the real components against a stub client, so they prove what the build
 * cannot: that a screen with nothing to show renders its empty state rather than crashing,
 * and that a screen whose transport has no route says "not built yet" rather than "went
 * wrong".
 *
 * The stub returns exactly what the live database returns today — empty everything — so
 * these are the screens as they actually appear until Supabase auth is wired.
 */
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import type { ReactNode } from 'react'
import { ClientProvider } from '@/app/ClientProvider'
import { unsupported, type HrConsoleClient } from '@/contract/client'
import { emptyPage } from '@/contract/pagination'
import { GiveRecognition } from '../GiveRecognition'
import { Budgets } from '../Budgets'
import { Approvals } from '../Approvals'
import { People } from '../People'

/** What the live database returns for every caller today. */
const LIVE_EMPTY = {
  user: null,
  employee: null,
  client: null,
  permissions: [],
  roles: [],
  modules: { flexi: false, rewards: false, voucherify: false, approvals: false, hrms_sync: false, certificates: false, gyftr: false },
}

function stub(overrides: Partial<HrConsoleClient> = {}): HrConsoleClient {
  const base = {
    kind: 'rpc' as const,
    getMeContext: async () => LIVE_EMPTY,
    getGrantableAwards: async () => [],
    listEmployees: async () => emptyPage(),
    listApprovalInbox: async () => emptyPage(),
    listBudgets: async () => emptyPage(),
  }
  return new Proxy({ ...base, ...overrides } as HrConsoleClient, {
    get(t, p, r) {
      if (p in t) return Reflect.get(t, p, r)
      // Anything not stubbed behaves like the rpc adapter: it names the gap.
      return () => unsupported(String(p), 'No function covers this yet.')
    },
  })
}

function mount(ui: ReactNode, client: HrConsoleClient) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <ClientProvider client={client}>
        <MemoryRouter>{ui}</MemoryRouter>
      </ClientProvider>
    </QueryClientProvider>,
  )
}

describe('screens with nothing to show', () => {
  it('Give recognition renders its empty state, not fake awards', async () => {
    const client = stub({
      getMeContext: async () => ({ ...LIVE_EMPTY, permissions: ['reward.grant'], modules: { ...LIVE_EMPTY.modules, rewards: true } }),
    })
    mount(<GiveRecognition />, client)
    expect(await screen.findByText('There is nothing you can give right now')).toBeTruthy()
    // The honest reason, not a shrug.
    expect(screen.getByText(/will be empty until sign-in works/)).toBeTruthy()
  })

  it('Give recognition is absent entirely when the module is off', async () => {
    const { container } = mount(<GiveRecognition />, stub())
    // Absent, not greyed out — module_disabled is not permission_denied.
    await new Promise((r) => setTimeout(r, 10))
    expect(container.textContent).toBe('')
  })

  it('Budgets invites the first budget rather than shrugging', async () => {
    mount(<Budgets />, stub())
    expect(await screen.findByText('No budgets set')).toBeTruthy()
    expect(screen.getByText(/A budget decides how much a team or a manager can give away/)).toBeTruthy()
  })

  it('Approvals says nothing needs a signature', async () => {
    mount(<Approvals />, stub())
    expect(await screen.findByText('Nothing needs your signature')).toBeTruthy()
  })

  it('a screen whose route does not exist says "not built yet", not "went wrong"', async () => {
    const client = stub({
      listEmployees: () => unsupported('listEmployees', 'The hrms schema is not exposed to PostgREST.'),
    })
    mount(<People />, client)
    expect(await screen.findByText('Not built yet.')).toBeTruthy()
    // Never the generic failure copy.
    expect(screen.queryByText('Something went wrong')).toBeNull()
  })
})
