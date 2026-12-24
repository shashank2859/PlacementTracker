import {
  ArrowLeft,
  FileCheck2,
  FileWarning,
  GraduationCap,
  Mail,
  Phone,
  UserRound,
} from 'lucide-react'
import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAsyncData } from '../../app/useAsyncData.js'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { getAdminStudent } from './adminApi.js'

export function AdminStudentDetailPage() {
  const { studentId } = useParams()
  const loadStudent = useCallback(
    () => getAdminStudent(studentId),
    [studentId],
  )
  const { data, error, isLoading, retry } = useAsyncData(loadStudent)

  if (isLoading) {
    return <LoadingState label="Loading student details" />
  }
  if (error) {
    return <ErrorState message={error} onRetry={retry} />
  }

  return (
    <>
      <Link
        to="/admin/students"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Student directory
      </Link>
      <PageHeader
        eyebrow={`Student record · ${data.usn}`}
        title={data.fullName}
        description={`Student profile #${data.userId}`}
      />
      <section className="max-w-3xl rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
        <h2 className="text-base font-semibold text-slate-950">Academic and contact details</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <StudentDetail icon={Mail} label="Email" value={data.email} />
          <StudentDetail icon={UserRound} label="USN" value={data.usn} />
          <StudentDetail icon={GraduationCap} label="Branch" value={data.branch} />
          <StudentDetail icon={GraduationCap} label="CGPA" value={String(data.cgpa)} />
          <StudentDetail icon={GraduationCap} label="Backlogs" value={String(data.backlogs)} />
          <StudentDetail icon={Phone} label="Phone" value={data.phone || 'Not provided'} />
          <StudentDetail
            icon={data.hasResume ? FileCheck2 : FileWarning}
            label="Resume"
            value={data.hasResume ? 'Available on student profile' : 'Not uploaded'}
          />
        </div>
        <p className="mt-5 rounded-xl bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-600">
          The admin API supports student search and viewing only. It has no student update, status-management, or resume-download endpoint.
        </p>
      </section>
    </>
  )
}

function StudentDetail({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-100 p-4">
      <Icon className="mt-0.5 size-4 shrink-0 text-slate-500" aria-hidden="true" />
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-800">{value}</p>
      </div>
    </div>
  )
}
