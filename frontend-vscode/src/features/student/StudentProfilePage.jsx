import {
  Download,
  FileCheck2,
  FileText,
  Save,
  Trash2,
  Upload,
} from 'lucide-react'
import { useCallback, useState } from 'react'
import { useAsyncData } from '../../app/useAsyncData.js'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { FormField } from '../auth/components/FormField.jsx'
import {
  deleteStudentResume,
  downloadStudentResume,
  getStudentProfile,
  updateStudentProfile,
  uploadStudentResume,
} from './studentApi.js'
import { STUDENT_BRANCHES } from './studentOptions.js'

const FIELD_CLASS =
  'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100 disabled:bg-slate-50'

function profileValues(profile) {
  return {
    fullName: profile.fullName ?? '',
    branch: profile.branch ?? '',
    cgpa: profile.cgpa == null ? '' : String(profile.cgpa),
    backlogs: String(profile.backlogs ?? 0),
    phone: profile.phone ?? '',
  }
}

function validateProfile(values) {
  const errors = {}
  const fullName = values.fullName.trim()
  const cgpa = Number(values.cgpa)
  const backlogs = Number(values.backlogs)

  if (!fullName) {
    errors.fullName = 'Full name is required.'
  } else if (fullName.length > 120) {
    errors.fullName = 'Full name must be 120 characters or fewer.'
  }
  if (!STUDENT_BRANCHES.includes(values.branch)) {
    errors.branch = 'Select a valid branch.'
  }
  if (values.cgpa === '' || !Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10) {
    errors.cgpa = 'CGPA must be between 0 and 10.'
  }
  if (
    values.backlogs === '' ||
    !Number.isInteger(backlogs) ||
    backlogs < 0
  ) {
    errors.backlogs = 'Backlogs must be a whole number of 0 or more.'
  }
  if (values.phone.trim().length > 20) {
    errors.phone = 'Phone number must be 20 characters or fewer.'
  }

  return errors
}

