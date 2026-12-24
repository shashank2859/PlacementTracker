import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="grid min-h-screen place-items-center bg-slate-50 px-4">
      <div className="max-w-md text-center">
        <p className="text-sm font-medium text-blue-600">404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
          Page not found
        </h1>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Return to PlaceTrack
        </Link>
      </div>
    </section>
  )
}
