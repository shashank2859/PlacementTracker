import {
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'
import { ProtectedRoute } from '../components/guards/ProtectedRoute.jsx'
import { RoleGuard } from '../components/guards/RoleGuard.jsx'
import { AppShell } from '../components/layout/AppShell.jsx'
import { USER_ROLES } from '../constants/roles.js'
import { ROUTES } from '../constants/routes.js'
import { FoundationPage } from './FoundationPage.jsx'
import { HomeRoute } from './HomeRoute.jsx'
import { NotFoundPage } from './NotFoundPage.jsx'
import { LoginPage } from '../features/auth/pages/LoginPage.jsx'
import { RegisterPage } from '../features/auth/pages/RegisterPage.jsx'

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomeRoute />} />
        <Route
          path={ROUTES.LOGIN}
          element={<LoginPage />}
        />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<RoleGuard allowedRoles={[USER_ROLES.STUDENT]} />}>
            <Route
              path={`${ROUTES.STUDENT}/*`}
              element={
                <FoundationPage
                  title="Student workspace"
                  description="Student features are available in the next implementation phase."
                />
              }
            />
          </Route>
          <Route element={<RoleGuard allowedRoles={[USER_ROLES.ADMIN]} />}>
            <Route
              path={`${ROUTES.ADMIN}/*`}
              element={
                <FoundationPage
                  title="Admin workspace"
                  description="Admin features are available in the next implementation phase."
                />
              }
            />
          </Route>
          <Route element={<RoleGuard allowedRoles={[USER_ROLES.RECRUITER]} />}>
            <Route
              path={`${ROUTES.RECRUITER}/*`}
              element={
                <FoundationPage
                  title="Recruiter workspace"
                  description="Recruiter features are available in the next implementation phase."
                />
              }
            />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
