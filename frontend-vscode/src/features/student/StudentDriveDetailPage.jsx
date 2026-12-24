import {
  ArrowLeft,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CircleAlert,
  GraduationCap,
} from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAsyncData } from '../../app/useAsyncData.js'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { getDriveEligibility, getStudentDrive, applyToDrive } from './studentApi.js'

function packageLabel(value) {
  return `${new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 1,
  }).format(Number(value))} LPA`
}

export function StudentDriveDetailPage() {
  const { driveId } = useParams()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [applyError, setApplyError] = useState('')
  const loadDrive = useCallback(async () => {
    const [drive, eligibility] = await Promise.all([
      getStudentDrive(driveId),
      getDriveEligibility(driveId),
    ])
    return { drive, eligibility }
  }, [driveId])
  const { data, error, isLoading, retry } = useAsyncData(loadDrive)

  const handleApply = async () => {
    setSubmitting(true)
    setApplyError('')
    try {
      const application = await applyToDrive(driveId)
      navigate(`/student/applications/${application.applicationId}`, {
        replace: true,
        state: { justApplied: true },
      })
    } catch (requestError) {
      setApplyError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (isLoading) {
    return <LoadingState label="Loading placement drive" />
  }
  if (error) {
    return <ErrorState message={error} onRetry={retry} />
  }

  const { drive, eligibility } = data
  const canApply = eligibility.eligible && !drive.alreadyApplied

  return (
    <>
      <Link
        to="/student/drives"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-700"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All placement drives
      </Link>
      <PageHeader
        eyebrow={`${drive.companyName} · ${drive.driveStatus} drive`}
        title={drive.jobTitle}
        description={drive.jobRole}
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)]">
        <section className="space-y-5">
          <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-semibold text-slate-950">Drive overview</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <InfoTile icon={Building2} label="Company" value={drive.companyName} />
              <InfoTile icon={BriefcaseBusiness} label="Compensation" value={packageLabel(drive.packageLpa)} />
              <InfoTile icon={CalendarDays} label="Application deadline" value={new Date(drive.applicationDeadline).toLocaleString()} />
              <InfoTile icon={GraduationCap} label="Minimum CGPA" value={String(eligibility.criteria.minCgpa)} />
            </div>
            <div className="mt-5 border-t border-slate-100 pt-5">
              <h3 className="text-sm font-semibold text-slate-800">Eligible branches</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {eligibility.criteria.allowedBranches.map((branch) => (
                  <span key={branch} className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800">{branch}</span>
                ))}
              </div>
              <p className="mt-4 text-sm text-slate-600">
                Maximum backlogs: <span className="font-semibold text-slate-800">{eligibility.criteria.maxBacklogs}</span>
              </p>
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              {eligibility.eligible
                ? <BadgeCheck className="size-5 text-emerald-600" aria-hidden="true" />
                : <CircleAlert className="size-5 text-amber-600" aria-hidden="true" />}
              <h2 className="text-base font-semibold text-slate-950">Your eligibility</h2>
            </div>
            <p className={`mt-2 text-sm ${eligibility.eligible ? 'text-emerald-800' : 'text-amber-800'}`}>
              {eligibility.eligible
                ? 'Your current profile meets the placement criteria.'
                : 'Your current profile does not meet all placement criteria.'}
            </p>
            {eligibility.reasons.length ? (
              <ul className="mt-4 space-y-2">
                {eligibility.reasons.map((reason) => (
                  <li key={reason} className="flex items-start gap-2 text-sm text-slate-600">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-500" />
                    {reason}
                  </li>
                ))}
              </ul>
            ) : null}
          </article>
        </section>

        <aside className="h-fit rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Application</p>
          <h2 className="mt-2 text-lg font-semibold text-slate-950">
            {drive.alreadyApplied ? 'You have applied' : 'Ready to apply?'}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {drive.alreadyApplied
              ? 'Your application is already recorded. Follow its status from your application history.'
              : 'Applications are submitted once and checked against the eligibility rules by the placement service.'}
          </p>
          {applyError ? (
            <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800" role="alert">
              {applyError}
            </p>
          ) : null}
          <button
            type="button"
            onClick={handleApply}
            disabled={!canApply || submitting}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            {submitting ? 'Submitting…' : drive.alreadyApplied ? 'Already applied' : eligibility.eligible ? 'Submit application' : 'Not eligible to apply'}
          </button>
          <Link
            to="/student/applications"
            className="mt-3 inline-flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-blue-700"
          >
            View my applications
          </Link>
        </aside>
      </div>
    </>
  )
}

function InfoTile({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-blue-700 ring-1 ring-slate-200">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-800">{value}</p>
      </div>
    </div>
  )
}
