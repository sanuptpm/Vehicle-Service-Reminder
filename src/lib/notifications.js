import { LocalNotifications } from '@capacitor/local-notifications'
import { CHECKS, SOON_DAYS } from './checks.js'
import { addDays } from './dates.js'
import { isNative } from './firebase.js'

// On iOS/Android the app schedules local notifications for every due date, so reminders
// arrive even when the app is closed. On the web this does nothing (see Home's "Enable alerts").

const KEY = 'vsr-reminders'
export const remindersEnabled = () => localStorage.getItem(KEY) !== 'off'
export const setRemindersEnabled = (on) => localStorage.setItem(KEY, on ? 'on' : 'off')

const MAX = 60 // iOS keeps at most 64 pending notifications
const at9am = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d, 9, 0, 0)
}

export async function syncReminders(vehicles) {
  if (!isNative) return

  // Start fresh: drop everything this app scheduled before
  const pending = await LocalNotifications.getPending()
  if (pending.notifications.length) {
    await LocalNotifications.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) })
  }
  if (!remindersEnabled()) return

  let { display } = await LocalNotifications.checkPermissions()
  if (display === 'prompt' || display === 'prompt-with-rationale') {
    ;({ display } = await LocalNotifications.requestPermissions())
  }
  if (display !== 'granted') return

  const now = new Date()
  const list = []
  for (const vehicle of vehicles) {
    for (const def of CHECKS) {
      const due = vehicle.checks?.[def.key]?.dueDate
      if (!due) continue
      const verb = def.expiry ? 'expires' : 'is due'
      const plan = [
        [addDays(due, -SOON_DAYS), `${def.label} ${verb} in ${SOON_DAYS} days`],
        [addDays(due, -1), `${def.label} ${verb} tomorrow`],
        [due, `${def.label} ${verb} today`],
      ]
      for (const [date, body] of plan) {
        const at = at9am(date)
        if (at > now) list.push({ title: `${def.icon} ${vehicle.name}`, body, schedule: { at, allowWhileIdle: true } })
      }
    }
  }

  list.sort((a, b) => a.schedule.at - b.schedule.at)
  const notifications = list.slice(0, MAX).map((n, i) => ({ ...n, id: i + 1 }))
  if (notifications.length) await LocalNotifications.schedule({ notifications })
}
