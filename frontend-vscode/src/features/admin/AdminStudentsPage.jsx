import { ArrowUpRight, GraduationCap, Search, SlidersHorizontal } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAsyncData } from '../../app/useAsyncData.js'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { Pagination } from '../../components/ui/Pagination.jsx'
import { STUDENT_BRANCHES } from '../student/studentOptions.js'
import { getAdminStudents } from './adminApi.js'

const EMPTY_STUDENTS = []
const PAGE_SIZE = 10
const EMPTY_FILTERS = {
  name: '',
  usn: '',
  branch: '',
  minCgpa: '',
  maxCgpa: '',
}

export function AdminStudentsPage() {
  const [draft, setDraft] = useState(EMPTY_FILTERS)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [filterError, setFilterError] = useState('')
  const [page, setPage] = useState(1)
  const loadStudents = useCallback(() => getAdminStudents(filters), [filters])
  const { data, error, isLoading, retry } = useAsyncData(loadStudents)
  const students = data ?? EMPTY_STUDENTS

  const visibleStudents = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return students.slice(start, start + PAGE_SIZE)
  }, [page, students])
  const pageCount = Math.max(1, Math.ceil(students.length / PAGE_SIZE))

  const updateDraft = (field) => (event) => {
    setDraft((current) => ({ ...current, [field]: event.target.value }))
    setFilterError('')
  }

  const handleSearch = (event) => {
    event.preventDefault()
    const minimum = draft.minCgpa === '' ? null : Number(draft.minCgpa)
    const maximum = draft.maxCgpa === '' ? null : Number(draft.maxCgpa)

    if (
      (minimum != null && (!Number.isFinite(minimum) || minimum < 0 || minimum > 10)) ||
      (maximum != null && (!Number.isFinite(maximum) || maximum < 0 || maximum > 10))
    ) {
      setFilterError('CGPA filters must be between 0 and 10.')
      return
    }
    if (minimum != null && maximum != null && minimum > maximum) {
      setFilterError('Minimum CGPA cannot exceed maximum CGPA.')
      return
    }

    setFilters({ ...draft })
    setPage(1)
  }

  const clearFilters = () => {
    setDraft(EMPTY_FILTERS)
    setFilters(EMPTY_FILTERS)
    setFilterError('')
    setPage(1)
  }

  if (isLoading) {
    return <LoadingState label="Loading student directory" />
  }
  if (error) {
    return <ErrorState message={error} onRetry={retry} />
  }

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Students"
        description="Search student profiles using the filters supported by the administration API."
        actions={
          <span className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3.5 py-2.5 text-sm font-semibold text-blue-800">
            <GraduationCap className="size-4" aria-hidden="true" />
            {students.length} results
          </span>
        }
      />

      <form
        onSubmit={handleSearch}
        className="mb-5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="mb-4 flex items-center gap-2">
          <SlidersHorizontal className="size-4 text-slate-500" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-slate-800">Search and filter students</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <FilterField label="Name" value={draft.name} onChange={updateDraft('name')} placeholder="Student name" />
          <FilterField label="USN" value={draft.usn} onChange={updateDraft('usn')} placeholder="Exact USN" />
          <label className="text-xs font-medium text-slate-600">
            Branch
            <select
              value={draft.branch}
              onChange={updateDraft('branch')}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            >
              <option value="">All branches</option>
              {STUDENT_BRANCHES.map((branch) => <option key={branch}>{branch}</option>)}
            </select>
          </label>
          <FilterField
            label="Minimum CGPA"
            value={draft.minCgpa}
            onChange={updateDraft('minCgpa')}
            type="number"
            min="0"
            max="10"
            step="0.01"
          />
          <FilterField
            label="Maximum CGPA"
            value={draft.maxCgpa}
            onChange={updateDraft('maxCgpa')}
            type="number"
            min="0"
            max="10"
            step="0.01"
          />
        </div>
        {filterError ? (
          <p className="mt-3 text-sm text-red-700" role="alert">{filterError}</p>
        ) : null}
        <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={clearFilters}
            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Clear filters
          </button>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
          >
            <Search className="size-4" aria-hidden="true" />
            Search students
          </button>
        </div>
      </form>

      {students.length ? (
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[50rem] border-collapse text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">USN</th>
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">Phone</th>
                  <th className="px-5 py-3.5">Branch</th>
                  <th className="px-5 py-3.5">CGPA</th>
                  <th className="px-5 py-3.5">Backlogs</th>
                  <th className="px-5 py-3.5">Resume</th>
                  <th className="px-5 py-3.5"><span className="sr-only">Details</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleStudents.map((student) => (
                  <tr key={student.userId} className="text-sm">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">{student.fullName}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-700">{student.usn}</td>
                    <td className="px-5 py-4 text-slate-600">{student.email}</td>
                    <td className="px-5 py-4 text-slate-600">{student.phone || '—'}</td>
                    <td className="px-5 py-4 text-slate-700">{student.branch}</td>
                    <td className="px-5 py-4 font-medium text-slate-700">{student.cgpa}</td>
                    <td className="px-5 py-4 text-slate-700">{student.backlogs}</td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        student.hasResume
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {student.hasResume ? 'Available' : 'Missing'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        to={`/admin/students/${student.userId}`}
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
            currentPage={Math.min(page, pageCount)}
            pageCount={pageCount}
            totalItems={students.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </section>
      ) : (
        <EmptyState
          title="No student profiles found"
          description="Try different name, USN, branch, or CGPA filters."
          icon={GraduationCap}
        />
      )}
      <p className="mt-4 text-xs text-slate-500">
        The API returns an unpaged list; pagination is applied in the browser. Student records are view-only for administrators.
      </p>
    </>
  )
}

function FilterField({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  min,
  max,
  step,
}) {
  return (
    <label className="text-xs font-medium text-slate-600">
      {label}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        min={min}
        max={max}
        step={step}
        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
      />
    </label>
  )
}
