import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { createClient } from '@/adapters'
import { ClientProvider } from '@/app/ClientProvider'
import { ConfigError } from '@/app/ConfigError'
import { AppShell } from '@/app/AppShell'
import { RequireSession } from '@/app/RequireSession'
import { Home } from '@/screens/Home'
import { People } from '@/screens/People'
import { TeamsLevels } from '@/screens/TeamsLevels'
import { Budgets } from '@/screens/Budgets'
import { Awards } from '@/screens/Awards'
import { Reports } from '@/screens/Reports'
import { GiveRecognition } from '@/screens/GiveRecognition'
import { Approvals } from '@/screens/Approvals'
import { Nominations } from '@/screens/Nominations'
import { Certificates } from '@/screens/Certificates'
import { Requests } from '@/screens/Requests'
import { Plan } from '@/screens/Plan'
import { SignIn } from '@/screens/SignIn'
import { ScenarioPanel } from '@/dev/ScenarioPanel'
import { loadScenarios, saveScenarios, withScenarios, type ScenarioState } from '@/dev/scenarios'
import '@/ui/tokens.css'
import '@/ui/states.css'

const DEV_PANEL = import.meta.env.VITE_DEV_PANEL === '1'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // A domain error is an answer, not a blip. Only the adapter decides what to retry.
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
})

function App() {
  const [scenarios, setScenarios] = useState<ScenarioState>(() => (DEV_PANEL ? loadScenarios() : {}))
  // Building a client can fail on configuration alone. Surface that as a readable screen
  // rather than a blank page and a console trace.
  const [created] = useState<{ client?: ReturnType<typeof createClient>; error?: unknown }>(() => {
    try {
      return { client: createClient() }
    } catch (error) {
      return { error }
    }
  })

  if (created.error) return <ConfigError error={created.error} />

  const base = created.client!
  const client = DEV_PANEL ? withScenarios(base, () => scenarios) : base

  return (
    <QueryClientProvider client={queryClient}>
      <ClientProvider client={client}>
        <BrowserRouter>
          <Routes>
            <Route path="/sign-in" element={<SignIn />} />
            <Route
              element={
                <RequireSession>
                  <AppShell />
                </RequireSession>
              }
            >
              <Route index element={<Home />} />
              <Route path="waiting" element={<Approvals />} />
              <Route path="give" element={<GiveRecognition />} />
              <Route path="nominations" element={<Nominations />} />
              <Route path="awards" element={<Awards />} />
              <Route path="budgets" element={<Budgets />} />
              <Route path="people" element={<People />} />
              <Route path="reports" element={<Reports />} />
              <Route path="teams" element={<TeamsLevels />} />
              <Route path="certificates" element={<Certificates />} />
              <Route path="requests" element={<Requests />} />
              <Route path="plan" element={<Plan />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
        {DEV_PANEL && (
          <ScenarioPanel
            state={scenarios}
            adapter={base.kind}
            onChange={(next) => {
              setScenarios(next)
              saveScenarios(next)
              queryClient.invalidateQueries()
            }}
          />
        )}
      </ClientProvider>
    </QueryClientProvider>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
