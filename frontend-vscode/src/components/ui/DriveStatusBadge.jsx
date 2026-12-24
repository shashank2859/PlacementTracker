export function DriveStatusBadge({ drive }) {
  const status = drive.active ? drive.status : 'INACTIVE'
  const styles =
    status === 'OPEN'
      ? 'bg-emerald-50 text-emerald-700'
      : status === 'CLOSED'
        ? 'bg-slate-100 text-slate-700'
        : 'bg-amber-50 text-amber-800'

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles}`}>
      {status}
    </span>
  )
}
