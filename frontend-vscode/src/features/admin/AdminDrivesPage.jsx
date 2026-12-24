import { ArrowUpRight, BriefcaseBusiness, Plus, Search } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAsyncData } from '../../app/useAsyncData.js'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { Pagination } from '../../components/ui/Pagination.jsx'
import { getAdminDrives } from './adminApi.js'

const EMPTY_DRIVES = []
const PAGE_SIZE = 10

export function AdminDrivesPage() {
  const loadDrives = useCallback(() => getAdminDrives(), [])
  const { data, error, isLoading, retry } = useAsyncData(loadDrives)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [page, setPage] = useState(1)
  const drives = data ?? EMPTY_DRIVES

  const filteredDrives = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()
    return drives.filter((drive) => {
      const matchesSearch = `${drive.title} ${drive.role} ${drive.companyName}`
        .toLowerCase()
        .includes(searchTerm)
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'OPEN' && drive.active && drive.status === 'OPEN') ||
        (statusFilter === 'CLOSED' && drive.active && drive.status === 'CLOSED') ||
        (statusFilter === 'INACTIVE' && !drive.active)
      return matchesSearch && matchesStatus
    })
  }, [drives, query, statusFilter])
  const pageCount = Math.max(1, Math.ceil(filteredDrives.length / PAGE_SIZE))
  const visibleDrives = filteredDrives.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  )

  if (isLoading) {
    return <LoadingState label="Loading placement drives" />
  }
  if (error) {
    return <ErrorState message={error} onRetry={retry} />
  }

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Placement drives"
        description="Create and manage drives using the fields and status operations provided by the backend."
        actions={
          <Link
            to="/admin/drives/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
          >
            <Plus className="size-4" aria-hidden="true" />
            Create drive
          </Link>
        }
      />
      <section className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search placement drives</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
            placeholder="Search title, role, or company"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
          />
        </label>
        <label className="sm:w-48">
          <span className="sr-only">Filter drives by status</span>
          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value)
              setPage(1)
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          >
            <option value="ALL">All drives</option>
            <option value="OPEN">Open</option>
            <option value="CLOSED">Closed</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </label>
        <span className="px-1 text-xs font-medium text-slate-500">{filteredDrives.length} results</span>
      </section>

      {filteredDrives.length ? (
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[54rem] border-collapse text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3.5">Drive</th>
                  <th className="px-5 py-3.5">Company</th>
                  <th className="px-5 py-3.5">Package</th>
                  <th className="px-5 py-3.5">Deadline</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5"><span className="sr-only">Details</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleDrives.map((drive) => (
                  <tr key={drive.id} className="text-sm">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">{drive.title}</p>
                      <p className="mt-1 text-xs text-slate-500">{drive.role} · #{drive.id}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-700">{drive.companyName}</td>
                    <td className="px-5 py-4 text-slate-700">{drive.packageLpa} LPA</td>
                    <td className="px-5 py-4 text-slate-600">{formatDate(drive.deadline)}</td>
                    <td className="px-5 py-4"><DriveStatus drive={drive} /></td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        to={`/admin/drives/${drive.id}`}
                        className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:text-blue-900"
                      >
                        Details <ArrowUpRight className="size-4" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={page}
            pageCount={pageCount}
            totalItems={filteredDrives.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </section>
      ) : (
        <EmptyState
          title={drives.length ? 'No matching drives' : 'No placement drives yet'}
          description={
            drives.length
              ? 'Change the search or status filter.'
              : 'Drives created for active companies will appear here.'
          }
          icon={BriefcaseBusiness}
        />
      )}
      <p className="mt-4 text-xs text-slate-500">
        Pagination is applied locally because the admin endpoint returns an unpaged list. Inactive drives cannot be reopened through the API.
      </p>
    </>
  )
}

export function DriveStatus({ drive }) {
  const label = !drive.active ? 'Inactive' : drive.status
  const tone = !drive.active
    ? 'bg-slate-100 text-slate-600'
    : drive.status === 'OPEN'
      ? 'bg-emerald-50 text-emerald-700'
      : 'bg-amber-50 text-amber-800'
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{label}</span>
}

function formatDate(value) {
  if (!value) {
    return '—'
  }
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date)
}
