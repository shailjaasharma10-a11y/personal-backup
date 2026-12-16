/**
 * The client and the session, for the whole app.
 *
 * `can()` tests a permission string from me_context().permissions — expanded server-side so
 * client and server cannot disagree about what a role carries. Never gate on a role name;
 * `roles` is here for coarse grouping only.
 *
 * `hasModule()` reads the per-client toggles. A disabled module removes its feature
 * entirely — absent, not greyed out. That is why module_disabled is a distinct code from
 * permission_denied.
 */
import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { createClient, type HrConsoleClient } from '@/adapters'
import type { MeContext, ModuleName } from '@/contract/types'

interface ClientContextValue {
  readonly client: HrConsoleClient
  readonly session: UseQueryResult<MeContext>
  readonly me: MeContext | undefined
  readonly can: (permission: string) => boolean
  readonly hasModule: (module: ModuleName) => boolean
}

const Ctx = createContext<ClientContextValue | null>(null)

export function ClientProvider({ children, client }: { children: ReactNode; client?: HrConsoleClient }) {
  const resolved = useMemo(() => client ?? createClient(), [client])

  const session = useQuery({
    queryKey: ['me'],
    queryFn: () => resolved.getMeContext(),
    // The session drives navigation. Refetching it on every focus makes the nav flicker.
    staleTime: 5 * 60_000,
    retry: false,
  })

  const me = session.data

  const can = useCallback((permission: string) => !!me?.permissions.includes(permission), [me])

  const hasModule = useCallback((module: ModuleName) => !!me?.modules[module], [me])

  const value = useMemo<ClientContextValue>(
    () => ({ client: resolved, session, me, can, hasModule }),
    [resolved, session, me, can, hasModule],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

function useClientContext(): ClientContextValue {
  const v = useContext(Ctx)
  if (!v) throw new Error('useClient must be used inside <ClientProvider>.')
  return v
}

/** The only way a screen reaches a backend. */
export const useClient = (): HrConsoleClient => useClientContext().client

export const useSession = () => useClientContext().session

export const useMe = (): MeContext | undefined => useClientContext().me

/** Gate every affordance on this. */
export const useCan = () => useClientContext().can

export const useHasModule = () => useClientContext().hasModule

/**
 * Renders children only when the module is on. A disabled module leaves nothing behind —
 * no heading, no empty state, no disabled button.
 */
export function ModuleGate({ module, children }: { module: ModuleName; children: ReactNode }) {
  return useHasModule()(module) ? <>{children}</> : null
}

/** Same, for a permission. */
export function Can({ permission, children }: { permission: string; children: ReactNode }) {
  return useCan()(permission) ? <>{children}</> : null
}
