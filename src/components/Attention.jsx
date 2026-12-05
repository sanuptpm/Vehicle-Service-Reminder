import { useEffect, useState } from 'react'
import { attentionList, vehicleIcon } from '../lib/checks.js'
import StatusBadge from './StatusBadge.jsx'

const notificationsSupported = typeof window !== 'undefined' && 'Notification' in window

// "Needs attention" summary across all vehicles, plus an optional browser notification
// when the app is opened and something is overdue or due soon.
export default function Attention({ vehicles }) {
  const items = attentionList(vehicles)
  const [permission, setPermission] = useState(notificationsSupported ? Notification.permission : 'unsupported')

  useEffect(() => {
    if (permission !== 'granted' || items.length === 0) return
    try {
      if (sessionStorage.getItem('vsr-notified')) return
      sessionStorage.setItem('vsr-notified', '1')
    } catch {
      // sessionStorage can be blocked; notify anyway
    }
    const overdue = items.filter((i) => i.status.level === 'overdue').length
    new Notification('Vehicle reminders', {
      body:
        `${overdue} overdue, ${items.length - overdue} due soon\n` +
        items.slice(0, 3).map((i) => `${i.vehicle.name}: ${i.def.label} (${i.status.text})`).join('\n'),
    })
  }, [permission, items.length])

  async function enableAlerts() {
    setPermission(await Notification.requestPermission())
  }

  const ROW = {
    overdue: 'border-l-red-500 bg-red-50/50',
    soon: 'border-l-amber-400 bg-amber-50/40',
  }

  return (
    <section className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200/80">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-4 sm:px-5">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-slate-900">Needs attention</h2>
          {items.length > 0 && (
            <span className="rounded-full bg-slate-900 px-2 py-0.5 text-xs font-semibold text-white">{items.length}</span>
          )}
        </div>
        {permission === 'default' && (
          <button
            onClick={enableAlerts}
            className="rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700 transition hover:bg-indigo-100"
          >
            🔔 Enable alerts
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="flex items-center gap-3 px-5 py-5">
          <div className="grid h-10 w-10 place-items-center rounded-full bg-emerald-50 text-lg">✅</div>
          <div>
            <div className="font-medium text-slate-800">All good</div>
            <div className="text-sm text-slate-500">Nothing is overdue or due in the next 15 days.</div>
          </div>
        </div>
      ) : (
        <ul className="space-y-2 p-2 sm:p-3">
          {items.map(({ vehicle, def, status }) => (
            <li
              key={vehicle.id + def.key}
              className={`flex items-center justify-between gap-3 rounded-xl border-l-4 px-3 py-3 sm:px-4 ${ROW[status.level]}`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="hidden h-9 w-9 shrink-0 place-items-center rounded-lg bg-white sm:grid text-lg shadow-sm ring-1 ring-slate-200/70">
                  {def.icon}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-800">
                    <span className="sm:hidden">{def.icon} </span>
                    {def.label}
                  </div>
                  <div className="truncate text-xs font-medium text-slate-500">
                    {vehicleIcon(vehicle.type)} {vehicle.name}
                  </div>
                  <div className="text-sm text-slate-600">{status.text}</div>
                </div>
              </div>
              <StatusBadge level={status.level} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
