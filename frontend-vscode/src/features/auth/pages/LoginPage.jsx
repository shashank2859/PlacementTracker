import { LogIn } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../../app/providers/useAuth.js'
import { getRoleHomePath } from '../../../constants/roles.js'
import { ROUTES } from '../../../constants/routes.js'
import { LoadingState } from '../../../components/ui/LoadingState.jsx'
import { login } from '../authApi.js'
import { AuthError } from '../components/AuthError.jsx'
import { AuthLayout } from '../components/AuthLayout.jsx'
import { FormField } from '../components/FormField.jsx'
import { PasswordField } from '../components/PasswordField.jsx'
import { validateLogin } from '../validation.js'

export function LoginPage() {
  const { isAuthenticated, isLoading, login: setAuthenticatedUser, user } =
    useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isLoading) {
    return <LoadingState label="Restoring session" />
  }

  if (isAuthenticated) {
    const roleHome = getRoleHomePath(user?.role)
    return <Navigate to={roleHome ?? '/'} replace />
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validateLogin(values)
    setErrors(nextErrors)
    setApiError('')

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setSubmitting(true)
    try {
      const authResponse = await login({
        email: values.email.trim(),
        password: values.password,
      })
      setAuthenticatedUser(authResponse)
      navigate(
        location.state?.from?.pathname ??
          getRoleHomePath(authResponse.user.role) ??
          '/',
        {
        replace: true,
        },
      )
    } catch (error) {
      setApiError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to access your PlaceTrack workspace."
      footer={
        <>
          New to PlaceTrack?{' '}
          <Link to={ROUTES.REGISTER} className="font-medium text-blue-700 hover:text-blue-800">
            Create a student account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <AuthError message={apiError} />
        <FormField id="login-email" label="Email" error={errors.email} required>
          {(accessibilityProps) => (
            <input
              {...accessibilityProps}
              type="email"
              value={values.email}
              onChange={(event) => {
                setApiError('')
                setValues((current) => ({
                  ...current,
                  email: event.target.value,
                }))
              }}
              autoComplete="email"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          )}
        </FormField>

        <PasswordField
          id="login-password"
          label="Password"
          value={values.password}
          onChange={(event) => {
            setApiError('')
            setValues((current) => ({
              ...current,
              password: event.target.value,
            }))
          }}
          error={errors.password}
          autoComplete="current-password"
        />

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogIn className="size-4" aria-hidden="true" />
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthLayout>
  )
}
