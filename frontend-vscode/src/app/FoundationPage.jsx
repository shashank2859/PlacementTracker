import { ArrowRight, BriefcaseBusiness, Building2, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'

export function FoundationPage({ description }) {
  return (
    <section className="relative isolate overflow-hidden bg-white">
      <div className="pointer-events-none absolute -right-36 -top-32 -z-10 size-[34rem] rounded-full bg-blue-100/70 blur-3xl" />
      <div className="mx-auto grid min-h-[calc(100vh-4.25rem)] max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-20">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800">
            <span className="size-1.5 rounded-full bg-blue-600" />
            Campus placements, in one place
          </div>
          <h1 className="mt-6 max-w-2xl text-4xl font-semibold leading-[1.12] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
            Make every placement opportunity
            <span className="text-blue-700"> count.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
            {description ??
              'A clearer way for students, recruiters, and campus teams to stay connected throughout the placement journey.'}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-700/15 transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              Sign in to PlaceTrack
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              Create a student account
            </Link>
          </div>
          <p className="mt-5 text-xs leading-5 text-slate-500">
            Student registration is open. Recruiter and administrator access is managed by your campus.
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-lg">
          <div className="absolute -left-7 top-16 size-20 rounded-3xl bg-blue-100/80 blur-xl" />
          <div className="relative overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-2xl shadow-slate-900/[0.08] sm:p-7">
            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
              <div>
                <p className="text-sm font-semibold text-slate-900">Placement workspace</p>
                <p className="mt-1 text-xs text-slate-500">One connected campus community</p>
              </div>
              <span className="grid size-10 place-items-center rounded-xl bg-blue-700 text-white">
                <BriefcaseBusiness className="size-[18px]" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-5 space-y-3">
              <div className="flex items-center gap-4 rounded-2xl bg-slate-50 p-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-100 text-blue-800">
                  <BriefcaseBusiness className="size-[18px]" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Discover opportunities</p>
                  <p className="mt-1 text-xs text-slate-500">Explore drives aligned with student eligibility</p>
                </div>
              </div>
              <div className="flex items-center gap-4 rounded-2xl bg-slate-50 p-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-100 text-violet-800">
                  <Building2 className="size-[18px]" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Coordinate with recruiters</p>
                  <p className="mt-1 text-xs text-slate-500">Keep company and drive details together</p>
                </div>
              </div>
              <div className="flex items-center gap-4 rounded-2xl bg-slate-50 p-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-800">
                  <ShieldCheck className="size-[18px]" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Role-based access</p>
                  <p className="mt-1 text-xs text-slate-500">A workspace for each part of the process</p>
                </div>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3">
              <span className="text-xs font-medium text-slate-600">Built for campus placement teams</span>
              <span className="size-2 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
            </div>
          </div>
          <div className="absolute -bottom-5 -right-4 hidden items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-lg shadow-slate-900/10 sm:flex">
            <span className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
              <ShieldCheck className="size-[18px]" aria-hidden="true" />
            </span>
            <span className="text-xs font-semibold text-slate-700">Secure sign-in with JWT</span>
          </div>
        </div>
      </div>
    </section>
  )
}
