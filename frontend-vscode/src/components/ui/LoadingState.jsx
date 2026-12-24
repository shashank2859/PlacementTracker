import { LoaderCircle } from 'lucide-react'

export function LoadingState({ label = 'Loading' }) {
  return (
    <div
      className="grid min-h-52 place-items-center text-sm text-slate-600"
      role="status"
    >
      <span className="inline-flex items-center gap-2">
        <LoaderCircle className="size-4 animate-spin text-blue-600" aria-hidden="true" />
        {label}…
      </span>
    </div>
  )
}
