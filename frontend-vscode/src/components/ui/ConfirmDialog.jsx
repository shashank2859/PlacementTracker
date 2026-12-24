import { AlertTriangle } from 'lucide-react'

export function ConfirmDialog({
  title,
  description,
  confirmLabel = 'Confirm',
  variant = 'primary',
  isBusy = false,
  onCancel,
  onConfirm,
}) {
  const confirmStyles =
    variant === 'danger'
      ? 'bg-red-600 hover:bg-red-700 focus-visible:outline-red-600'
      : 'bg-blue-700 hover:bg-blue-800 focus-visible:outline-blue-700'

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4">
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-description"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
      >
        <span className="grid size-10 place-items-center rounded-xl bg-amber-50 text-amber-700">
          <AlertTriangle className="size-5" aria-hidden="true" />
        </span>
        <h2 id="confirm-dialog-title" className="mt-4 text-lg font-semibold text-slate-950">
          {title}
        </h2>
        <p id="confirm-dialog-description" className="mt-2 text-sm leading-6 text-slate-600">
          {description}
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isBusy}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isBusy}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${confirmStyles}`}
          >
            {isBusy ? 'Working…' : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  )
}
