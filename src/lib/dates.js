// Dates are stored as 'YYYY-MM-DD' strings in local time, so a date never shifts
// by a day because of time zones.

const pad = (n) => String(n).padStart(2, '0')
const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const fromIso = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const today = () => toIso(new Date())

export function addDays(iso, days) {
  const d = fromIso(iso)
  d.setDate(d.getDate() + days)
  return toIso(d)
}

// Whole days from a to b (negative when b is before a)
export function daysBetween(a, b) {
  return Math.round((fromIso(b) - fromIso(a)) / 86_400_000)
}

export function formatDate(iso) {
  if (!iso) return '—'
  return fromIso(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

export const formatKm = (km) => `${Number(km).toLocaleString()} km`
