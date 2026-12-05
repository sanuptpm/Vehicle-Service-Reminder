import { useState } from 'react'
import { VEHICLE_TYPES } from '../lib/checks.js'
import Modal, { inputClass, labelClass, primaryButton, secondaryButton } from './Modal.jsx'

// Add a new vehicle, or edit one when `vehicle` is passed
export default function VehicleForm({ vehicle, onSave, onClose }) {
  const [form, setForm] = useState({
    name: vehicle?.name ?? '',
    regNo: vehicle?.regNo ?? '',
    type: vehicle?.type ?? 'car',
    odometer: vehicle?.odometer ?? '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await onSave({
        name: form.name.trim(),
        regNo: form.regNo.trim().toUpperCase(),
        type: form.type,
        odometer: form.odometer === '' ? null : Number(form.odometer),
      })
      onClose()
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <Modal title={vehicle ? 'Edit vehicle' : 'Add vehicle'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelClass} htmlFor="v-name">Name</label>
          <input id="v-name" required value={form.name} onChange={set('name')} placeholder="e.g. Swift, Activa" className={inputClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="v-reg">Registration number</label>
          <input id="v-reg" value={form.regNo} onChange={set('regNo')} placeholder="e.g. KL 07 AB 1234" className={inputClass} />
        </div>
        <div>
          <span className={labelClass}>Type</span>
          <div className="grid grid-cols-4 gap-2">
            {VEHICLE_TYPES.map((t) => (
              <button
                type="button"
                key={t.value}
                onClick={() => setForm({ ...form, type: t.value })}
                aria-pressed={form.type === t.value}
                className={`rounded-xl border-2 px-2 py-2.5 text-sm font-medium transition ${
                  form.type === t.value
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="text-2xl">{t.icon}</div>
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className={labelClass} htmlFor="v-odo">Current odometer (km)</label>
          <input id="v-odo" type="number" min="0" inputMode="numeric" value={form.odometer} onChange={set('odometer')} placeholder="e.g. 24500" className={inputClass} />
        </div>

        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-100">{error}</p>}

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button type="button" onClick={onClose} className={secondaryButton}>Cancel</button>
          <button type="submit" disabled={saving} className={primaryButton}>{saving ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  )
}
