import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Theme } from '@carbon/react';
import Shell from './shell/Shell';
import { visibleTo, type Role } from './shell/nav';
import { DEFAULT_TENANT, applyTenant, type Tenant } from './theme/tenants';
import Home from './routes/Home';
import Approvals from './routes/Approvals';
import Recognition from './routes/Recognition';
import Budgets from './routes/Budgets';
import People from './routes/People';
import Payroll from './routes/Payroll';
import Reports from './routes/Reports';
import Setup from './routes/Setup';

export default function App() {
  const [role, setRole] = useState<Role>('hr-admin');
  const [tenant, setTenant] = useState<Tenant>(DEFAULT_TENANT);

  // The brand layer is applied at runtime by writing Carbon's own custom
  // properties. One build, every client.
  useEffect(() => {
    applyTenant(tenant);
  }, [tenant]);

  const allowed = new Set(visibleTo(role).map((d) => d.path));
  const guard = (path: string, element: React.ReactNode) =>
    allowed.has(path) ? element : <Navigate to="/" replace />;

  return (
    <BrowserRouter>
      <Theme theme={tenant.base}>
        <Routes>
          <Route
            element={
              <Shell
                role={role}
                onRoleChange={setRole}
                tenant={tenant}
                onTenantChange={setTenant}
              />
            }
          >
            <Route path="/" element={<Home />} />
            <Route path="/approvals" element={guard('/approvals', <Approvals />)} />
            <Route
              path="/recognition"
              element={guard('/recognition', <Recognition />)}
            />
            <Route path="/budgets" element={guard('/budgets', <Budgets />)} />
            <Route path="/people" element={guard('/people', <People />)} />
            <Route path="/payroll" element={guard('/payroll', <Payroll />)} />
            <Route path="/reports" element={guard('/reports', <Reports />)} />
            <Route path="/setup" element={guard('/setup', <Setup />)} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Theme>
    </BrowserRouter>
  );
}
