import { useState } from 'react'
import Attention from './components/Attention.jsx'
import Login from './components/Login.jsx'
import SetupNeeded from './components/SetupNeeded.jsx'
import VehicleCard from './components/VehicleCard.jsx'
import VehicleForm from './components/VehicleForm.jsx'
import { primaryButton } from './components/Modal.jsx'
import { logOut, useAuth } from './lib/auth.js'
import { CHECKS, checkStatus } from './lib/checks.js'
import { firebaseReady } from './lib/firebase.js'
import { addVehicle, useVehicles } from './lib/vehicles.js'

export default function App() {
  const { user, loading } = useAuth()

  if (!firebaseReady) return <SetupNeeded />
  if (loading) return <Spinner label="Loading…" />
  if (!user) return <Login />
  return <Dashboard user={user} />
}

function Spinner({ label }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-slate-500">
      <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-indigo-200 border-t-indigo-600" />
      <p className="text-sm">{label}</p>
    </div>
  )
}

// Count of checks per status level, across all vehicles
function countLevels(vehicles) {
  const counts = { overdue: 0, soon: 0, ok: 0, none: 0 }
  for (const v of vehicles) for (const def of CHECKS) counts[checkStatus(v.checks?.[def.key], v.odometer).level]++
  return counts
}

function Dashboard({ user }) {
  const { vehicles, loading, error } = useVehicles(user.uid)
  const [adding, setAdding] = useState(false)
  const counts = countLevels(vehicles)
  const firstName = user.displayName?.split(' ')[0]

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-lg shadow-sm shadow-indigo-600/30">
              🚗
            </div>
            <span className="hidden font-bold tracking-tight text-slate-900 sm:inline">
              Vehicle Service <span className="text-indigo-600">Reminder</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 rounded-full p-1 ring-1 ring-slate-200 sm:pr-3">
              {user.photoURL ? (
                <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="h-7 w-7 rounded-full" />
              ) : (
                <div className="grid h-7 w-7 place-items-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                  {firstName?.[0] ?? '?'}
                </div>
              )}
              <span className="hidden text-sm font-medium text-slate-700 sm:inline">{user.displayName}</span>
            </div>
            <button onClick={logOut} className="rounded-full px-3 py-1.5 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800">
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-indigo-600">{greeting()}{firstName ? `, ${firstName}` : ''} 👋</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Your garage</h1>
          </div>
          <button onClick={() => setAdding(true)} className={primaryButton}>
            <span className="text-lg leading-none">+</span> Add vehicle
          </button>
        </section>

        {error && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700 ring-1 ring-red-100">Could not load your vehicles: {error}</p>}

        {loading ? (
          <Spinner label="Loading your vehicles…" />
        ) : (
          <>
            {vehicles.length > 0 && (
              <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <StatTile label="Vehicles" value={vehicles.length} icon="🚘" tone="indigo" />
                <StatTile label="Overdue" value={counts.overdue} icon="⏰" tone={counts.overdue ? 'red' : 'muted'} />
                <StatTile label="Due soon" value={counts.soon} icon="📅" tone={counts.soon ? 'amber' : 'muted'} />
                <StatTile label="All good" value={counts.ok} icon="✅" tone="emerald" />
              </section>
            )}

            {vehicles.length > 0 && <Attention vehicles={vehicles} />}

            {vehicles.length === 0 ? (
              <div className="rounded-3xl border-2 border-dashed border-slate-200 bg-white/60 px-6 py-16 text-center">
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-indigo-50 text-4xl">🚙</div>
                <h2 className="mt-4 text-lg font-semibold text-slate-900">No vehicles yet</h2>
                <p className="mx-auto mt-1 max-w-sm text-slate-500">Add your first car or bike to start tracking service, insurance and other reminders.</p>
                <button onClick={() => setAdding(true)} className={`${primaryButton} mt-6`}>
                  <span className="text-lg leading-none">+</span> Add your first vehicle
                </button>
              </div>
            ) : (
              <section>
                <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-500">
                  My vehicles · {vehicles.length}
                </h2>
                <div className="grid gap-5 lg:grid-cols-2">
                  {vehicles.map((v) => (
                    <VehicleCard key={v.id} uid={user.uid} vehicle={v} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {adding && <VehicleForm onSave={(data) => addVehicle(user.uid, data)} onClose={() => setAdding(false)} />}
    </div>
  )
}

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

const TONES = {
  indigo: 'bg-indigo-50 text-indigo-600',
  red: 'bg-red-50 text-red-600',
  amber: 'bg-amber-50 text-amber-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  muted: 'bg-slate-50 grayscale opacity-60',
}

function StatTile({ label, value, icon, tone }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
      <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-xl ${TONES[tone]}`}>{icon}</div>
      <div>
        <div className={`text-2xl font-bold tabular-nums tracking-tight ${tone === 'muted' ? 'text-slate-400' : 'text-slate-900'}`}>{value}</div>
        <div className="text-xs font-medium text-slate-500">{label}</div>
      </div>
    </div>
  )
}
