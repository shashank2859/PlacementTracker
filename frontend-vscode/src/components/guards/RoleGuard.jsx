import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../app/providers/useAuth.js'
import { getRoleHomePath } from '../../constants/roles.js'
import { LoadingState } from '../ui/LoadingState.jsx'

export function RoleGuard({ allowedRoles }) {
  const { isLoading, user } = useAuth()

  if (isLoading) {
    return <LoadingState label="Checking access" />
  }

  if (!allowedRoles.includes(user?.role)) {
    const roleHomePath = getRoleHomePath(user?.role)
    return <Navigate to={roleHomePath ?? '/'} replace />
  }

  return <Outlet />
}
