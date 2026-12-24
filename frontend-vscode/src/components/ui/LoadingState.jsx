export function LoadingState({ label = 'Loading' }) {
  return (
    <div
      className="grid min-h-40 place-items-center text-sm text-slate-600"
      role="status"
    >
      {label}…
    </div>
  )
}
