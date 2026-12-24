import {
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  Search,
} from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAsyncData } from '../../app/useAsyncData.js'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { getAvailableDrives } from './studentApi.js'

const EMPTY_DRIVES = []

function packageLabel(value) {
  return `${new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 1,
  }).format(Number(value))} LPA`
}

function deadlineLabel(value) {
  return new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function StudentDrivesPage() {
  const loadDrives = useCallback(() => getAvailableDrives(), [])
  const { data, error, isLoading, retry } = useAsyncData(loadDrives)
  const drives = data ?? EMPTY_DRIVES
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('ALL')

  const visibleDrives = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()
    return drives.filter((drive) => {
      const matchesSearch = [
        drive.companyName,
        drive.jobTitle,
        drive.jobRole,
        ...(drive.allowedBranches || []),
      ]
        .join(' ')
        .toLowerCase()
        .includes(searchTerm)
      const matchesFilter =
        filter === 'ALL' ||
        (filter === 'ELIGIBLE' && drive.eligible) ||
        (filter === 'NOT_APPLIED' && !drive.alreadyApplied)
      return matchesSearch && matchesFilter
    })
  }, [drives, filter, query])

  if (isLoading) {
    return <LoadingState label="Loading available placement drives" />
  }
  if (error) {
    return <ErrorState message={error} onRetry={retry} />
  }

  return (
    <>
      <PageHeader
        eyebrow="Student workspace"
        title="Placement drives"
        description="Explore currently open drives. Eligibility and already-applied status come from your placement profile."
      />

      <section className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search drives</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search role, company, or branch"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
          />
        </label>
        <label className="sm:w-52">
          <span className="sr-only">Filter drives</span>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          >
            <option value="ALL">All open drives</option>
            <option value="ELIGIBLE">Eligible for me</option>
            <option value="NOT_APPLIED">Not yet applied</option>
          </select>
        </label>
        <span className="px-1 text-xs font-medium text-slate-500">
          {visibleDrives.length} {visibleDrives.length === 1 ? 'drive' : 'drives'}
        </span>
      </section>

      {visibleDrives.length ? (
        <section className="grid gap-4 lg:grid-cols-2" aria-label="Available drives">
          {visibleDrives.map((drive) => (
            <article
              key={drive.driveId}
              className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md sm:p-6"
            >
              <div className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700">
                  <Building2 className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-semibold text-slate-950">
                        {drive.jobTitle}
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">{drive.companyName}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        drive.eligible
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {drive.eligible ? 'Eligible' : 'Not eligible'}
                    </span>
                  </div>
                  <p className="mt-4 text-sm font-medium text-slate-700">{drive.jobRole}</p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5">
                <div>
                  <p className="text-xs text-slate-500">Package</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">{packageLabel(drive.packageLpa)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Apply by</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">{deadlineLabel(drive.applicationDeadline)}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {(drive.allowedBranches || []).map((branch) => (
                  <span key={branch} className="rounded-md bg-blue-50 px-2 py-1 text-[11px] font-semibold text-blue-800">
                    {branch}
                  </span>
                ))}
              </div>

              <div className="mt-auto flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between sm:pt-5">
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <BriefcaseBusiness className="size-3.5" aria-hidden="true" />
                  {drive.alreadyApplied ? 'Application submitted' : 'Applications open'}
                </p>
                <Link
                  to={`/student/drives/${drive.driveId}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  View drive
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <EmptyState
          title={drives.length ? 'No matching drives' : 'No open drives right now'}
          description={
            drives.length
              ? 'Try another search or filter to see more placement opportunities.'
              : 'New drives will appear here when they are open and accepting applications.'
          }
          icon={BriefcaseBusiness}
        />
      )}
    </>
  )
}
