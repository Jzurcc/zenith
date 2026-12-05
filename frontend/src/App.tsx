import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import { AppShell } from './components/layout/AppShell'
import { LoginPage } from './features/auth/LoginPage'
import { RequireAuth } from './features/auth/RequireAuth'
import { TelemetryConsolePage } from './features/console/TelemetryConsolePage'
import { PatientsWorkspacePage } from './features/patients/PatientsWorkspacePage'

export const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route path="/patients" element={<PatientsWorkspacePage />} />
          <Route path="/console" element={<TelemetryConsolePage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/patients" replace />} />
    </Routes>
  </BrowserRouter>
)

export default App
