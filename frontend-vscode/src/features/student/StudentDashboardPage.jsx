import {
  ArrowUpRight,
  BriefcaseBusiness,
  FileCheck2,
  FileText,
  GraduationCap,
  UserRound,
} from 'lucide-react'
import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../app/providers/useAuth.js'
import { useAsyncData } from '../../app/useAsyncData.js'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import { ApplicationStatusBadge } from '../../components/ui/ApplicationStatusBadge.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { StatCard } from '../../components/ui/StatCard.jsx'
import { APPLICATION_STATUSES } from '../../constants/applicationStatuses.js'
import apiClient from '../../services/apiClient.js'

function formatPackage(value) {
  return `${new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 1,
  }).format(Number(value))} LPA`
}

export function StudentDashboardPage() {
  const { user } = useAuth()
  const loadData = useCallback(async () => {
    const [profileResponse, applicationsResponse, drivesResponse] =
      await Promise.all([
        apiClient.get('/students/me/dashboard'),
        apiClient.get('/students/me/applications'),
        apiClient.get('/students/me/drives'),
      ])

    return {
      profile: profileResponse.data,
      applications: applicationsResponse.data,
      drives: drivesResponse.data,
    }
  }, [])
  const { data, error, isLoading, retry } = useAsyncData(loadData)

  if (isLoading) {
    return <LoadingState label="Loading your placement overview" />
  }
  if (error) {
    return <ErrorState message={error} onRetry={retry} />
  }

  const { applications, drives, profile } = data
  const name = profile.fullName || user?.email?.split('@')[0] || 'there'
  const completionItems = [
    { label: 'Personal details', complete: Boolean(profile.fullName && profile.usn && profile.email) },
    { label: 'Academic details', complete: Boolean(profile.branch && profile.cgpa != null && profile.backlogs != null) },
    { label: 'Contact number', complete: Boolean(profile.phone) },
    { label: 'Resume', complete: profile.resumeUploaded },
  ]
  const completedItems = completionItems.filter((item) => item.complete).length
  const completion = Math.round((completedItems / completionItems.length) * 100)
  const selectedApplications = applications.filter((item) => item.status === 'SELECTED').length
  const activeApplications = applications.filter((item) =>
    ['APPLIED', 'SHORTLISTED', 'INTERVIEW'].includes(item.status),
  ).length

  return (
    <>
      <PageHeader
        eyebrow="Student workspace"
        title={`Good to see you, ${name}`}
        description="Keep your profile ready and stay up to date with placement opportunities."
      />

      <section
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Placement summary"
      >
        <StatCard
          label="Available drives"
          value={drives.length}
          helper="Open opportunities matching your profile"
          icon={BriefcaseBusiness}
          tone="blue"
        />
        <StatCard
          label="Applications"
          value={applications.length}
          helper="Your submitted placement applications"
          icon={FileText}
          tone="violet"
        />
        <StatCard
          label="In progress"
          value={activeApplications}
          helper="Applied, shortlisted, or interview stage"
          icon={FileText}
          tone="amber"
        />
        <StatCard
          label="Selected"
          value={selectedApplications}
          helper="Applications marked selected"
          icon={FileCheck2}
          tone="emerald"
        />
        <StatCard
          label="Resume"
          value={profile.resumeUploaded ? 'Ready' : 'Missing'}
          helper={profile.resumeUploaded ? 'Resume on file' : 'Upload to complete your profile'}
          icon={FileCheck2}
          tone={profile.resumeUploaded ? 'emerald' : 'amber'}
        />
        <StatCard
          label="Academic profile"
          value={profile.cgpa == null ? '—' : Number(profile.cgpa).toFixed(2)}
          helper={`${profile.branch} · ${profile.backlogs} backlogs`}
          icon={GraduationCap}
          tone="blue"
        />
      </section>

      <section
        className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5"
        aria-label="Application status summary"
      >
        {APPLICATION_STATUSES.map((status) => (
          <div
            key={status}
            className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-4 py-3"
          >
            <span className="text-xs font-semibold text-slate-500">{status}</span>
            <span className="text-lg font-semibold text-slate-900">
              {applications.filter((application) => application.status === status).length}
            </span>
          </div>
        ))}
      </section>

      <section className="mt-7 grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.025] sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-950">
                Available placement drives
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Opportunities currently open to your profile
              </p>
            </div>
            <Link to="/student/drives" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-900">
              Browse drives <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          {drives.length ? (
            <div className="divide-y divide-slate-100">
              {drives.slice(0, 5).map((drive) => (
                <div
                  key={drive.driveId}
                  className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {drive.jobTitle}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">{drive.companyName}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span className="text-sm font-semibold text-slate-700">
                      {formatPackage(drive.packageLpa)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        drive.eligible
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {drive.eligible ? 'Eligible' : 'Review criteria'}
                      <ArrowUpRight className="size-3" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No open drives right now"
              description="New placement opportunities will appear here when they match your profile."
              icon={BriefcaseBusiness}
            />
          )}
        </article>

        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[0.025] sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-950">
                Recent applications
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Track the latest status of your applications
              </p>
            </div>
            <span className="grid size-9 place-items-center rounded-xl bg-violet-50 text-violet-700">
              <FileText className="size-[18px]" aria-hidden="true" />
            </span>
          </div>
          {applications.length ? (
            <div className="space-y-3">
              {applications.slice(0, 5).map((application) => (
                <Link
                  key={application.applicationId}
                  to={`/student/applications/${application.applicationId}`}
                  className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3.5 py-3 transition hover:bg-blue-50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {application.jobTitle}
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {application.companyName} · {new Date(application.appliedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <ApplicationStatusBadge status={application.status} />
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Nothing submitted yet"
              description="When you apply to a placement drive, its progress will show up here."
              icon={FileText}
            />
          )}
        </article>
      </section>

      <section className="mt-5 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-blue-700 shadow-sm ring-1 ring-blue-100">
              <UserRound className="size-[18px]" aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-900">Profile completion</h2>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-blue-800 ring-1 ring-blue-100">
                  {completion}%
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                {profile.usn} <span className="px-1 text-slate-300">·</span>
                {profile.branch} <span className="px-1 text-slate-300">·</span>
                {profile.cgpa == null ? 'CGPA not set' : `CGPA ${profile.cgpa}`}
              </p>
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:min-w-[26rem]">
            {completionItems.map((item) => (
              <p key={item.label} className="flex items-center gap-2 text-xs font-medium text-slate-600">
                <span className={`grid size-4 place-items-center rounded-full ${
                  item.complete ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-slate-400 ring-1 ring-slate-200'
                }`}>
                  {item.complete ? <FileCheck2 className="size-3" aria-hidden="true" /> : <span className="size-1 rounded-full bg-current" />}
                </span>
                {item.label}{item.label === 'Contact number' ? ' (optional)' : ''}
              </p>
            ))}
          </div>
          <Link
            to="/student/profile"
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-blue-800 hover:bg-blue-50"
          >
            Complete profile
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-white ring-1 ring-blue-100">
          <div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${completion}%` }} />
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Based on the student profile fields currently supported by the backend.
        </p>
      </section>
    </>
  )
}
