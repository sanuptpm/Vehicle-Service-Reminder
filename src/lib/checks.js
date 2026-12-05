import { daysBetween, today } from './dates.js'

// Every reminder a vehicle can have.
// days: default time until the next one. km: default distance until the next one.
// expiry: a document with a "valid until" date (insurance, PUC) instead of a job you do.
export const CHECKS = [
  { key: 'service', label: 'General service', icon: '🔧', days: 180, km: 5000 },
  { key: 'air', label: 'Tyre air pressure', icon: '🛞', days: 15 },
  { key: 'pollution', label: 'Pollution (PUC)', icon: '🌫️', days: 180, expiry: true },
  { key: 'insurance', label: 'Insurance', icon: '🛡️', days: 365, expiry: true },
  { key: 'alignment', label: 'Wheel alignment', icon: '🎯', days: 180, km: 5000 },
  { key: 'battery', label: 'Battery check', icon: '🔋', days: 90 },
]

export const CHECK_BY_KEY = Object.fromEntries(CHECKS.map((c) => [c.key, c]))

export const VEHICLE_TYPES = [
  { value: 'car', label: 'Car', icon: '🚗' },
  { value: 'bike', label: 'Bike', icon: '🏍️' },
  { value: 'scooter', label: 'Scooter', icon: '🛵' },
  { value: 'other', label: 'Other', icon: '🚙' },
]

export const vehicleIcon = (type) => VEHICLE_TYPES.find((t) => t.value === type)?.icon ?? '🚙'

// "Due soon" warning starts this early
export const SOON_DAYS = 15
export const SOON_KM = 500

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

// level: 'overdue' | 'soon' | 'ok' | 'none'
export function checkStatus(check, odometer) {
  if (!check || (!check.dueDate && check.dueKm == null)) {
    return { level: 'none', text: 'Not recorded yet', daysLeft: null, kmLeft: null }
  }

  const daysLeft = check.dueDate ? daysBetween(today(), check.dueDate) : null
  const kmLeft = check.dueKm != null && odometer != null ? check.dueKm - odometer : null

  const overdue = (daysLeft != null && daysLeft < 0) || (kmLeft != null && kmLeft < 0)
  const soon = !overdue && ((daysLeft != null && daysLeft <= SOON_DAYS) || (kmLeft != null && kmLeft <= SOON_KM))

  const parts = []
  if (daysLeft != null) {
    if (daysLeft < 0) parts.push(`${plural(-daysLeft, 'day')} overdue`)
    else if (daysLeft === 0) parts.push('due today')
    else parts.push(`due in ${plural(daysLeft, 'day')}`)
  }
  if (kmLeft != null) {
    parts.push(kmLeft < 0 ? `${(-kmLeft).toLocaleString()} km over` : `${kmLeft.toLocaleString()} km left`)
  }

  return { level: overdue ? 'overdue' : soon ? 'soon' : 'ok', text: parts.join(' · '), daysLeft, kmLeft }
}

const LEVEL_ORDER = { overdue: 0, soon: 1, ok: 2, none: 3 }

// Every check of every vehicle that is overdue or due soon, most urgent first
export function attentionList(vehicles) {
  const items = []
  for (const vehicle of vehicles) {
    for (const def of CHECKS) {
      const status = checkStatus(vehicle.checks?.[def.key], vehicle.odometer)
      if (status.level === 'overdue' || status.level === 'soon') items.push({ vehicle, def, status })
    }
  }
  return items.sort(
    (a, b) =>
      LEVEL_ORDER[a.status.level] - LEVEL_ORDER[b.status.level] ||
      (a.status.daysLeft ?? Infinity) - (b.status.daysLeft ?? Infinity),
  )
}

// How far through its interval a check is, 0..1 (1 = due or past due), or null when unknown.
// Uses whichever of time or distance is further along.
export function checkProgress(check, odometer) {
  if (!check) return null
  const fractions = []
  if (check.lastDate && check.dueDate) {
    const span = daysBetween(check.lastDate, check.dueDate)
    if (span > 0) fractions.push(daysBetween(check.lastDate, today()) / span)
  }
  if (check.lastKm != null && check.dueKm != null && odometer != null) {
    const span = check.dueKm - check.lastKm
    if (span > 0) fractions.push((odometer - check.lastKm) / span)
  }
  if (fractions.length === 0) return null
  return Math.min(1, Math.max(0, Math.max(...fractions)))
}
