import { Building2, CircleCheck, Mail, UserRound } from 'lucide-react'
import { useCallback } from 'react'
import { useAsyncData } from '../../app/useAsyncData.js'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { getRecruiterProfile } from './recruiterApi.js'

export function RecruiterCompanyPage() {
  const loadProfile = useCallback(() => getRecruiterProfile(), [])
  const { data, error, isLoading, retry } = useAsyncData(loadProfile)

  if (isLoading) {
    return <LoadingState label="Loading your company profile" />
  }
  if (error) {
    return <ErrorState message={error} onRetry={retry} />
  }

  return (
    <>
      <PageHeader
        eyebrow="Recruiter workspace"
        title="Company profile"
        description="Review the recruiter and company information available to your account."
      />
      <section className="max-w-3xl overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex items-center gap-4 bg-gradient-to-br from-blue-50 to-white p-5 sm:p-7">
          <span className="grid size-14 place-items-center rounded-2xl bg-white text-blue-700 shadow-sm ring-1 ring-blue-100">
            <Building2 className="size-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">Company</p>
            <h2 className="mt-1 truncate text-xl font-semibold text-slate-950">{data.companyName}</h2>
          </div>
          <span className={`ml-auto shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
            data.companyActive
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-slate-200 text-slate-700'
          }`}>
            {data.companyActive ? 'Active' : 'Inactive'}
          </span>
        </div>
        <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-7">
          <ProfileDetail icon={UserRound} label="Recruiter name" value={data.name} />
          <ProfileDetail icon={Mail} label="Recruiter email" value={data.email} />
          <ProfileDetail icon={Building2} label="Company reference" value={`#${data.companyId}`} />
          <ProfileDetail
            icon={CircleCheck}
            label="Account status"
            value={data.companyActive ? 'Company is active' : 'Company is inactive'}
          />
        </div>
        <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-7">
          <p className="text-sm leading-6 text-slate-600">
            Company details are read-only for recruiter accounts. The current recruiter API does not expose company edit operations; contact a placement administrator for changes.
          </p>
        </div>
      </section>
    </>
  )
}

function ProfileDetail({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-100 p-4">
      <Icon className="mt-0.5 size-4 shrink-0 text-slate-500" aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-800">{value}</p>
      </div>
    </div>
  )
}
