import { CHECKS, checkStatus } from './checks.js'

const ORDER = ['overdue', 'soon', 'ok', 'none']

// Counts of check levels for one vehicle or many, and the worst level found
export function summarize(vehicles) {
  const counts = { overdue: 0, soon: 0, ok: 0, none: 0 }
  for (const v of vehicles) for (const def of CHECKS) counts[checkStatus(v.checks?.[def.key], v.odometer).level]++
  const worst = ORDER.find((l) => counts[l] > 0) ?? 'none'
  return { counts, worst }
}
