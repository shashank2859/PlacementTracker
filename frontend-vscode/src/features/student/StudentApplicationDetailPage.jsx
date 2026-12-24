import { ArrowLeft, BriefcaseBusiness, CalendarClock, Building2 } from 'lucide-react'
import { useCallback } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAsyncData } from '../../app/useAsyncData.js'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import { ApplicationStatusBadge } from '../../components/ui/ApplicationStatusBadge.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { getStudentApplication } from './studentApi.js'

export function StudentApplicationDetailPage() {
  const { applicationId } = useParams()
  const location = useLocation()
  const loadApplication = useCallback(
    () => getStudentApplication(applicationId),
    [applicationId],
  )
  const { data, error, isLoading, retry } = useAsyncData(loadApplication)

  if (isLoading) {
    return <LoadingState label="Loading application details" />
  }
  if (error) {
    return <ErrorState message={error} onRetry={retry} />
  }

  return (
    <>
      <Link
        to="/student/applications"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-700"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        My applications
      </Link>
      {location.state?.justApplied ? (
        <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800" role="status">
          Your application was submitted successfully.
        </div>
      ) : null}
      <PageHeader
        eyebrow={`Application #${data.applicationId}`}
        title={data.jobTitle}
        description={`Applied to ${data.companyName}`}
      />

      <section className="max-w-3xl rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-5 border-b border-slate-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700">
              <BriefcaseBusiness className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-slate-950">Application status</h2>
              <p className="mt-1 text-sm text-slate-500">The latest status reported by the placement system.</p>
            </div>
          </div>
          <ApplicationStatusBadge status={data.status} />
        </div>

        <div className="grid gap-4 pt-5 sm:grid-cols-2">
          <DetailItem icon={Building2} label="Company" value={data.companyName} />
          <DetailItem
            icon={BriefcaseBusiness}
            label="Package"
            value={`${new Intl.NumberFormat('en-IN', {
              maximumFractionDigits: 1,
            }).format(Number(data.packageLpa))} LPA`}
          />
          <DetailItem
            icon={CalendarClock}
            label="Submitted"
            value={new Date(data.appliedAt).toLocaleString()}
          />
          <DetailItem icon={BriefcaseBusiness} label="Drive reference" value={`#${data.driveId}`} />
        </div>
      </section>
    </>
  )
}

function DetailItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
      <Icon className="mt-0.5 size-4 shrink-0 text-slate-500" aria-hidden="true" />
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="mt-1 text-sm font-semibold text-slate-800">{value}</p>
      </div>
    </div>
  )
}
