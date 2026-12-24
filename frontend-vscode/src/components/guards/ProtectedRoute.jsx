import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../app/providers/useAuth.js'
import { LoadingState } from '../ui/LoadingState.jsx'

export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return <LoadingState label="Restoring session" />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
