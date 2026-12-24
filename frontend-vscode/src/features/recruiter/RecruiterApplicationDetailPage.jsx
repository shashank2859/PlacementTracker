import {
  ArrowLeft,
  CalendarClock,
  FileCheck2,
  FileWarning,
  GraduationCap,
  Phone,
  UserRound,
} from 'lucide-react'
import { useCallback } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAsyncData } from '../../app/useAsyncData.js'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import { ApplicationStatusBadge } from '../../components/ui/ApplicationStatusBadge.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { getRecruiterApplicant } from './recruiterApi.js'

export function RecruiterApplicationDetailPage() {
  const { applicationId } = useParams()
  const location = useLocation()
  const loadApplicant = useCallback(
    () => getRecruiterApplicant(applicationId),
    [applicationId],
  )
  const { data, error, isLoading, retry } = useAsyncData(loadApplicant)

  if (isLoading) {
    return <LoadingState label="Loading applicant details" />
  }
  if (error) {
    return <ErrorState message={error} onRetry={retry} />
  }

  const backToDrive =
    location.state?.driveId != null
      ? `/recruiter/drives/${location.state.driveId}/applicants`
      : '/recruiter/drives'

  return (
    <>
      <Link
        to={backToDrive}
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {location.state?.driveTitle
          ? `Back to ${location.state.driveTitle} applicants`
          : 'Company drives'}
      </Link>
      <PageHeader
        eyebrow={`Applicant · ${data.usn}`}
        title={data.studentName}
        description={`Application #${data.applicationId} · ${data.branch}`}
        actions={<ApplicationStatusBadge status={data.status} />}
      />

      <section className="max-w-4xl rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
        <h2 className="text-base font-semibold text-slate-950">Applicant information</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <ApplicantDetail icon={UserRound} label="Student" value={data.studentName} />
          <ApplicantDetail icon={GraduationCap} label="USN and branch" value={`${data.usn} · ${data.branch}`} />
          <ApplicantDetail
            icon={GraduationCap}
            label="Academic record"
            value={`CGPA ${data.cgpa ?? '—'} · ${data.backlogs} backlogs`}
          />
          <ApplicantDetail icon={Phone} label="Phone" value={data.phone || 'Not provided'} />
          <ApplicantDetail
            icon={CalendarClock}
            label="Applied at"
            value={new Date(data.appliedAt).toLocaleString()}
          />
          <ApplicantDetail
            icon={data.resumeAvailable ? FileCheck2 : FileWarning}
            label="Resume"
            value={data.resumeAvailable ? 'Available on student profile' : 'Not uploaded'}
          />
        </div>
        <p className="mt-5 rounded-xl bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-600">
          Applicant details and status are view-only. Resume download and status changes are not exposed by the current recruiter API.
        </p>
      </section>
    </>
  )
}

function ApplicantDetail({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-100 p-4">
      <Icon className="mt-0.5 size-4 shrink-0 text-slate-500" aria-hidden="true" />
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="mt-1 text-sm font-semibold text-slate-800">{value}</p>
      </div>
    </div>
  )
}
