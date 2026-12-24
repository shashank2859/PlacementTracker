import { GraduationCap } from 'lucide-react'

export function AuthLayout({ title, description, children, footer }) {
  return (
    <section className="grid min-h-[calc(100vh-4rem)] place-items-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto grid size-12 place-items-center rounded-xl bg-blue-600 text-white shadow-sm">
            <GraduationCap className="size-6" aria-hidden="true" />
          </div>
          <p className="mt-4 text-sm font-semibold uppercase tracking-[0.18em] text-blue-700">
            PlaceTrack
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          {children}
        </div>

        {footer ? (
          <div className="mt-6 text-center text-sm text-slate-600">{footer}</div>
        ) : null}
      </div>
    </section>
  )
}
