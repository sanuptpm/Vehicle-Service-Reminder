const STYLES = {
  overdue: 'bg-red-50 text-red-700 ring-red-600/20',
  soon: 'bg-amber-50 text-amber-800 ring-amber-600/25',
  ok: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  none: 'bg-slate-50 text-slate-500 ring-slate-500/15',
}
const DOTS = { overdue: 'bg-red-500', soon: 'bg-amber-500', ok: 'bg-emerald-500', none: 'bg-slate-400' }
const LABELS = { overdue: 'Overdue', soon: 'Due soon', ok: 'OK', none: 'Not set' }

export default function StatusBadge({ level }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${STYLES[level]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${DOTS[level]}`} />
      {LABELS[level]}
    </span>
  )
}
