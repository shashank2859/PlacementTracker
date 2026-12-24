import { ArrowLeft, BriefcaseBusiness, Building2, Save, UserRoundPlus } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAsyncData } from '../../app/useAsyncData.js'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import {
  deactivateAdminRecruiter,
  getAdminCompanies,
  getAdminRecruiter,
  createAdminRecruiter,
  getAdminDrives,
  updateAdminRecruiter,
} from './adminApi.js'
import { RecruiterStatus } from './AdminRecruitersPage.jsx'

const FIELD_CLASS =
  'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100'

export function AdminRecruiterDetailPage() {
  const { recruiterId } = useParams()
  const isNew = recruiterId === 'new'
  const loadRecruiter = useCallback(
    () => (isNew ? Promise.resolve(null) : getAdminRecruiter(recruiterId)),
    [isNew, recruiterId],
  )
  const { data, error, isLoading, retry } = useAsyncData(loadRecruiter)

  if (isLoading) {
    return <LoadingState label={isNew ? 'Preparing recruiter form' : 'Loading recruiter details'} />
  }
  if (error) {
    return <ErrorState message={error} onRetry={retry} />
  }

  return <RecruiterEditor key={recruiterId} recruiter={data} />
}

function RecruiterEditor({ recruiter }) {
  const navigate = useNavigate()
  const isNew = recruiter == null
  const loadCompanies = useCallback(() => getAdminCompanies(), [])
  const {
    data: companiesData,
    error: companiesError,
    isLoading: companiesLoading,
    retry: retryCompanies,
  } = useAsyncData(loadCompanies)
  const companies = companiesData ?? []
  const activeCompanies = companies.filter((company) => company.active)
  const [email, setEmail] = useState(recruiter?.email ?? '')
  const [password, setPassword] = useState('')
  const [companyId, setCompanyId] = useState(recruiter?.companyId?.toString() ?? '')
  const [enabled, setEnabled] = useState(recruiter?.enabled ?? true)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState({ type: '', text: '' })
  const [saving, setSaving] = useState(false)
  const [deactivating, setDeactivating] = useState(false)
  const [confirmDeactivate, setConfirmDeactivate] = useState(false)
  const [currentRecruiter, setCurrentRecruiter] = useState(recruiter)
  const recruiterCompanyId = currentRecruiter?.companyId
  const loadCompanyDrives = useCallback(
    () => (
      isNew
        ? Promise.resolve([])
        : getAdminDrives().then((drives) =>
          drives.filter((drive) => drive.companyId === recruiterCompanyId))
    ),
    [isNew, recruiterCompanyId],
  )
  const {
    data: companyDrives,
    error: companyDrivesError,
    isLoading: companyDrivesLoading,
    retry: retryCompanyDrives,
  } = useAsyncData(loadCompanyDrives)
  const assignedCompany = companies.find(
    (company) => company.id === recruiterCompanyId,
  )

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!email.trim()) {
      nextErrors.email = 'Email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }
    if (isNew && (!password || password.length < 8 || password.length > 72)) {
      nextErrors.password = 'Password must be between 8 and 72 characters.'
    }
    if (!companyId || !activeCompanies.some((company) => company.id === Number(companyId))) {
      nextErrors.companyId = 'Select an active company.'
    }
    setErrors(nextErrors)
    setMessage({ type: '', text: '' })
    if (Object.values(nextErrors).some(Boolean)) {
      return
    }

    setSaving(true)
    try {
      const savedRecruiter = isNew
        ? await createAdminRecruiter({
          email: email.trim(),
          password,
          companyId: Number(companyId),
        })
        : await updateAdminRecruiter(currentRecruiter.id, {
          companyId: Number(companyId),
          enabled,
        })
      setCurrentRecruiter(savedRecruiter)
      setEmail(savedRecruiter.email)
      setCompanyId(savedRecruiter.companyId.toString())
      setEnabled(savedRecruiter.enabled)
      setPassword('')
      setMessage({ type: 'success', text: 'Recruiter account saved.' })
      if (isNew) {
        navigate(`/admin/recruiters/${savedRecruiter.id}`, { replace: true })
      }
    } catch (requestError) {
      setMessage({ type: 'error', text: requestError.message })
    } finally {
      setSaving(false)
    }
  }

  const handleDeactivate = async () => {
    setDeactivating(true)
    setMessage({ type: '', text: '' })
    try {
      await deactivateAdminRecruiter(currentRecruiter.id)
      setCurrentRecruiter((current) => ({ ...current, enabled: false }))
      setEnabled(false)
      setConfirmDeactivate(false)
      setMessage({ type: 'success', text: 'Recruiter account deactivated.' })
    } catch (requestError) {
      setMessage({ type: 'error', text: requestError.message })
    } finally {
      setDeactivating(false)
    }
  }

  return (
    <>
      <Link
        to="/admin/recruiters"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Recruiters
      </Link>
      <PageHeader
        eyebrow="Administration"
        title={isNew ? 'Create recruiter account' : currentRecruiter.email}
        description={isNew ? 'Create a recruiter and assign an active company.' : `Recruiter #${currentRecruiter.id}`}
        actions={!isNew ? <RecruiterStatus enabled={currentRecruiter.enabled} /> : null}
      />

      <section className="max-w-3xl rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
        {companiesError ? (
          <div className="mb-5">
            <ErrorState message={companiesError} onRetry={retryCompanies} />
          </div>
        ) : null}
        {!companiesError && activeCompanies.length === 0 && !companiesLoading ? (
          <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Register an active company before creating or reassigning recruiter accounts.
          </p>
        ) : null}
        {message.text ? (
          <p
            className={`mb-5 rounded-xl border px-4 py-3 text-sm ${
              message.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-800'
            }`}
            role={message.type === 'success' ? 'status' : 'alert'}
          >
            {message.text}
          </p>
        ) : null}
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <Field
            id="recruiter-email"
            label="Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={errors.email}
            readOnly={!isNew}
          />
          {isNew ? (
            <Field
              id="recruiter-password"
              label="Initial password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={errors.password}
              hint="8–72 characters. This is sent only to the API and is not stored in the page."
            />
          ) : null}
          <label htmlFor="recruiter-company" className="block text-sm font-medium text-slate-800">
            Assigned company
            <select
              id="recruiter-company"
              value={companyId}
              onChange={(event) => {
                setCompanyId(event.target.value)
                setErrors((current) => ({ ...current, companyId: '' }))
              }}
              disabled={companiesLoading || Boolean(companiesError)}
              aria-invalid={Boolean(errors.companyId)}
              className={`${FIELD_CLASS} mt-2`}
            >
              <option value="">
                {companiesLoading ? 'Loading companies…' : 'Select an active company'}
              </option>
              {activeCompanies.map((company) => (
                <option key={company.id} value={company.id}>{company.name}</option>
              ))}
            </select>
            {errors.companyId ? (
              <span className="mt-1 block text-sm text-red-700" role="alert">{errors.companyId}</span>
            ) : null}
            {!isNew && currentRecruiter.companyName ? (
              <span className="mt-1 block text-xs text-slate-500">
                Current assignment: {currentRecruiter.companyName}
              </span>
            ) : null}
          </label>
          {!isNew ? (
            <label className="flex items-start gap-3 rounded-xl border border-slate-200 p-4">
              <input
                type="checkbox"
                checked={enabled}
                onChange={(event) => setEnabled(event.target.checked)}
                className="mt-0.5 size-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
              />
              <span>
                <span className="block text-sm font-semibold text-slate-800">Account enabled</span>
                <span className="mt-1 block text-xs leading-5 text-slate-500">
                  The admin update endpoint supports enabling and disabling a recruiter account.
                </span>
              </span>
            </label>
          ) : null}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            {!isNew && currentRecruiter.enabled ? (
              <button
                type="button"
                onClick={() => setConfirmDeactivate(true)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Deactivate account
              </button>
            ) : <span />}
            <button
              type="submit"
              disabled={
                saving ||
                companiesLoading ||
                Boolean(companiesError) ||
                activeCompanies.length === 0
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isNew ? <UserRoundPlus className="size-4" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
              {saving ? 'Saving…' : isNew ? 'Create recruiter' : 'Save changes'}
            </button>
          </div>
        </form>
      </section>

      {!isNew ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <Building2 className="size-4 text-slate-500" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900">Assigned company</h2>
            </div>
            {companiesLoading ? (
              <p className="mt-4 text-sm text-slate-500">Loading company details…</p>
            ) : assignedCompany ? (
              <dl className="mt-4 space-y-3 text-sm">
                <DetailRow label="Name" value={assignedCompany.name} />
                <DetailRow label="Website" value={assignedCompany.website || 'Not provided'} />
                <DetailRow label="Description" value={assignedCompany.description || 'Not provided'} />
                <DetailRow label="Status" value={assignedCompany.active ? 'Active' : 'Inactive'} />
              </dl>
            ) : (
              <p className="mt-4 text-sm text-slate-600">
                Company details are unavailable from the current company response.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <BriefcaseBusiness className="size-4 text-slate-500" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900">Placement drives for this company</h2>
            </div>
            {companyDrivesError ? (
              <div className="mt-4">
                <ErrorState message={companyDrivesError} onRetry={retryCompanyDrives} />
              </div>
            ) : companyDrivesLoading ? (
              <p className="mt-4 text-sm text-slate-500">Loading company drives…</p>
            ) : companyDrives?.length ? (
              <ul className="mt-4 divide-y divide-slate-100">
                {companyDrives.map((drive) => (
                  <li key={drive.id} className="flex flex-col gap-1 py-3 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
                    <Link
                      to={`/admin/drives/${drive.id}`}
                      className="font-semibold text-blue-700 hover:text-blue-900"
                    >
                      {drive.title} · {drive.role}
                    </Link>
                    <span className="text-xs text-slate-500">{drive.status}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-slate-600">No placement drives are listed for this company.</p>
            )}
          </section>

          <p className="text-xs leading-5 text-slate-500 lg:col-span-2">
            The API associates drives with a company, not with an individual recruiter, and does not provide recruiter-specific applicant or selection statistics.
          </p>
        </div>
      ) : null}

      {confirmDeactivate ? (
        <ConfirmDialog
          title="Deactivate this recruiter?"
          description="The account will be disabled. You can enable it later if its company is active."
          confirmLabel="Deactivate recruiter"
          variant="danger"
          isBusy={deactivating}
          onCancel={() => setConfirmDeactivate(false)}
          onConfirm={handleDeactivate}
        />
      ) : null}
    </>
  )
}

function DetailRow({ label, value }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-1 break-words font-medium text-slate-800">{value}</dd>
    </div>
  )
}

function Field({ id, label, value, onChange, error, type = 'text', hint, readOnly = false }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-800">{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        readOnly={readOnly}
        autoComplete={type === 'password' ? 'new-password' : undefined}
        aria-invalid={Boolean(error)}
        className={`${FIELD_CLASS} mt-2 ${readOnly ? 'bg-slate-50 text-slate-500' : ''}`}
      />
      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
      {error ? <p className="mt-1 text-sm text-red-700" role="alert">{error}</p> : null}
    </div>
  )
}
