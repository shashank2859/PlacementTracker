import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../../app/providers/useAuth.js'
import {
  getRoleHomePath,
  USER_ROLES,
} from '../../../constants/roles.js'
import { ROUTES } from '../../../constants/routes.js'
import { LoadingState } from '../../../components/ui/LoadingState.jsx'
import { register } from '../authApi.js'
import { AuthError } from '../components/AuthError.jsx'
import { AuthLayout } from '../components/AuthLayout.jsx'
import { FormField } from '../components/FormField.jsx'
import { PasswordField } from '../components/PasswordField.jsx'
import { validateRegistration } from '../validation.js'

const STUDENT_BRANCHES = [
  'CSE',
  'ISE',
  'ECE',
  'EEE',
  'ME',
  'CE',
  'AIML',
  'DS',
]

const INITIAL_VALUES = {
  fullName: '',
  email: '',
  password: '',
  usn: '',
  branch: '',
}

export function RegisterPage() {
  const { isAuthenticated, isLoading, login, user } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState(INITIAL_VALUES)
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

  const updateField = (field) => (event) => {
    setApiError('')
    setValues((current) => ({ ...current, [field]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validateRegistration(values)
    setErrors(nextErrors)
    setApiError('')

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setSubmitting(true)
    try {
      const authResponse = await register({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        password: values.password,
        usn: values.usn.trim(),
        branch: values.branch,
      })

      if (authResponse.user.role !== USER_ROLES.STUDENT) {
        throw new Error('Student registration did not return a student account.')
      }

      login(authResponse)
      navigate(getRoleHomePath(authResponse.user.role) ?? ROUTES.STUDENT, {
        replace: true,
      })
    } catch (error) {
      setApiError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Create student account"
      description="Register to discover placement drives and manage applications."
      footer={
        <>
          Already have an account?{' '}
          <Link to={ROUTES.LOGIN} className="font-medium text-blue-700 hover:text-blue-800">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <AuthError message={apiError} />

        <FormField
          id="register-full-name"
          label="Full name"
          error={errors.fullName}
          required
        >
          {(accessibilityProps) => (
            <input
              {...accessibilityProps}
              type="text"
              value={values.fullName}
              onChange={updateField('fullName')}
              autoComplete="name"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          )}
        </FormField>

        <FormField id="register-email" label="Email" error={errors.email} required>
          {(accessibilityProps) => (
            <input
              {...accessibilityProps}
              type="email"
              value={values.email}
              onChange={updateField('email')}
              autoComplete="email"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          )}
        </FormField>

        <PasswordField
          id="register-password"
          label="Password"
          value={values.password}
          onChange={updateField('password')}
          error={errors.password}
          autoComplete="new-password"
          hint="Use 8 to 72 characters."
        />

        <FormField id="register-usn" label="USN" error={errors.usn} required>
          {(accessibilityProps) => (
            <input
              {...accessibilityProps}
              type="text"
              value={values.usn}
              onChange={updateField('usn')}
              autoComplete="off"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm uppercase text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          )}
        </FormField>

        <FormField
          id="register-branch"
          label="Branch"
          error={errors.branch}
          required
        >
          {(accessibilityProps) => (
            <select
              {...accessibilityProps}
              value={values.branch}
              onChange={updateField('branch')}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">Select a branch</option>
              {STUDENT_BRANCHES.map((branch) => (
                <option key={branch} value={branch}>
                  {branch}
                </option>
              ))}
            </select>
          )}
        </FormField>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <UserPlus className="size-4" aria-hidden="true" />
          {submitting ? 'Creating account…' : 'Create student account'}
        </button>
      </form>
    </AuthLayout>
  )
}
