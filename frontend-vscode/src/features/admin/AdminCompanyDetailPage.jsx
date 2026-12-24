import { ArrowLeft, ArrowUpRight, Building2, Save, UsersRound } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAsyncData } from '../../app/useAsyncData.js'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import {
  createAdminCompany,
  deactivateAdminCompany,
  getAdminDrives,
  getAdminCompany,
  getAdminRecruiters,
  updateAdminCompany,
} from './adminApi.js'
import { CompanyStatus } from './AdminCompaniesPage.jsx'

const FIELD_CLASS =
  'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100'

function companyValues(company) {
  return {
    name: company?.name ?? '',
    website: company?.website ?? '',
    description: company?.description ?? '',
  }
}

function validateCompany(values) {
  const errors = {}
  if (!values.name.trim()) {
    errors.name = 'Company name is required.'
  } else if (values.name.trim().length > 150) {
    errors.name = 'Company name must be 150 characters or fewer.'
  }
  if (values.website.length > 255) {
    errors.website = 'Website must be 255 characters or fewer.'
  }
  if (values.description.length > 2000) {
    errors.description = 'Description must be 2,000 characters or fewer.'
  }
  return errors
}

export function AdminCompanyDetailPage() {
  const { companyId } = useParams()
  const isNew = companyId === 'new'
  const loadCompany = useCallback(
    () => (isNew ? Promise.resolve(null) : getAdminCompany(companyId)),
    [companyId, isNew],
  )
  const { data, error, isLoading, retry } = useAsyncData(loadCompany)

  if (isLoading) {
    return <LoadingState label={isNew ? 'Preparing company form' : 'Loading company details'} />
  }
  if (error) {
    return <ErrorState message={error} onRetry={retry} />
  }

  return <CompanyEditor key={companyId} company={data} />
}

