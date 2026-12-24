import { ArrowUpRight, Search, UsersRound } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAsyncData } from '../../app/useAsyncData.js'
import { ApplicationStatusBadge } from '../../components/ui/ApplicationStatusBadge.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { APPLICATION_STATUSES } from '../../constants/applicationStatuses.js'
import { STUDENT_BRANCHES } from '../student/studentOptions.js'
import { getDriveApplicants, getRecruiterDrive } from './recruiterApi.js'

export function RecruiterApplicantsPage() {
  const { driveId } = useParams()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [branchFilter, setBranchFilter] = useState('ALL')
  const loadApplicants = useCallback(async () => {
    const [drive, applicants] = await Promise.all([
      getRecruiterDrive(driveId),
      getDriveApplicants(driveId),
    ])
    return { drive, applicants }
  }, [driveId])
  const { data, error, isLoading, retry } = useAsyncData(loadApplicants)

  const visibleApplicants = useMemo(() => {
    if (!data) {
      return []
    }
    const searchTerm = query.trim().toLowerCase()
    return data.applicants.filter((applicant) => {
      const matchesSearch = `${applicant.studentName} ${applicant.usn} ${applicant.branch}`
        .toLowerCase()
        .includes(searchTerm)
      return (
        matchesSearch &&
        (statusFilter === 'ALL' || applicant.status === statusFilter) &&
        (branchFilter === 'ALL' || applicant.branch === branchFilter)
      )
    })
  }, [branchFilter, data, query, statusFilter])

  if (isLoading) {
    return <LoadingState label="Loading drive applicants" />
  }
  if (error) {
    return <ErrorState message={error} onRetry={retry} />
  }

  return (
    <>
      <Link
        to={`/recruiter/drives/${driveId}`}
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700"
      >
        <ArrowUpRight className="size-4 rotate-[-135deg]" aria-hidden="true" />
        Back to drive
      </Link>
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">
            {data.drive.companyName}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
            Applicants
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {data.drive.title} · {data.applicants.length} total
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-800">
          <UsersRound className="size-4" aria-hidden="true" />
          {visibleApplicants.length} shown
        </span>
      </div>

      <section className="mb-5 grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm md:grid-cols-[minmax(12rem,1fr)_12rem_12rem]">
        <label className="relative min-w-0">
          <span className="sr-only">Search applicants</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name or USN"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
          />
        </label>
        <label>
          <span className="sr-only">Filter applicants by status</span>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          >
            <option value="ALL">All statuses</option>
            {APPLICATION_STATUSES.map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
        <label>
          <span className="sr-only">Filter applicants by branch</span>
          <select
            value={branchFilter}
            onChange={(event) => setBranchFilter(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          >
            <option value="ALL">All branches</option>
            {STUDENT_BRANCHES.map((branch) => <option key={branch}>{branch}</option>)}
          </select>
        </label>
      </section>

      {visibleApplicants.length ? (
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[54rem] border-collapse text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">Branch</th>
                  <th className="px-5 py-3.5">CGPA</th>
                  <th className="px-5 py-3.5">Backlogs</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5"><span className="sr-only">Details</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleApplicants.map((applicant) => (
                  <tr key={applicant.applicationId} className="text-sm">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">{applicant.studentName}</p>
                      <p className="mt-1 text-xs text-slate-500">{applicant.usn}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-700">{applicant.branch}</td>
                    <td className="px-5 py-4 font-medium text-slate-700">{applicant.cgpa}</td>
                    <td className="px-5 py-4 text-slate-700">{applicant.backlogs}</td>
                    <td className="px-5 py-4"><ApplicationStatusBadge status={applicant.status} /></td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        to={`/recruiter/applications/${applicant.applicationId}`}
                        state={{ driveId, driveTitle: data.drive.title }}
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
          title={data.applicants.length ? 'No applicants match' : 'No applications yet'}
          description={
            data.applicants.length
              ? 'Try another search or filter.'
              : 'Applications for this drive will appear here when students apply.'
          }
          icon={UsersRound}
        />
      )}
      <p className="mt-4 text-sm text-slate-500">
        Application status is read-only: the current recruiter API does not expose a status update endpoint.
      </p>
    </>
  )
}
