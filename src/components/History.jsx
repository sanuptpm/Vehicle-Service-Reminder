import { CHECK_BY_KEY } from '../lib/checks.js'
import { formatDate } from '../lib/dates.js'
import { useHistory } from '../lib/vehicles.js'

export default function History({ uid, vehicleId }) {
  const entries = useHistory(uid, vehicleId)

  if (entries === null) return <p className="py-3 text-sm text-slate-400">Loading history…</p>
  if (entries.length === 0) return <p className="py-3 text-sm text-slate-400">No history yet. Use "Done" on a check to start.</p>

  const total = entries.reduce((sum, e) => sum + (e.cost ?? 0), 0)

  return (
    <div className="pt-3">
      <ol className="relative ml-4 space-y-4 border-l-2 border-slate-200 pb-1">
        {entries.map((e) => {
          const def = CHECK_BY_KEY[e.check]
          return (
            <li key={e.id} className="relative flex items-start justify-between gap-3 pl-6 text-sm">
              <span className="absolute -left-[15px] top-0 grid h-7 w-7 place-items-center rounded-full bg-white text-sm ring-2 ring-slate-200">
                {def?.icon ?? '•'}
              </span>
              <div>
                <div className="font-semibold text-slate-800">{def?.label ?? e.check}</div>
                <div className="text-slate-500">
                  {formatDate(e.date)}
                  {e.km != null && ` · ${e.km.toLocaleString()} km`}
                </div>
                {e.note && <div className="mt-0.5 text-slate-500 italic">{e.note}</div>}
              </div>
              {e.cost != null && (
                <div className="whitespace-nowrap rounded-lg bg-white px-2 py-0.5 font-semibold tabular-nums text-slate-700 ring-1 ring-slate-200">
                  ₹{e.cost.toLocaleString()}
                </div>
              )}
            </li>
          )
        })}
      </ol>
      {total > 0 && (
        <div className="mt-3 flex items-center justify-between rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-slate-200">
          <span className="text-slate-500">Total spent</span>
          <span className="font-bold tabular-nums text-slate-900">₹{total.toLocaleString()}</span>
        </div>
      )}
    </div>
  )
}
