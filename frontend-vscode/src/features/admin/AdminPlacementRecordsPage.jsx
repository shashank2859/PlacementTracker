import { ClipboardList } from 'lucide-react'
import { PageHeader } from '../../components/layout/PageHeader.jsx'

export function AdminPlacementRecordsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Placement records"
        description="Placement outcome records are not available in the current backend API."
      />
      <section className="max-w-3xl rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
        <span className="grid size-11 place-items-center rounded-xl bg-amber-50 text-amber-700">
          <ClipboardList className="size-5" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-lg font-semibold text-slate-950">
          No placement-record endpoint is available
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          The current API supports student, company, recruiter, and placement
          drive administration. It does not provide placement outcome records,
          placement statistics, or operations to create or edit those records.
          Applications are not treated as placement records.
        </p>
      </section>
    </>
  )
}
