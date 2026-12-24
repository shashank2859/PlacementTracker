export function PageHeader({ title, description }) {
  return (
    <div className="border-b border-slate-200 bg-white px-4 py-6 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
        {title}
      </h1>
      {description ? (
        <p className="mt-1 max-w-2xl text-sm text-slate-600">{description}</p>
      ) : null}
    </div>
  )
}
