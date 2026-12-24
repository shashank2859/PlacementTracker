import {
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  CircleCheck,
  Clock3,
  UsersRound,
} from 'lucide-react'
import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useAsyncData } from '../../app/useAsyncData.js'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import { ApplicationStatusBadge } from '../../components/ui/ApplicationStatusBadge.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { StatCard } from '../../components/ui/StatCard.jsx'
import { APPLICATION_STATUSES } from '../../constants/applicationStatuses.js'
import { getDriveApplicants, getRecruiterDrives, getRecruiterProfile } from './recruiterApi.js'

export function RecruiterDashboardPage() {
  const loadData = useCallback(async () => {
    const [profile, drives] = await Promise.all([
      getRecruiterProfile(),
      getRecruiterDrives(),
    ])
    const applicantLists = await Promise.all(
      drives.map((drive) => getDriveApplicants(drive.id)),
    )
    const activity = applicantLists.flatMap((applicants, index) =>
      applicants.map((applicant) => ({
        ...applicant,
        driveId: drives[index].id,
        driveTitle: drives[index].title,
      })),
    )
    return { profile, drives, activity }
  }, [])
  const { data, error, isLoading, retry } = useAsyncData(loadData)

  if (isLoading) {
    return <LoadingState label="Loading recruiter overview" />
  }
  if (error) {
    return <ErrorState message={error} onRetry={retry} />
  }

  const { activity, drives, profile } = data
  const activeDrives = drives.filter((drive) => drive.active)
  const openDrives = activeDrives.filter((drive) => drive.status === 'OPEN')
  const recentActivity = [...activity]
    .sort((left, right) => new Date(right.appliedAt) - new Date(left.appliedAt))
    .slice(0, 6)

  return (
    <>
      <PageHeader
        eyebrow="Recruiter workspace"
        title={`Welcome, ${profile.name}`}
        description={`Your placement activity for ${profile.companyName}.`}
        actions={
          <Link
            to="/recruiter/company"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Building2 className="size-4" aria-hidden="true" />
            Company profile
          </Link>
        }
      />

      {!profile.companyActive ? (
        <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
          The company associated with your account is marked inactive.
        </div>
      ) : null}

      <section
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Recruiter metrics"
      >
        <StatCard
          label="Placement drives"
          value={drives.length}
          helper="Drives associated with your company"
          icon={BriefcaseBusiness}
          tone="blue"
        />
        <StatCard
          label="Active drives"
          value={activeDrives.length}
          helper="Drives that have not been deactivated"
          icon={CircleCheck}
          tone="emerald"
        />
        <StatCard
          label="Open for applications"
          value={openDrives.length}
          helper="Active drives in the open status"
          icon={Clock3}
          tone="violet"
        />
        <StatCard
          label="Applicants"
          value={activity.length}
          helper="Applications across your company drives"
          icon={UsersRound}
          tone="amber"
        />
      </section>

      <section
        className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5"
        aria-label="Applicants by status"
      >
        {APPLICATION_STATUSES.map((status) => (
          <div
            key={status}
            className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-4 py-3"
          >
            <span className="text-xs font-semibold text-slate-500">{status}</span>
            <span className="text-lg font-semibold text-slate-900">
              {activity.filter((applicant) => applicant.status === status).length}
            </span>
          </div>
        ))}
      </section>

      <section className="mt-7 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-950">Recent application activity</h2>
            <p className="mt-1 text-sm text-slate-500">
              Latest applicants and statuses from your company's drives
            </p>
          </div>
          <Link
            to="/recruiter/drives"
            className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-blue-700 hover:text-blue-900"
          >
            Browse drives
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {recentActivity.length ? (
          <div className="divide-y divide-slate-100">
            {recentActivity.map((applicant) => (
              <Link
                key={applicant.applicationId}
                to={`/recruiter/applications/${applicant.applicationId}`}
                state={{
                  driveId: applicant.driveId,
                  driveTitle: applicant.driveTitle,
                }}
                className="flex flex-col gap-3 py-4 transition first:pt-0 last:pb-0 hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between sm:px-2"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-sm font-bold text-blue-800">
                    {applicant.studentName.charAt(0).toUpperCase()}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-slate-900">
                      {applicant.studentName}
                    </span>
                    <span className="mt-1 block truncate text-xs text-slate-500">
                      {applicant.usn} · {applicant.driveTitle}
                    </span>
                  </span>
                </span>
                <span className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="text-xs text-slate-500">
                    {new Date(applicant.appliedAt).toLocaleDateString()}
                  </span>
                  <ApplicationStatusBadge status={applicant.status} />
                  <ArrowUpRight className="hidden size-4 text-slate-400 sm:block" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            title={drives.length ? 'No applicants yet' : 'No placement drives yet'}
            description={
              drives.length
                ? 'New student applications will appear here as they are submitted.'
                : 'Placement drives associated with your company will appear here.'
            }
            icon={UsersRound}
          />
        )}
      </section>

      <p className="mt-4 text-sm text-slate-500">
        Applicant totals and activity are assembled from the recruiter-authorized per-drive applicant endpoints.
      </p>
    </>
  )
}
