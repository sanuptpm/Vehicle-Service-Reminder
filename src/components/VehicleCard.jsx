import { useState } from 'react'
import { CHECKS, checkProgress, checkStatus, vehicleIcon } from '../lib/checks.js'
import { formatDate, formatKm } from '../lib/dates.js'
import { deleteVehicle, recordCheck, updateVehicle } from '../lib/vehicles.js'
import History from './History.jsx'
import { inputClass } from './Modal.jsx'
import RecordCheckForm from './RecordCheckForm.jsx'
import StatusBadge from './StatusBadge.jsx'
import VehicleForm from './VehicleForm.jsx'

const BAR = { overdue: 'bg-red-500', soon: 'bg-amber-400', ok: 'bg-emerald-500', none: 'bg-slate-300' }
const ICON_BG = { overdue: 'bg-red-50 ring-red-100', soon: 'bg-amber-50 ring-amber-100', ok: 'bg-emerald-50 ring-emerald-100', none: 'bg-slate-50 ring-slate-100' }
const LEVEL_ORDER = ['overdue', 'soon', 'ok', 'none']

export default function VehicleCard({ uid, vehicle }) {
  const [recording, setRecording] = useState(null) // check definition being recorded
  const [editing, setEditing] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [odoInput, setOdoInput] = useState(null) // null = not editing the odometer

  async function saveOdometer(e) {
    e.preventDefault()
    if (odoInput !== '') await updateVehicle(uid, vehicle.id, { odometer: Number(odoInput) })
    setOdoInput(null)
  }

  async function handleDelete() {
    if (confirm(`Delete ${vehicle.name} and all its history?`)) await deleteVehicle(uid, vehicle.id)
  }

  const statuses = CHECKS.map((def) => checkStatus(vehicle.checks?.[def.key], vehicle.odometer))
  const worst = LEVEL_ORDER.find((l) => statuses.some((st) => st.level === l)) ?? 'none'
  const HEADER = {
    overdue: 'from-red-50 to-white',
    soon: 'from-amber-50 to-white',
    ok: 'from-emerald-50 to-white',
    none: 'from-slate-50 to-white',
  }

  return (
    <article className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200/80 transition hover:shadow-md">
      <header className={`bg-gradient-to-b ${HEADER[worst]} px-4 pb-4 pt-4 sm:px-5 sm:pt-5`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-2xl sm:h-14 sm:w-14 sm:text-3xl shadow-sm ring-1 ring-slate-200/70">
              {vehicleIcon(vehicle.type)}
            </div>
            <div className="min-w-0">
              <h2 className="line-clamp-2 break-words text-lg font-bold leading-snug tracking-tight text-slate-900">{vehicle.name}</h2>
              {vehicle.regNo && (
                <div className="mt-0.5 inline-block whitespace-nowrap rounded-md border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-xs font-semibold tracking-wider text-slate-700">
                  {vehicle.regNo}
                </div>
              )}
            </div>
          </div>
          <div className="flex shrink-0 gap-1">
            <button onClick={() => setEditing(true)} aria-label="Edit vehicle" className="grid h-8 min-w-8 place-items-center rounded-lg text-sm font-medium text-slate-500 transition hover:bg-white hover:text-slate-800 sm:px-2.5">
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 sm:hidden" aria-hidden="true"><path d="M13.6 3.2a2 2 0 0 1 2.8 0l.4.4a2 2 0 0 1 0 2.8l-8.9 8.9a2 2 0 0 1-.9.5l-3.1.8a.6.6 0 0 1-.7-.7l.8-3.1a2 2 0 0 1 .5-.9l9.1-8.7Z" /></svg>
              <span className="hidden sm:inline">Edit</span>
            </button>
            <button onClick={handleDelete} aria-label="Delete vehicle" className="grid h-8 min-w-8 place-items-center rounded-lg text-sm font-medium text-red-500 transition hover:bg-red-50 sm:px-2.5">
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 sm:hidden" aria-hidden="true"><path fillRule="evenodd" d="M8 2a2 2 0 0 0-2 2v.5H3.75a.75.75 0 0 0 0 1.5h.3l.8 10.1A2 2 0 0 0 6.85 18h6.3a2 2 0 0 0 2-1.9l.8-10.1h.3a.75.75 0 0 0 0-1.5H14V4a2 2 0 0 0-2-2H8Zm4 2.5V4a.5.5 0 0 0-.5-.5h-3A.5.5 0 0 0 8 4v.5h4ZM8.5 8a.75.75 0 0 1 .75.75v5.5a.75.75 0 0 1-1.5 0v-5.5A.75.75 0 0 1 8.5 8Zm3.75.75a.75.75 0 0 0-1.5 0v5.5a.75.75 0 0 0 1.5 0v-5.5Z" clipRule="evenodd" /></svg>
              <span className="hidden sm:inline">Delete</span>
            </button>
          </div>
        </div>

        {/* Odometer, with a quick update */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          {odoInput === null ? (
            <button
              onClick={() => setOdoInput(vehicle.odometer ?? '')}
              className="group inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 shadow-sm ring-1 ring-slate-200 transition hover:ring-indigo-300"
              title="Update odometer"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 text-slate-400" aria-hidden="true"><path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm.75-12.25a.75.75 0 0 0-1.5 0V10c0 .2.08.39.22.53l2.5 2.5a.75.75 0 1 0 1.06-1.06l-2.28-2.28V5.75Z" clipRule="evenodd" /></svg>
              <span className="font-semibold tabular-nums text-slate-800">
                {vehicle.odometer != null ? formatKm(vehicle.odometer) : 'Odometer not set'}
              </span>
              <span className="text-xs font-medium text-indigo-600 group-hover:underline">Update</span>
            </button>
          ) : (
            <form onSubmit={saveOdometer} className="flex items-center gap-2">
              <input
                autoFocus
                type="number"
                min="0"
                inputMode="numeric"
                value={odoInput}
                onChange={(e) => setOdoInput(e.target.value)}
                className={`${inputClass} w-32 py-1.5 text-base sm:w-36`}
                aria-label="Odometer in km"
              />
              <button className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700">Save</button>
              <button type="button" onClick={() => setOdoInput(null)} className="px-2 py-1.5 text-slate-500 hover:text-slate-800">Cancel</button>
            </form>
          )}
        </div>
      </header>

      {/* One row per check */}
      <ul className="divide-y divide-slate-100 px-4 sm:px-5">
        {CHECKS.map((def, i) => {
          const check = vehicle.checks?.[def.key]
          const status = statuses[i]
          const progress = checkProgress(check, vehicle.odometer)
          return (
            <li key={def.key} className="flex items-center justify-between gap-3 py-3.5">
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <span className={`hidden h-10 w-10 shrink-0 place-items-center rounded-xl text-lg ring-1 sm:grid ${ICON_BG[status.level]}`}>{def.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-800">
                      <span className="mr-1 sm:hidden">{def.icon}</span>
                      {def.label}
                    </span>
                    <StatusBadge level={status.level} />
                  </div>
                  <div className="mt-0.5 text-sm text-slate-500">
                    {check ? (
                      <>
                        {def.expiry ? 'Valid until' : 'Next'} <span className="font-medium text-slate-700">{formatDate(check.dueDate)}</span>
                        {check.dueKm != null && ` or ${formatKm(check.dueKm)}`}
                        {status.text && <span className="text-slate-400"> · {status.text}</span>}
                      </>
                    ) : (
                      status.text
                    )}
                  </div>
                  {progress != null && (
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                      <div className={`h-full rounded-full ${BAR[status.level]} transition-all`} style={{ width: `${Math.max(4, progress * 100)}%` }} />
                    </div>
                  )}
                  {check?.lastDate && (
                    <div className="mt-1 text-xs text-slate-400">
                      Last {def.expiry ? 'renewed' : 'done'} {formatDate(check.lastDate)}
                      {check.lastKm != null && ` at ${formatKm(check.lastKm)}`}
                    </div>
                  )}
                </div>
              </div>
              <button
                onClick={() => setRecording(def)}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-sm font-semibold sm:px-3.5 sm:py-2 transition active:scale-95 ${
                  status.level === 'overdue' || status.level === 'soon'
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30 hover:bg-indigo-700'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {def.expiry ? 'Renewed' : 'Done'}
              </button>
            </li>
          )
        })}
      </ul>

      <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-3 sm:px-5">
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="flex w-full items-center justify-between text-sm font-semibold text-slate-600 transition hover:text-indigo-700"
          aria-expanded={showHistory}
        >
          <span>Service history</span>
          <span className={`transition-transform ${showHistory ? 'rotate-180' : ''}`}>⌄</span>
        </button>
        {showHistory && <History uid={uid} vehicleId={vehicle.id} />}
      </div>

      {recording && (
        <RecordCheckForm
          vehicle={vehicle}
          def={recording}
          onSave={(data) => recordCheck(uid, vehicle, recording.key, data)}
          onClose={() => setRecording(null)}
        />
      )}
      {editing && (
        <VehicleForm vehicle={vehicle} onSave={(data) => updateVehicle(uid, vehicle.id, data)} onClose={() => setEditing(false)} />
      )}
    </article>
  )
}
