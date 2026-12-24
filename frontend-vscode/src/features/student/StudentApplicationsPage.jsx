import { ArrowUpRight, FileText, Search } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAsyncData } from '../../app/useAsyncData.js'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import { ApplicationStatusBadge } from '../../components/ui/ApplicationStatusBadge.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { APPLICATION_STATUSES } from '../../constants/applicationStatuses.js'
import { getStudentApplications } from './studentApi.js'

const EMPTY_APPLICATIONS = []

export function StudentApplicationsPage() {
  const loadApplications = useCallback(() => getStudentApplications(), [])
  const { data, error, isLoading, retry } = useAsyncData(loadApplications)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const applications = data ?? EMPTY_APPLICATIONS

  const visibleApplications = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()
    return applications.filter((application) => {
      const matchesSearch = `${application.companyName} ${application.jobTitle}`
        .toLowerCase()
        .includes(searchTerm)
      return (
        matchesSearch &&
        (statusFilter === 'ALL' || application.status === statusFilter)
      )
    })
  }, [applications, query, statusFilter])

  if (isLoading) {
    return <LoadingState label="Loading your applications" />
  }
  if (error) {
    return <ErrorState message={error} onRetry={retry} />
  }

  return (
    <>
      <PageHeader
        eyebrow="Student workspace"
        title="My applications"
        description="Review your placement application history and follow each status."
      />
      <section className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search applications</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search company or role"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
          />
        </label>
        <label className="sm:w-52">
          <span className="sr-only">Filter by application status</span>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          >
            <option value="ALL">All statuses</option>
            {APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </label>
        <span className="px-1 text-xs font-medium text-slate-500">
          {visibleApplications.length} shown
        </span>
      </section>

      {visibleApplications.length ? (
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[42rem] border-collapse text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3.5">Position</th>
                  <th className="px-5 py-3.5">Package</th>
                  <th className="px-5 py-3.5">Applied</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5"><span className="sr-only">Details</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleApplications.map((application) => (
                  <tr key={application.applicationId} className="text-sm">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">{application.jobTitle}</p>
                      <p className="mt-1 text-xs text-slate-500">{application.companyName}</p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-700">
                      {new Intl.NumberFormat('en-IN', {
                        maximumFractionDigits: 1,
                      }).format(Number(application.packageLpa))} LPA
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {new Date(application.appliedAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4">
                      <ApplicationStatusBadge status={application.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        to={`/student/applications/${application.applicationId}`}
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
          title={applications.length ? 'No matching applications' : 'No applications yet'}
          description={
            applications.length
              ? 'Change the search or status filter to find an application.'
              : 'Applications you submit for placement drives will be listed here.'
          }
          icon={FileText}
        />
      )}
    </>
  )
}
