import { HashRouter, Route, Routes } from 'react-router-dom'
import { SessionProvider } from './session'
import { Shell } from './components/Shell'
import { ToastHost } from './components/ui'

import { Dashboard } from './modules/Dashboard'
import { ProgrammeConfig } from './modules/ProgrammeConfig'
import { RewardsApprovals } from './modules/RewardsApprovals'
import { Wallet } from './modules/Wallet'
import { CatalogueConfig } from './modules/CatalogueConfig'
import { Budgets } from './modules/Budgets'
import { Recognition } from './modules/Recognition'
import { Certificates } from './modules/Certificates'
import { Payroll } from './modules/Payroll'
import { Reports } from './modules/Reports'
import { DayToDay } from './modules/DayToDay'
import { Employees } from './modules/Employees'
import { Organisation } from './modules/Organisation'
import { Flexi } from './modules/Flexi'
import { Settings } from './modules/Settings'

export function App() {
  return (
    <SessionProvider>
      <ToastHost>
        <HashRouter>
          <Routes>
            <Route element={<Shell />}>
              <Route index element={<Dashboard />} />
              <Route path="programme" element={<ProgrammeConfig />} />
              <Route path="rewards" element={<RewardsApprovals />} />
              <Route path="wallet" element={<Wallet />} />
              <Route path="catalogue" element={<CatalogueConfig />} />
              <Route path="budgets" element={<Budgets />} />
              <Route path="recognition" element={<Recognition />} />
              <Route path="certificates" element={<Certificates />} />
              <Route path="payroll" element={<Payroll />} />
              <Route path="reports" element={<Reports />} />
              <Route path="day-to-day" element={<DayToDay />} />
              <Route path="employees" element={<Employees />} />
              <Route path="organisation" element={<Organisation />} />
              <Route path="flexi" element={<Flexi />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Routes>
        </HashRouter>
      </ToastHost>
    </SessionProvider>
  )
}
