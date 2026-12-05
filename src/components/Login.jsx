import { useState } from 'react'
import { signInWithGoogle } from '../lib/auth.js'

export default function Login() {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSignIn() {
    setError('')
    setBusy(true)
    try {
      await signInWithGoogle()
    } catch (err) {
      // Closing the popup is not an error worth showing
      if (err.code !== 'auth/popup-closed-by-user' && err.code !== 'auth/cancelled-popup-request') {
        setError(err.message)
      }
    } finally {
      setBusy(false)
    }
  }

  const features = [
    ['🔧', 'Service & alignment', 'by date or km, whichever comes first'],
    ['🛡️', 'Insurance & PUC', 'never miss a renewal'],
    ['🛞', 'Tyre air & battery', 'quick routine checks'],
  ]

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-indigo-900/10 ring-1 ring-slate-200 md:grid-cols-2">
        {/* Brand panel */}
        <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 p-10 text-white md:block">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-sky-400/20 blur-3xl" />
          <div className="relative">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15 text-2xl ring-1 ring-white/20">🚗</div>
            <h2 className="mt-6 text-3xl font-bold leading-tight tracking-tight">Every vehicle, always road-ready.</h2>
            <ul className="mt-8 space-y-4">
              {features.map(([icon, title, sub]) => (
                <li key={title} className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 ring-1 ring-white/15">{icon}</span>
                  <div>
                    <div className="font-semibold">{title}</div>
                    <div className="text-sm text-indigo-100/80">{sub}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Sign in */}
        <div className="flex flex-col justify-center p-8 sm:p-12">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-2xl md:hidden">🚗</div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 md:mt-0">Vehicle Service Reminder</h1>
          <p className="mt-2 text-slate-500">
            Keep track of service, insurance, pollution, tyre air and wheel alignment for all your vehicles.
          </p>

          <button
            onClick={handleSignIn}
            disabled={busy}
            className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.99] disabled:opacity-50"
          >
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
              <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
              <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
            </svg>
            {busy ? 'Signing in…' : 'Continue with Google'}
          </button>
          <p className="mt-4 text-center text-xs text-slate-400">Your data is private to your Google account.</p>

          {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-100">{error}</p>}
        </div>
      </div>
    </div>
  )
}
