export default function SetupNeeded() {
  const code = 'rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[0.85em] text-slate-800'
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-xl rounded-3xl bg-white p-8 shadow-xl shadow-slate-900/5 ring-1 ring-slate-200">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-100 text-2xl">⚙️</div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">Firebase is not configured</h1>
        <p className="mt-2 leading-relaxed text-slate-600">
          Copy <code className={code}>.env.example</code> to <code className={code}>.env</code>, fill in your Firebase web app
          settings, then restart <code className={code}>npm run dev</code>. The README has the full steps.
        </p>
      </div>
    </div>
  )
}
