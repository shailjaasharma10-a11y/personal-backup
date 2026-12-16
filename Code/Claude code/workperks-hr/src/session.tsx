import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { MeContext, Permission } from './types'
import { getContext } from './mock/api'
import { Loading } from './components/ui'

interface SessionValue extends MeContext {
  /** Gate UI on the permission, never on a role name — roles are data. */
  can: (p: Permission) => boolean
  theme: 'light' | 'dark'
  toggleTheme: () => void
}

const Ctx = createContext<SessionValue | null>(null)

export function useSession() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useSession must be used inside <SessionProvider>')
  return v
}

/** GET /api/me/context is the boot call — nothing renders before it lands. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [ctx, setCtx] = useState<MeContext | null>(null)
  const [theme, setTheme] = useState<'light' | 'dark'>(
    () => (localStorage.getItem('wp-theme') as 'light' | 'dark') ?? 'light',
  )

  useEffect(() => { getContext().then(setCtx) }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('wp-theme', theme)
  }, [theme])

  if (!ctx) {
    return (
      <div style={{ display: 'grid', placeItems: 'center', height: '100%' }}>
        <Loading label="Loading your workspace" />
      </div>
    )
  }

  return (
    <Ctx.Provider
      value={{
        ...ctx,
        can: (p) => ctx.permissions.includes(p),
        theme,
        toggleTheme: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')),
      }}
    >
      {children}
    </Ctx.Provider>
  )
}
