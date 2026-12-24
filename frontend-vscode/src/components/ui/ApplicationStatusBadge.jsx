const STATUS_STYLES = {
  APPLIED: 'bg-blue-50 text-blue-700 ring-blue-100',
  SHORTLISTED: 'bg-violet-50 text-violet-700 ring-violet-100',
  INTERVIEW: 'bg-amber-50 text-amber-800 ring-amber-100',
  SELECTED: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  REJECTED: 'bg-slate-100 text-slate-600 ring-slate-200',
}

export function ApplicationStatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
        STATUS_STYLES[status] || STATUS_STYLES.APPLIED
      }`}
    >
      {status}
    </span>
  )
}
