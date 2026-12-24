import { PageHeader } from '../components/layout/PageHeader.jsx'

export function FoundationPage({ title = 'PlaceTrack', description }) {
  return (
    <>
      <PageHeader
        title={title}
        description={
          description ??
          'Campus placement management foundation is ready for feature development.'
        }
      />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-600">
            The application shell, routing, authentication context and API
            client are initialized.
          </p>
        </div>
      </section>
    </>
  )
}
