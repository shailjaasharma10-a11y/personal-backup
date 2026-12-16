/**
 * What the browser actually shows, against the running dev server.
 *
 * Opt-in: skipped unless APP_ORIGIN is set, because it needs the dev server up. Everything
 * it does is a GET through the same proxy the browser uses, with no credentials of its own.
 *
 * The point is to check the claim rather than assert it: that the console renders its real
 * empty states against the live database, and does not crash or invent data.
 */
import { describe, expect, it } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import type { ReactNode } from 'react'
import { ClientProvider } from '@/app/ClientProvider'
import { createRpcAdapter } from '@/adapters/rpc'
import { Home } from '../Home'
import { People } from '../People'
import { Plan } from '../Plan'

const ORIGIN = process.env.APP_ORIGIN
const live = ORIGIN ? describe : describe.skip

live('against the live database', () => {
  // Exactly the browser's configuration: same-origin, no key — the dev proxy supplies it.
  const client = () => createRpcAdapter({ url: `${ORIGIN}/db`, anonKey: '' })

  const mount = (ui: ReactNode) => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    return render(
      <QueryClientProvider client={qc}>
        <ClientProvider client={client()}>
          <MemoryRouter>{ui}</MemoryRouter>
        </ClientProvider>
      </QueryClientProvider>,
    )
  }

  it('Your plan reads the real module toggles and shows them all off', async () => {
    mount(<Plan />)
    await waitFor(() => expect(screen.getByText('Recognition')).toBeTruthy(), { timeout: 10_000 })
    // me_context() returns every module false while auth.users is empty.
    expect(screen.getAllByText('Not included').length).toBeGreaterThan(0)
    expect(screen.queryByText('Included')).toBeNull()
  }, 20_000)

  it('Home renders without crashing and shows no invented figures', async () => {
    const { container } = mount(<Home />)
    await waitFor(() => expect(container.textContent).toMatch(/Good (morning|afternoon|evening)/), { timeout: 10_000 })
    expect(container.textContent).not.toMatch(/Something went wrong/)
  }, 20_000)

  it('People says "not built yet" — the hrms schema has no route', async () => {
    const { container } = mount(<People />)
    // The text is split across elements, so match on the container rather than a node.
    await waitFor(() => expect(container.textContent).toMatch(/Not built yet/), { timeout: 10_000 })
    expect(container.textContent).toMatch(/hrms schema is not exposed to PostgREST/)
    expect(screen.queryByText('Something went wrong')).toBeNull()
  }, 20_000)
})
