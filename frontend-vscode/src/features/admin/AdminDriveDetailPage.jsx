import { ArrowLeft, BriefcaseBusiness, Save } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAsyncData } from '../../app/useAsyncData.js'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import {
  closeAdminDrive,
  createAdminDrive,
  deactivateAdminDrive,
  getAdminCompanies,
  getAdminDrive,
  openAdminDrive,
  updateAdminDrive,
} from './adminApi.js'
import { DriveStatus } from './AdminDrivesPage.jsx'
import { STUDENT_BRANCHES } from '../student/studentOptions.js'

const FIELD_CLASS =
  'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100'

function toLocalDateTime(value) {
  if (!value) {
    return ''
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return ''
  }
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return localDate.toISOString().slice(0, 16)
}

function driveValues(drive) {
  return {
    companyId: drive?.companyId?.toString() ?? '',
    title: drive?.title ?? '',
    role: drive?.role ?? '',
    packageLpa: drive?.packageLpa?.toString() ?? '',
    minimumCgpa: drive?.minimumCgpa?.toString() ?? '',
    maximumBacklogs: drive?.maximumBacklogs?.toString() ?? '',
    deadline: toLocalDateTime(drive?.deadline),
    allowedBranches: drive?.allowedBranches ?? [],
  }
}

function validateDrive(values) {
  const errors = {}
  if (!values.companyId) errors.companyId = 'Select an active company.'
  if (!values.title.trim()) errors.title = 'Drive title is required.'
  else if (values.title.trim().length > 150) errors.title = 'Title must be 150 characters or fewer.'
  if (!values.role.trim()) errors.role = 'Role is required.'
  else if (values.role.trim().length > 120) errors.role = 'Role must be 120 characters or fewer.'

  const packageLpa = Number(values.packageLpa)
  if (values.packageLpa === '' || !Number.isFinite(packageLpa) || packageLpa < 0) {
    errors.packageLpa = 'Package must be a non-negative number.'
  }
  const minimumCgpa = Number(values.minimumCgpa)
  if (
    values.minimumCgpa === '' ||
    !Number.isFinite(minimumCgpa) ||
    minimumCgpa < 0 ||
    minimumCgpa > 10
  ) {
    errors.minimumCgpa = 'Minimum CGPA must be between 0 and 10.'
  }
  const maximumBacklogs = Number(values.maximumBacklogs)
  if (
    values.maximumBacklogs === '' ||
    !Number.isInteger(maximumBacklogs) ||
    maximumBacklogs < 0
  ) {
    errors.maximumBacklogs = 'Maximum backlogs must be a non-negative whole number.'
  }
  const deadline = new Date(values.deadline)
  if (!values.deadline || Number.isNaN(deadline.getTime()) || deadline.getTime() <= Date.now()) {
    errors.deadline = 'Deadline must be a valid future date and time.'
  }
  if (values.allowedBranches.length === 0) {
    errors.allowedBranches = 'Select at least one eligible branch.'
  }
  return errors
}

export function AdminDriveDetailPage() {
  const { driveId } = useParams()
  const isNew = driveId === 'new'
  const loadDrive = useCallback(
    () => (isNew ? Promise.resolve(null) : getAdminDrive(driveId)),
    [driveId, isNew],
  )
  const { data, error, isLoading, retry } = useAsyncData(loadDrive)

  if (isLoading) {
    return <LoadingState label={isNew ? 'Preparing drive form' : 'Loading drive details'} />
  }
  if (error) {
    return <ErrorState message={error} onRetry={retry} />
  }

  return <DriveEditor key={driveId} drive={data} />
}

