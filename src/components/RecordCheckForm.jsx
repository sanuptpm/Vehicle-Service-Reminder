import { useState } from 'react'
import { addDays, formatDate, today } from '../lib/dates.js'
import Modal, { inputClass, labelClass, primaryButton, secondaryButton } from './Modal.jsx'

// "Mark as done" for a check (or "Renewed" for insurance / PUC).
// The next due date and km are filled in from the check's usual interval and can be changed.
export default function RecordCheckForm({ vehicle, def, onSave, onClose }) {
  const previous = vehicle.checks?.[def.key]
  const startDate = today()
  const startKm = vehicle.odometer ?? ''

  const [form, setForm] = useState({
    date: startDate,
    km: startKm,
    dueDate: addDays(startDate, def.days),
    dueKm: def.km && startKm !== '' ? Number(startKm) + def.km : '',
    cost: '',
    note: '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Changing the "done on" date or km moves the next due date / km with it
  function changeDate(e) {
    const date = e.target.value
    setForm({ ...form, date, dueDate: date && !def.expiry ? addDays(date, def.days) : form.dueDate })
  }
  function changeKm(e) {
    const km = e.target.value
    setForm({ ...form, km, dueKm: def.km && km !== '' ? Number(km) + def.km : form.dueKm })
  }
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const toNumber = (v) => (v === '' || v == null ? null : Number(v))

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await onSave({
        date: form.date,
        km: toNumber(form.km),
        dueDate: form.dueDate || null,
        dueKm: def.km ? toNumber(form.dueKm) : null,
        cost: toNumber(form.cost),
        note: form.note.trim(),
      })
      onClose()
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <Modal title={`${def.icon} ${def.label} — ${vehicle.name}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass} htmlFor="r-date">{def.expiry ? 'Renewed on' : 'Done on'}</label>
            <input id="r-date" type="date" required max={today()} value={form.date} onChange={changeDate} className={inputClass} />
          </div>
          <div>
            <label className={labelClass} htmlFor="r-km">Odometer (km)</label>
            <input id="r-km" type="number" min="0" inputMode="numeric" value={form.km} onChange={changeKm} className={inputClass} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass} htmlFor="r-due">{def.expiry ? 'Valid until' : 'Next due on'}</label>
            <input id="r-due" type="date" required value={form.dueDate} onChange={set('dueDate')} className={inputClass} />
          </div>
          {def.km && (
            <div>
              <label className={labelClass} htmlFor="r-due-km">Or next due at (km)</label>
              <input id="r-due-km" type="number" min="0" inputMode="numeric" value={form.dueKm} onChange={set('dueKm')} className={inputClass} />
            </div>
          )}
        </div>
        <p className="-mt-2 text-xs text-slate-500">
          Usually every {def.days} days{def.km ? ` or ${def.km.toLocaleString()} km, whichever comes first` : ''}.
        </p>

        <div>
          <label className={labelClass} htmlFor="r-cost">Cost (optional)</label>
          <input id="r-cost" type="number" min="0" step="0.01" inputMode="decimal" value={form.cost} onChange={set('cost')} placeholder="e.g. 3500" className={inputClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="r-note">Note (optional)</label>
          <input
            id="r-note"
            value={form.note}
            onChange={set('note')}
            placeholder={def.expiry ? 'e.g. Policy no., insurer' : 'e.g. Garage, parts changed'}
            className={inputClass}
          />
        </div>

        {previous?.lastDate && (
          <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500">
            Last time: {formatDate(previous.lastDate)}
            {previous.lastKm != null ? ` at ${previous.lastKm.toLocaleString()} km` : ''}
          </p>
        )}

        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-100">{error}</p>}

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button type="button" onClick={onClose} className={secondaryButton}>Cancel</button>
          <button type="submit" disabled={saving} className={primaryButton}>{saving ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  )
}
