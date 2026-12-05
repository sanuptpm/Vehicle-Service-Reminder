import { useEffect, useState } from 'react'
import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import { db } from './firebase.js'

// Firestore layout:
//   users/{uid}/vehicles/{vehicleId}                 { name, regNo, type, odometer, checks, createdAt }
//   users/{uid}/vehicles/{vehicleId}/history/{id}    { check, date, km, cost, note, createdAt }
// checks = { service: { lastDate, lastKm, dueDate, dueKm, note }, insurance: {...}, ... }

const vehiclesCol = (uid) => collection(db, 'users', uid, 'vehicles')
const vehicleDoc = (uid, id) => doc(db, 'users', uid, 'vehicles', id)
const historyCol = (uid, id) => collection(db, 'users', uid, 'vehicles', id, 'history')

// Live list of the user's vehicles (updates instantly on every device)
export function useVehicles(uid) {
  const [state, setState] = useState({ vehicles: [], loading: true, error: '' })

  useEffect(() => {
    const q = query(vehiclesCol(uid), orderBy('createdAt'))
    return onSnapshot(
      q,
      (snap) => setState({ vehicles: snap.docs.map((d) => ({ id: d.id, ...d.data() })), loading: false, error: '' }),
      (err) => setState((s) => ({ ...s, loading: false, error: err.message })),
    )
  }, [uid])

  return state
}

// Live list of the last 20 history entries of one vehicle
export function useHistory(uid, vehicleId) {
  const [entries, setEntries] = useState(null)

  useEffect(() => {
    const q = query(historyCol(uid, vehicleId), orderBy('date', 'desc'), limit(20))
    return onSnapshot(q, (snap) => setEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() }))))
  }, [uid, vehicleId])

  return entries
}

export function addVehicle(uid, { name, regNo, type, odometer }) {
  return addDoc(vehiclesCol(uid), { name, regNo, type, odometer, checks: {}, createdAt: Date.now() })
}

export function updateVehicle(uid, id, fields) {
  return updateDoc(vehicleDoc(uid, id), fields)
}

// Firestore does not delete sub-collections with their parent, so remove the history first
export async function deleteVehicle(uid, id) {
  const history = await getDocs(historyCol(uid, id))
  const batch = writeBatch(db)
  history.forEach((entry) => batch.delete(entry.ref))
  batch.delete(vehicleDoc(uid, id))
  await batch.commit()
}

// Save "done / renewed" for one check: updates the reminder, adds a history entry,
// and moves the odometer forward if the reading is higher. All in one atomic write.
export async function recordCheck(uid, vehicle, key, { date, km, dueDate, dueKm, cost, note }) {
  const batch = writeBatch(db)
  const fields = {
    [`checks.${key}`]: { lastDate: date, lastKm: km, dueDate, dueKm, note },
  }
  if (km != null && km > (vehicle.odometer ?? 0)) fields.odometer = km
  batch.update(vehicleDoc(uid, vehicle.id), fields)
  batch.set(doc(historyCol(uid, vehicle.id)), { check: key, date, km, cost, note, createdAt: Date.now() })
  await batch.commit()
}