function DriveEditor({ drive }) {
  const navigate = useNavigate()
  const isNew = drive == null
  const loadCompanies = useCallback(() => getAdminCompanies(), [])
  const {
    data: companiesData,
    error: companiesError,
    isLoading: companiesLoading,
    retry: retryCompanies,
  } = useAsyncData(loadCompanies)
  const activeCompanies = (companiesData ?? []).filter((company) => company.active)
  const [values, setValues] = useState(() => driveValues(drive))
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState({ type: '', text: '' })
  const [saving, setSaving] = useState(false)
  const [actionBusy, setActionBusy] = useState(false)
  const [confirmAction, setConfirmAction] = useState('')
  const [currentDrive, setCurrentDrive] = useState(drive)

  const updateField = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: '' }))
    setMessage({ type: '', text: '' })
  }

  const toggleBranch = (branch) => {
    setValues((current) => ({
      ...current,
      allowedBranches: current.allowedBranches.includes(branch)
        ? current.allowedBranches.filter((item) => item !== branch)
        : [...current.allowedBranches, branch],
    }))
    setErrors((current) => ({ ...current, allowedBranches: '' }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const activeCompanyId = Number(values.companyId)
    const nextErrors = validateDrive(values)
    if (!activeCompanies.some((company) => company.id === activeCompanyId)) {
      nextErrors.companyId = 'Select an active company.'
    }
    setErrors(nextErrors)
    setMessage({ type: '', text: '' })
    if (Object.values(nextErrors).some(Boolean)) {
      return
    }

    setSaving(true)
    try {
      const payload = {
        companyId: activeCompanyId,
        title: values.title.trim(),
        role: values.role.trim(),
        packageLpa: Number(values.packageLpa),
        minimumCgpa: Number(values.minimumCgpa),
        maximumBacklogs: Number(values.maximumBacklogs),
        deadline: new Date(values.deadline).toISOString(),
        allowedBranches: values.allowedBranches,
      }
      const savedDrive = isNew
        ? await createAdminDrive(payload)
        : await updateAdminDrive(currentDrive.id, payload)
      setCurrentDrive(savedDrive)
      setValues(driveValues(savedDrive))
      setMessage({ type: 'success', text: 'Placement drive saved.' })
      if (isNew) {
        navigate(`/admin/drives/${savedDrive.id}`, { replace: true })
      }
    } catch (requestError) {
      setMessage({ type: 'error', text: requestError.message })
    } finally {
      setSaving(false)
    }
  }

  const performAction = async () => {
    const action = confirmAction
    setActionBusy(true)
    setMessage({ type: '', text: '' })
    try {
      if (action === 'open') {
        setCurrentDrive(await openAdminDrive(currentDrive.id))
        setMessage({ type: 'success', text: 'Drive opened.' })
      } else if (action === 'close') {
        setCurrentDrive(await closeAdminDrive(currentDrive.id))
        setMessage({ type: 'success', text: 'Drive closed.' })
      } else if (action === 'deactivate') {
        await deactivateAdminDrive(currentDrive.id)
        setCurrentDrive((current) => ({ ...current, active: false }))
        setMessage({ type: 'success', text: 'Drive deactivated.' })
      }
      setConfirmAction('')
    } catch (requestError) {
      setMessage({ type: 'error', text: requestError.message })
    } finally {
      setActionBusy(false)
    }
  }

  const actionDetails = {
    open: {
      title: 'Open this placement drive?',
      description: 'Students will be able to see the drive as open, subject to eligibility.',
      confirmLabel: 'Open drive',
      variant: 'primary',
    },
    close: {
      title: 'Close this placement drive?',
      description: 'This will change the drive status to closed.',
      confirmLabel: 'Close drive',
      variant: 'danger',
    },
    deactivate: {
      title: 'Deactivate this placement drive?',
      description: 'The drive will be marked inactive. The API does not provide a reactivation operation.',
      confirmLabel: 'Deactivate drive',
      variant: 'danger',
    },
  }

  return (
    <>
      <Link
        to="/admin/drives"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Placement drives
      </Link>
      <PageHeader
        eyebrow="Administration"
        title={isNew ? 'Create placement drive' : currentDrive.title}
        description={
          isNew
            ? 'Set the company, eligibility, compensation, and deadline for this placement drive.'
            : `${currentDrive.companyName} · ${currentDrive.role}`
        }
        actions={!isNew ? <DriveStatus drive={currentDrive} /> : null}
      />

      <section className="max-w-4xl rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
        {companiesError ? (
          <div className="mb-5">
            <ErrorState message={companiesError} onRetry={retryCompanies} />
          </div>
        ) : null}
        {!companiesError && activeCompanies.length === 0 && !companiesLoading ? (
          <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Register an active company before creating or editing a placement drive.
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
          <label htmlFor="drive-company" className="block text-sm font-medium text-slate-800">
            Company
            <select
              id="drive-company"
              value={values.companyId}
              onChange={updateField('companyId')}
              disabled={companiesLoading || Boolean(companiesError)}
              aria-invalid={Boolean(errors.companyId)}
              className={`${FIELD_CLASS} mt-2`}
            >
              <option value="">{companiesLoading ? 'Loading companies…' : 'Select an active company'}</option>
              {activeCompanies.map((company) => (
                <option key={company.id} value={company.id}>{company.name}</option>
              ))}
            </select>
            {errors.companyId ? <FieldError>{errors.companyId}</FieldError> : null}
          </label>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              id="drive-title"
              label="Drive title"
              maxLength={150}
              value={values.title}
              onChange={updateField('title')}
              error={errors.title}
            />
            <TextField
              id="drive-role"
              label="Job role"
              maxLength={120}
              value={values.role}
              onChange={updateField('role')}
              error={errors.role}
            />
            <TextField
              id="drive-package"
              label="Package (LPA)"
              type="number"
              min="0"
              step="0.01"
              value={values.packageLpa}
              onChange={updateField('packageLpa')}
              error={errors.packageLpa}
            />
            <TextField
              id="drive-min-cgpa"
              label="Minimum CGPA"
              type="number"
              min="0"
              max="10"
              step="0.01"
              value={values.minimumCgpa}
              onChange={updateField('minimumCgpa')}
              error={errors.minimumCgpa}
            />
            <TextField
              id="drive-max-backlogs"
              label="Maximum backlogs"
              type="number"
              min="0"
              step="1"
              value={values.maximumBacklogs}
              onChange={updateField('maximumBacklogs')}
              error={errors.maximumBacklogs}
            />
            <TextField
              id="drive-deadline"
              label="Application deadline"
              type="datetime-local"
              value={values.deadline}
              onChange={updateField('deadline')}
              error={errors.deadline}
            />
          </div>
          <fieldset>
            <legend className="text-sm font-medium text-slate-800">Eligible branches</legend>
            <p className="mt-1 text-xs text-slate-500">Choose one or more branches accepted by the drive API.</p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {STUDENT_BRANCHES.map((branch) => (
                <label key={branch} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={values.allowedBranches.includes(branch)}
                    onChange={() => toggleBranch(branch)}
                    className="size-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                  />
                  {branch}
                </label>
              ))}
            </div>
            {errors.allowedBranches ? <FieldError>{errors.allowedBranches}</FieldError> : null}
          </fieldset>
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            {!isNew && currentDrive.active ? (
              <div className="flex flex-wrap gap-2">
                {currentDrive.status === 'OPEN' ? (
                  <button
                    type="button"
                    onClick={() => setConfirmAction('close')}
                    className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Close drive
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmAction('open')}
                    className="rounded-xl border border-emerald-200 px-3 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
                  >
                    Open drive
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setConfirmAction('deactivate')}
                  className="rounded-xl px-3 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50"
                >
                  Deactivate
                </button>
              </div>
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
              <Save className="size-4" aria-hidden="true" />
              {saving ? 'Saving…' : isNew ? 'Create drive' : 'Save changes'}
            </button>
          </div>
        </form>

        {!isNew ? (
          <div className="mt-5 flex items-start gap-3 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
            <BriefcaseBusiness className="mt-0.5 size-4 shrink-0 text-slate-500" aria-hidden="true" />
            Status changes use the backend open/close operations. Inactive drives cannot be reopened.
          </div>
        ) : null}
      </section>

      {confirmAction ? (
        <ConfirmDialog
          {...actionDetails[confirmAction]}
          isBusy={actionBusy}
          onCancel={() => setConfirmAction('')}
          onConfirm={performAction}
        />
      ) : null}
    </>
  )
}

function TextField({ id, label, value, onChange, error, type = 'text', min, max, step, maxLength }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-800">{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        min={min}
        max={max}
        step={step}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        className={`${FIELD_CLASS} mt-2`}
      />
      {error ? <FieldError>{error}</FieldError> : null}
    </div>
  )
}

function FieldError({ children }) {
  return <span className="mt-1 block text-sm text-red-700" role="alert">{children}</span>
}
