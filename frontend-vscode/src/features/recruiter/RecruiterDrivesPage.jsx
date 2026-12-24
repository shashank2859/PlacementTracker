import { ArrowUpRight, BriefcaseBusiness, Search } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAsyncData } from '../../app/useAsyncData.js'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import { DriveStatusBadge } from '../../components/ui/DriveStatusBadge.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { getRecruiterDrives } from './recruiterApi.js'

const DRIVE_FILTERS = ['ALL', 'OPEN', 'CLOSED', 'INACTIVE']
const EMPTY_DRIVES = []

export function RecruiterDrivesPage() {
  const loadDrives = useCallback(() => getRecruiterDrives(), [])
  const { data, error, isLoading, retry } = useAsyncData(loadDrives)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const drives = data ?? EMPTY_DRIVES

  const visibleDrives = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()
    return drives.filter((drive) => {
      const matchesSearch = `${drive.title} ${drive.role} ${drive.companyName}`
        .toLowerCase()
        .includes(searchTerm)
      const driveState = drive.active ? drive.status : 'INACTIVE'
      return (
        matchesSearch &&
        (statusFilter === 'ALL' || driveState === statusFilter)
      )
    })
  }, [drives, query, statusFilter])

  if (isLoading) {
    return <LoadingState label="Loading company placement drives" />
  }
  if (error) {
    return <ErrorState message={error} onRetry={retry} />
  }

  return (
    <>
      <PageHeader
        eyebrow="Recruiter workspace"
        title="Placement drives"
        description="Review your company's drives and see applicant activity."
      />
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search placement drives</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search title, role, or company"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
          />
        </label>
        <label className="sm:w-48">
          <span className="sr-only">Filter drives by status</span>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          >
            {DRIVE_FILTERS.map((filter) => (
              <option key={filter} value={filter}>
                {filter === 'ALL' ? 'All statuses' : filter}
              </option>
            ))}
          </select>
        </label>
        <span className="px-1 text-xs font-medium text-slate-500">
          {visibleDrives.length} shown
        </span>
      </div>

      {visibleDrives.length ? (
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[46rem] border-collapse text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3.5">Drive</th>
                  <th className="px-5 py-3.5">Package</th>
                  <th className="px-5 py-3.5">Deadline</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleDrives.map((drive) => (
                  <tr key={drive.id} className="text-sm">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">{drive.title}</p>
                      <p className="mt-1 text-xs text-slate-500">{drive.companyName} · {drive.role}</p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-700">
                      {new Intl.NumberFormat('en-IN', {
                        maximumFractionDigits: 1,
                      }).format(Number(drive.packageLpa))} LPA
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {new Date(drive.deadline).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4">
                      <DriveStatusBadge drive={drive} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        to={`/recruiter/drives/${drive.id}`}
                        className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:text-blue-900"
                      >
                        Details
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <EmptyState
          title={drives.length ? 'No matching drives' : 'No drives found'}
          description={
            drives.length
              ? 'Adjust your search or status filter.'
              : 'Drives assigned to your company will appear here.'
          }
          icon={BriefcaseBusiness}
        />
      )}
      <p className="mt-4 text-sm text-slate-500">
        Drive creation, editing, and open/close controls are not available to the recruiter role in the current API.
      </p>
    </>
  )
}
