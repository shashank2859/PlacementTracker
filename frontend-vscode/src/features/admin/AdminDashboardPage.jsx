import {
  Building2,
  BriefcaseBusiness,
  ClipboardList,
  GraduationCap,
  UsersRound,
} from 'lucide-react'
import { useCallback } from 'react'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { StatCard } from '../../components/ui/StatCard.jsx'
import { useAsyncData } from '../../app/useAsyncData.js'
import { getAdminDashboard } from './adminApi.js'

export function AdminDashboardPage() {
  const loadData = useCallback(() => getAdminDashboard(), [])
  const { data, error, isLoading, retry } = useAsyncData(loadData)

  if (isLoading) {
    return <LoadingState label="Loading administration overview" />
  }
  if (error) {
    return <ErrorState message={error} onRetry={retry} />
  }

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Placement overview"
        description="A live snapshot of the totals exposed by the administration dashboard API."
      />
      <section
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
        aria-label="Administration metrics"
      >
        <StatCard
          label="Students"
          value={data.totalStudents}
          helper="Student profiles in PlaceTrack"
          icon={GraduationCap}
          tone="blue"
        />
        <StatCard
          label="Companies"
          value={data.totalCompanies}
          helper="Companies registered in the system"
          icon={Building2}
          tone="violet"
        />
        <StatCard
          label="Recruiters"
          value={data.totalRecruiters}
          helper="Recruiter accounts on the platform"
          icon={UsersRound}
          tone="emerald"
        />
        <StatCard
          label="Placement drives"
          value={data.totalPlacementDrives}
          helper="Drives created across all companies"
          icon={ClipboardList}
          tone="blue"
        />
        <StatCard
          label="Open drives"
          value={data.activePlacementDrives}
          helper="Active drives with OPEN status"
          icon={BriefcaseBusiness}
          tone="amber"
        />
      </section>
      <section className="mt-7 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-5 sm:p-7">
        <div className="flex items-start gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-blue-700 shadow-sm ring-1 ring-blue-100">
            <Building2 className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-slate-950">
              Program at a glance
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
              These five totals are loaded from the administration dashboard
              service. The backend does not currently expose admin application
              statistics, placement statistics, charts, or recent activity.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
