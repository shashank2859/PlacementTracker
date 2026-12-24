import { Navigate } from 'react-router-dom'
import { LoadingState } from '../components/ui/LoadingState.jsx'
import { getRoleHomePath } from '../constants/roles.js'
import { FoundationPage } from './FoundationPage.jsx'
import { useAuth } from './providers/useAuth.js'

export function HomeRoute() {
  const { isAuthenticated, isLoading, user } = useAuth()

  if (isLoading) {
    return <LoadingState label="Restoring session" />
  }

  if (isAuthenticated) {
    const roleHome = getRoleHomePath(user?.role)
    if (roleHome) {
      return <Navigate to={roleHome} replace />
    }
  }

  return <FoundationPage />
}