function CompanyEditor({ company }) {
  const navigate = useNavigate()
  const isNew = company == null
  const [values, setValues] = useState(() => companyValues(company))
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState({ type: '', text: '' })
  const [saving, setSaving] = useState(false)
  const [deactivating, setDeactivating] = useState(false)
  const [confirmDeactivate, setConfirmDeactivate] = useState(false)
  const [currentCompany, setCurrentCompany] = useState(company)
  const companyId = currentCompany?.id
  const loadCompanyRecruiters = useCallback(
    () => (
      isNew
        ? Promise.resolve([])
        : getAdminRecruiters().then((recruiters) =>
          recruiters.filter((recruiter) => recruiter.companyId === companyId))
    ),
    [companyId, isNew],
  )
  const {
    data: companyRecruiters,
    error: recruitersError,
    isLoading: recruitersLoading,
    retry: retryRecruiters,
  } = useAsyncData(loadCompanyRecruiters)
  const loadCompanyDrives = useCallback(
    () => (
      isNew
        ? Promise.resolve([])
        : getAdminDrives().then((drives) =>
          drives.filter((drive) => drive.companyId === companyId))
    ),
    [companyId, isNew],
  )
  const {
    data: companyDrives,
    error: drivesError,
    isLoading: drivesLoading,
    retry: retryDrives,
  } = useAsyncData(loadCompanyDrives)

  const updateField = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: '' }))
    setMessage({ type: '', text: '' })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validateCompany(values)
    setErrors(nextErrors)
    setMessage({ type: '', text: '' })
    if (Object.values(nextErrors).some(Boolean)) {
      return
    }

    setSaving(true)
    try {
      const payload = {
        name: values.name.trim(),
        website: values.website.trim() || null,
        description: values.description.trim() || null,
      }
      const savedCompany = isNew
        ? await createAdminCompany(payload)
        : await updateAdminCompany(currentCompany.id, payload)

      setCurrentCompany(savedCompany)
      setValues(companyValues(savedCompany))
      setMessage({ type: 'success', text: 'Company details saved.' })
      if (isNew) {
        navigate(`/admin/companies/${savedCompany.id}`, { replace: true })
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
      await deactivateAdminCompany(currentCompany.id)
      setCurrentCompany((current) => ({ ...current, active: false }))
      setConfirmDeactivate(false)
      setMessage({ type: 'success', text: 'Company deactivated.' })
    } catch (requestError) {
      setMessage({ type: 'error', text: requestError.message })
    } finally {
      setDeactivating(false)
    }
  }

  return (
    <>
      <Link
        to="/admin/companies"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Companies
      </Link>
      <PageHeader
        eyebrow="Administration"
        title={isNew ? 'Register company' : currentCompany.name}
        description={
          isNew
            ? 'Create a company record using the fields accepted by the admin API.'
            : `Company #${currentCompany.id}`
        }
        actions={!isNew ? <CompanyStatus active={currentCompany.active} /> : null}
      />

      <section className="max-w-3xl rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
        {!isNew ? (
          <div className="mb-5 flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
            <Building2 className="size-4 text-slate-500" aria-hidden="true" />
            Company review is not part of the current API; active status is shown as returned.
          </div>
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
          <TextField
            id="company-name"
            label="Company name"
            required
            maxLength={150}
            value={values.name}
            onChange={updateField('name')}
            error={errors.name}
          />
          <TextField
            id="company-website"
            label="Website"
            maxLength={255}
            value={values.website}
            onChange={updateField('website')}
            error={errors.website}
            hint="Optional. The API accepts a text value up to 255 characters."
          />
          <label className="block text-sm font-medium text-slate-800" htmlFor="company-description">
            Description
            <textarea
              id="company-description"
              maxLength={2000}
              rows={5}
              value={values.description}
              onChange={updateField('description')}
              aria-invalid={Boolean(errors.description)}
              className={`${FIELD_CLASS} mt-2 resize-y`}
            />
            {errors.description ? (
              <span className="mt-1 block text-sm text-red-700" role="alert">{errors.description}</span>
            ) : null}
          </label>
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            {!isNew && currentCompany.active ? (
              <button
                type="button"
                onClick={() => setConfirmDeactivate(true)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Deactivate company
              </button>
            ) : <span />}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
            >
              <Save className="size-4" aria-hidden="true" />
              {saving ? 'Saving…' : isNew ? 'Register company' : 'Save changes'}
            </button>
          </div>
        </form>
      </section>

      {!isNew ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <UsersRound className="size-4 text-slate-500" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900">Assigned recruiters</h2>
            </div>
            {recruitersError ? (
              <div className="mt-4">
                <ErrorState message={recruitersError} onRetry={retryRecruiters} />
              </div>
            ) : recruitersLoading ? (
              <p className="mt-4 text-sm text-slate-500">Loading assigned recruiters…</p>
            ) : companyRecruiters?.length ? (
              <ul className="mt-4 divide-y divide-slate-100">
                {companyRecruiters.map((recruiter) => (
                  <li key={recruiter.id} className="flex items-center justify-between gap-3 py-3 first:pt-0">
                    <div className="min-w-0">
                      <Link
                        to={`/admin/recruiters/${recruiter.id}`}
                        className="break-all font-semibold text-blue-700 hover:text-blue-900"
                      >
                        {recruiter.email}
                      </Link>
                      <p className="mt-1 text-xs text-slate-500">
                        {recruiter.enabled ? 'Enabled' : 'Disabled'}
                      </p>
                    </div>
                    <ArrowUpRight className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-slate-600">No recruiter accounts are assigned to this company.</p>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <Building2 className="size-4 text-slate-500" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900">Placement drives</h2>
            </div>
            {drivesError ? (
              <div className="mt-4">
                <ErrorState message={drivesError} onRetry={retryDrives} />
              </div>
            ) : drivesLoading ? (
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
        </div>
      ) : null}

      {confirmDeactivate ? (
        <ConfirmDialog
          title="Deactivate this company?"
          description="The company will be marked inactive. The API has no reactivation operation."
          confirmLabel="Deactivate company"
          variant="danger"
          isBusy={deactivating}
          onCancel={() => setConfirmDeactivate(false)}
          onConfirm={handleDeactivate}
        />
      ) : null}
    </>
  )
}

function TextField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  required = false,
  maxLength,
}) {
  const descriptionIds = [
    error ? `${id}-error` : null,
    hint ? `${id}-hint` : null,
  ].filter(Boolean).join(' ') || undefined

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-800">
        {label}{required ? <span className="ml-1 text-red-600">*</span> : null}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        onChange={onChange}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        aria-describedby={descriptionIds}
        className={`${FIELD_CLASS} mt-2`}
      />
      {hint ? <p id={`${id}-hint`} className="mt-1 text-xs text-slate-500">{hint}</p> : null}
      {error ? <p id={`${id}-error`} className="mt-1 text-sm text-red-700" role="alert">{error}</p> : null}
    </div>
  )
}
