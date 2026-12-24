import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  GraduationCap,
  UsersRound,
} from 'lucide-react'
import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAsyncData } from '../../app/useAsyncData.js'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { DriveStatusBadge } from '../../components/ui/DriveStatusBadge.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { StatCard } from '../../components/ui/StatCard.jsx'
import { getDriveApplicants, getRecruiterDrive } from './recruiterApi.js'

export function RecruiterDriveDetailPage() {
  const { driveId } = useParams()
  const loadDrive = useCallback(async () => {
    const [drive, applicants] = await Promise.all([
      getRecruiterDrive(driveId),
      getDriveApplicants(driveId),
    ])
    return { drive, applicants }
  }, [driveId])
  const { data, error, isLoading, retry } = useAsyncData(loadDrive)

  if (isLoading) {
    return <LoadingState label="Loading drive and applicant overview" />
  }
  if (error) {
    return <ErrorState message={error} onRetry={retry} />
  }

  const { drive, applicants } = data

  return (
    <>
      <Link
        to="/recruiter/drives"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Company drives
      </Link>
      <PageHeader
        eyebrow={`${drive.companyName} · Drive #${drive.id}`}
        title={drive.title}
        description={drive.role}
        actions={<DriveStatusBadge drive={drive} />}
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Applicants"
          value={applicants.length}
          helper="Applications received for this drive"
          icon={UsersRound}
          tone="blue"
        />
        <StatCard
          label="Package"
          value={`${new Intl.NumberFormat('en-IN', {
            maximumFractionDigits: 1,
          }).format(Number(drive.packageLpa))} LPA`}
          helper="Compensation listed for the role"
          icon={BriefcaseBusiness}
          tone="violet"
        />
        <StatCard
          label="Deadline"
          value={new Date(drive.deadline).toLocaleDateString()}
          helper="Application deadline"
          icon={CalendarDays}
          tone="amber"
        />
      </section>

      <section className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)]">
        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-semibold text-slate-950">Eligibility criteria</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Criterion icon={GraduationCap} label="Minimum CGPA" value={String(drive.minimumCgpa)} />
            <Criterion icon={UsersRound} label="Maximum backlogs" value={String(drive.maximumBacklogs)} />
          </div>
          <div className="mt-5">
            <p className="text-sm font-semibold text-slate-800">Allowed branches</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {drive.allowedBranches.map((branch) => (
                <span key={branch} className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800">{branch}</span>
              ))}
            </div>
          </div>
        </article>

        <article className="flex flex-col justify-between rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-5 sm:p-6">
          <div>
            <h2 className="text-base font-semibold text-slate-950">Applicants for this drive</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Review applicant details and application statuses returned by the recruiter API.
            </p>
          </div>
          <Link
            to={`/recruiter/drives/${drive.id}/applicants`}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
          >
            View {applicants.length} applicants
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </article>
      </section>

      <p className="mt-5 text-sm text-slate-500">
        This drive is view-only for recruiter accounts; edit and status controls are not exposed by the current recruiter API.
      </p>
    </>
  )
}

function Criterion({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3.5">
      <Icon className="size-4 text-slate-500" aria-hidden="true" />
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="mt-1 text-sm font-semibold text-slate-800">{value}</p>
      </div>
    </div>
  )
}
