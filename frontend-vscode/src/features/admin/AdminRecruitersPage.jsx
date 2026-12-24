import { ArrowUpRight, Search, UsersRound } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAsyncData } from '../../app/useAsyncData.js'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { Pagination } from '../../components/ui/Pagination.jsx'
import { getAdminRecruiters } from './adminApi.js'

const EMPTY_RECRUITERS = []
const PAGE_SIZE = 10

export function AdminRecruitersPage() {
  const loadRecruiters = useCallback(() => getAdminRecruiters(), [])
  const { data, error, isLoading, retry } = useAsyncData(loadRecruiters)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [page, setPage] = useState(1)
  const recruiters = data ?? EMPTY_RECRUITERS

  const filteredRecruiters = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()
    return recruiters.filter((recruiter) => {
      const matchesSearch = `${recruiter.email} ${recruiter.companyName || ''}`
        .toLowerCase()
        .includes(searchTerm)
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ENABLED' && recruiter.enabled) ||
        (statusFilter === 'DISABLED' && !recruiter.enabled)
      return matchesSearch && matchesStatus
    })
  }, [query, recruiters, statusFilter])
  const pageCount = Math.max(1, Math.ceil(filteredRecruiters.length / PAGE_SIZE))
  const visibleRecruiters = filteredRecruiters.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  )

  if (isLoading) {
    return <LoadingState label="Loading recruiters" />
  }
  if (error) {
    return <ErrorState message={error} onRetry={retry} />
  }

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Recruiters"
        description="Manage recruiter accounts and their company assignments."
        actions={
          <Link
            to="/admin/recruiters/new"
            className="inline-flex items-center justify-center rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Add recruiter
          </Link>
        }
      />
      <section className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search recruiters</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
            placeholder="Search recruiter email or company"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
          />
        </label>
        <label className="sm:w-44">
          <span className="sr-only">Filter recruiters by status</span>
          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value)
              setPage(1)
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          >
            <option value="ALL">All statuses</option>
            <option value="ENABLED">Enabled</option>
            <option value="DISABLED">Disabled</option>
          </select>
        </label>
        <span className="px-1 text-xs font-medium text-slate-500">
          {filteredRecruiters.length} results
        </span>
      </section>

      {filteredRecruiters.length ? (
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[42rem] border-collapse text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3.5">Recruiter</th>
                  <th className="px-5 py-3.5">Company</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Account</th>
                  <th className="px-5 py-3.5"><span className="sr-only">Details</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleRecruiters.map((recruiter) => (
                  <tr key={recruiter.id} className="text-sm">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">{recruiter.email}</p>
                      <p className="mt-1 text-xs text-slate-500">Recruiter #{recruiter.id}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-700">
                      {recruiter.companyName || `Company #${recruiter.companyId}`}
                    </td>
                    <td className="px-5 py-4 text-slate-600">{recruiter.role}</td>
                    <td className="px-5 py-4">
                      <RecruiterStatus enabled={recruiter.enabled} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        to={`/admin/recruiters/${recruiter.id}`}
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
            totalItems={filteredRecruiters.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </section>
      ) : (
        <EmptyState
          title={recruiters.length ? 'No matching recruiters' : 'No recruiters yet'}
          description={
            recruiters.length
              ? 'Change the search or account-status filter.'
              : 'Recruiter accounts you create will appear here.'
          }
          icon={UsersRound}
        />
      )}
      <p className="mt-4 text-xs text-slate-500">
        The API supports enabled/disabled account management and deactivation; it has no separate recruiter approval workflow. Pagination is local.
      </p>
    </>
  )
}

export function RecruiterStatus({ enabled }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
      enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
    }`}>
      {enabled ? 'Enabled' : 'Disabled'}
    </span>
  )
}