function ProfileEditor({ initialProfile }) {
  const [profile, setProfile] = useState(initialProfile)
  const [values, setValues] = useState(() => profileValues(initialProfile))
  const [errors, setErrors] = useState({})
  const [formMessage, setFormMessage] = useState({ type: '', text: '' })
  const [resumeMessage, setResumeMessage] = useState({ type: '', text: '' })
  const [saving, setSaving] = useState(false)
  const [resumeBusy, setResumeBusy] = useState(false)
  const [confirmResumeDelete, setConfirmResumeDelete] = useState(false)

  const updateField = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: '' }))
    setFormMessage({ type: '', text: '' })
  }

  const handleProfileSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validateProfile(values)
    setErrors(nextErrors)
    setFormMessage({ type: '', text: '' })
    if (Object.values(nextErrors).some(Boolean)) {
      return
    }

    setSaving(true)
    try {
      const updatedProfile = await updateStudentProfile({
        fullName: values.fullName.trim(),
        branch: values.branch,
        cgpa: Number(values.cgpa),
        backlogs: Number(values.backlogs),
        phone: values.phone.trim() || null,
      })
      setProfile(updatedProfile)
      setValues(profileValues(updatedProfile))
      setFormMessage({ type: 'success', text: 'Your profile was saved.' })
    } catch (error) {
      setFormMessage({ type: 'error', text: error.message })
    } finally {
      setSaving(false)
    }
  }

  const refreshProfile = async () => {
    const nextProfile = await getStudentProfile()
    setProfile(nextProfile)
    setValues(profileValues(nextProfile))
  }

  const handleResumeUpload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    setResumeMessage({ type: '', text: '' })
    if (!file.name.toLowerCase().endsWith('.pdf') || file.type !== 'application/pdf') {
      setResumeMessage({
        type: 'error',
        text: 'Choose a PDF file. The server verifies the PDF content.',
      })
      event.target.value = ''
      return
    }
    if (file.size === 0 || file.size > 2 * 1024 * 1024) {
      setResumeMessage({
        type: 'error',
        text: 'Resume must be non-empty and no larger than 2 MB.',
      })
      event.target.value = ''
      return
    }

    setResumeBusy(true)
    try {
      await uploadStudentResume(file)
      event.target.value = ''
      try {
        await refreshProfile()
        setResumeMessage({ type: 'success', text: 'Resume uploaded successfully.' })
      } catch (error) {
        setResumeMessage({
          type: 'error',
          text: `Resume uploaded, but the profile could not be refreshed: ${error.message}`,
        })
      }
    } catch (error) {
      setResumeMessage({ type: 'error', text: error.message })
    } finally {
      setResumeBusy(false)
    }
  }

  const handleResumeDownload = async () => {
    setResumeBusy(true)
    setResumeMessage({ type: '', text: '' })
    try {
      const blob = await downloadStudentResume()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'resume.pdf'
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => window.URL.revokeObjectURL(url), 1000)
    } catch (error) {
      setResumeMessage({ type: 'error', text: error.message })
    } finally {
      setResumeBusy(false)
    }
  }

  const handleResumeDelete = async () => {
    setResumeBusy(true)
    setResumeMessage({ type: '', text: '' })
    try {
      await deleteStudentResume()
      setConfirmResumeDelete(false)
      setResumeMessage({ type: 'success', text: 'Resume removed from your profile.' })
      try {
        await refreshProfile()
      } catch (error) {
        setResumeMessage({
          type: 'error',
          text: `Resume removed, but the profile could not be refreshed: ${error.message}`,
        })
      }
    } catch (error) {
      setResumeMessage({ type: 'error', text: error.message })
    } finally {
      setResumeBusy(false)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Student workspace"
        title="My profile"
        description="Review and update the academic and contact details used to assess placement eligibility."
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.8fr)]">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6">
            <h2 className="text-base font-semibold text-slate-950">Academic and contact details</h2>
            <p className="mt-1 text-sm text-slate-500">
              Email and USN are managed by your account and cannot be changed here.
            </p>
          </div>
          {formMessage.text ? (
            <div
              className={`mb-5 rounded-xl border px-4 py-3 text-sm ${
                formMessage.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-red-200 bg-red-50 text-red-800'
              }`}
              role={formMessage.type === 'success' ? 'status' : 'alert'}
            >
              {formMessage.text}
            </div>
          ) : null}
          <form onSubmit={handleProfileSubmit} noValidate className="space-y-5">
            <FormField id="student-full-name" label="Full name" error={errors.fullName} required>
              {(props) => (
                <input
                  {...props}
                  className={FIELD_CLASS}
                  type="text"
                  autoComplete="name"
                  maxLength={120}
                  value={values.fullName}
                  onChange={updateField('fullName')}
                />
              )}
            </FormField>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField id="student-email" label="Email">
                {(props) => (
                  <input {...props} className={FIELD_CLASS} type="email" value={profile.email} readOnly />
                )}
              </FormField>
              <FormField id="student-usn" label="USN">
                {(props) => (
                  <input {...props} className={FIELD_CLASS} type="text" value={profile.usn} readOnly />
                )}
              </FormField>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField id="student-branch" label="Branch" error={errors.branch} required>
                {(props) => (
                  <select {...props} className={FIELD_CLASS} value={values.branch} onChange={updateField('branch')}>
                    <option value="">Select a branch</option>
                    {STUDENT_BRANCHES.map((branch) => <option key={branch}>{branch}</option>)}
                  </select>
                )}
              </FormField>
              <FormField id="student-phone" label="Phone" error={errors.phone} hint="Optional, up to 20 characters.">
                {(props) => (
                  <input
                    {...props}
                    className={FIELD_CLASS}
                    type="tel"
                    autoComplete="tel"
                    maxLength={20}
                    value={values.phone}
                    onChange={updateField('phone')}
                  />
                )}
              </FormField>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField id="student-cgpa" label="CGPA" error={errors.cgpa} required>
                {(props) => (
                  <input
                    {...props}
                    className={FIELD_CLASS}
                    type="number"
                    min="0"
                    max="10"
                    step="0.01"
                    inputMode="decimal"
                    value={values.cgpa}
                    onChange={updateField('cgpa')}
                  />
                )}
              </FormField>
              <FormField id="student-backlogs" label="Backlogs" error={errors.backlogs} required>
                {(props) => (
                  <input
                    {...props}
                    className={FIELD_CLASS}
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    value={values.backlogs}
                    onChange={updateField('backlogs')}
                  />
                )}
              </FormField>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save className="size-4" aria-hidden="true" />
                {saving ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700">
              {profile.hasResume
                ? <FileCheck2 className="size-[18px]" aria-hidden="true" />
                : <FileText className="size-[18px]" aria-hidden="true" />}
            </span>
            <div>
              <h2 className="text-base font-semibold text-slate-950">Resume</h2>
              <p className="mt-1 text-sm text-slate-500">
                PDF only, maximum 2 MB. Recruiters can see whether a resume is available.
              </p>
            </div>
          </div>
          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-sm font-semibold text-slate-800">
              {profile.hasResume ? 'Resume on file' : 'No resume uploaded'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {profile.hasResume ? 'Upload a replacement or download the current PDF.' : 'Add a PDF resume to your profile.'}
            </p>
          </div>
          {resumeMessage.text ? (
            <p
              className={`mt-4 rounded-lg px-3 py-2 text-sm ${
                resumeMessage.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'bg-red-50 text-red-800'
              }`}
              role={resumeMessage.type === 'success' ? 'status' : 'alert'}
            >
              {resumeMessage.text}
            </p>
          ) : null}
          <div className="mt-5 grid gap-2">
            <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60">
              <Upload className="size-4" aria-hidden="true" />
              {resumeBusy ? 'Working…' : profile.hasResume ? 'Replace resume' : 'Upload resume'}
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="sr-only"
                disabled={resumeBusy}
                onChange={handleResumeUpload}
              />
            </label>
            {profile.hasResume ? (
              <>
                <button
                  type="button"
                  onClick={handleResumeDownload}
                  disabled={resumeBusy}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                >
                  <Download className="size-4" aria-hidden="true" />
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResumeDelete(true)}
                  disabled={resumeBusy}
                  className="inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-60"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  Remove resume
                </button>
              </>
            ) : null}
          </div>
          <p className="mt-4 text-xs leading-5 text-slate-500">
            Your profile fields are limited to information supported by the current student API.
          </p>
        </section>
      </div>
      {confirmResumeDelete ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-resume-title"
            aria-describedby="delete-resume-description"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2 id="delete-resume-title" className="text-lg font-semibold text-slate-950">
              Remove your resume?
            </h2>
            <p id="delete-resume-description" className="mt-2 text-sm leading-6 text-slate-600">
              This removes the PDF from your profile. You can upload another resume later.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmResumeDelete(false)}
                disabled={resumeBusy}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Keep resume
              </button>
              <button
                type="button"
                onClick={handleResumeDelete}
                disabled={resumeBusy}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {resumeBusy ? 'Removing…' : 'Remove resume'}
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </>
  )
}

export function StudentProfilePage() {
  const loadProfile = useCallback(() => getStudentProfile(), [])
  const { data, error, isLoading, retry } = useAsyncData(loadProfile)

  if (isLoading) {
    return <LoadingState label="Loading your profile" />
  }
  if (error) {
    return <ErrorState message={error} onRetry={retry} />
  }

  return <ProfileEditor key={data.userId} initialProfile={data} />
}
