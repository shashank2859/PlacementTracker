import { ArrowUpRight, Building2, Plus, Search } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAsyncData } from '../../app/useAsyncData.js'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { Pagination } from '../../components/ui/Pagination.jsx'
import { getAdminCompanies } from './adminApi.js'

const EMPTY_COMPANIES = []
const PAGE_SIZE = 10

export function AdminCompaniesPage() {
  const loadCompanies = useCallback(() => getAdminCompanies(), [])
  const { data, error, isLoading, retry } = useAsyncData(loadCompanies)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [page, setPage] = useState(1)
  const companies = data ?? EMPTY_COMPANIES

  const filteredCompanies = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()
    return companies.filter((company) => {
      const matchesSearch = `${company.name} ${company.website || ''}`
        .toLowerCase()
        .includes(searchTerm)
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' && company.active) ||
        (statusFilter === 'INACTIVE' && !company.active)
      return matchesSearch && matchesStatus
    })
  }, [companies, query, statusFilter])
  const pageCount = Math.max(1, Math.ceil(filteredCompanies.length / PAGE_SIZE))
  const visibleCompanies = filteredCompanies.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  )

  if (isLoading) {
    return <LoadingState label="Loading companies" />
  }
  if (error) {
    return <ErrorState message={error} onRetry={retry} />
  }

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Companies"
        description="Register companies and manage the active status supported by the admin API."
        actions={
          <Link
            to="/admin/companies/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add company
          </Link>
        }
      />

      <section className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search companies</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
            placeholder="Search company name or website"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
          />
        </label>
        <label className="sm:w-44">
          <span className="sr-only">Filter companies by status</span>
          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value)
              setPage(1)
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          >
            <option value="ALL">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </label>
        <span className="px-1 text-xs font-medium text-slate-500">
          {filteredCompanies.length} results
        </span>
      </section>

      {filteredCompanies.length ? (
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[42rem] border-collapse text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3.5">Company</th>
                  <th className="px-5 py-3.5">Website</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5"><span className="sr-only">Details</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleCompanies.map((company) => (
                  <tr key={company.id} className="text-sm">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">{company.name}</p>
                      <p className="mt-1 text-xs text-slate-500">Company #{company.id}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{company.website || '—'}</td>
                    <td className="px-5 py-4">
                      <CompanyStatus active={company.active} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        to={`/admin/companies/${company.id}`}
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
            totalItems={filteredCompanies.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </section>
      ) : (
        <EmptyState
          title={companies.length ? 'No matching companies' : 'No companies yet'}
          description={
            companies.length
              ? 'Change the search or status filter.'
              : 'Companies you register will appear in this directory.'
          }
          icon={Building2}
        />
      )}
      <p className="mt-4 text-xs text-slate-500">
        The API registers companies directly as active. It does not expose a pending registration or approve/reject workflow. Pagination is local because the endpoint returns the full list.
      </p>
    </>
  )
}

export function CompanyStatus({ active }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
      active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
    }`}>
      {active ? 'Active' : 'Inactive'}
    </span>
  )
}
