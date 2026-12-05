import { useState } from 'react'
import { IonButton, IonButtons, IonContent, IonHeader, IonInput, IonItem, IonList, IonModal, IonNote, IonTitle, IonToolbar } from '@ionic/react'
import { addDays, formatDate, today } from '../lib/dates.js'

const toNumber = (v) => (v === '' || v == null ? null : Number(v))

function initialForm(vehicle, def) {
  const date = today()
  const km = vehicle.odometer ?? ''
  return {
    date,
    km,
    dueDate: addDays(date, def.days),
    dueKm: def.km && km !== '' ? Number(km) + def.km : '',
    cost: '',
    note: '',
  }
}

// "Done" for a check (or "Renewed" for insurance / PUC). Next due date and km are pre-filled.
export default function RecordCheckModal({ vehicle, def, onSave, onClose }) {
  const [form, setForm] = useState(() => initialForm(vehicle, def))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const previous = vehicle.checks?.[def.key]

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.detail.value ?? '' }))
  // Changing "done on" or its km moves the next due date / km with it
  const changeDate = (e) => {
    const date = e.detail.value ?? ''
    setForm((f) => ({ ...f, date, dueDate: date && !def.expiry ? addDays(date, def.days) : f.dueDate }))
  }
  const changeKm = (e) => {
    const km = e.detail.value ?? ''
    setForm((f) => ({ ...f, km, dueKm: def.km && km !== '' ? Number(km) + def.km : f.dueKm }))
  }

  async function save() {
    if (!form.date || !form.dueDate) return setError('Please fill in both dates.')
    setSaving(true)
    setError('')
    try {
      await onSave({
        date: form.date,
        km: toNumber(form.km),
        dueDate: form.dueDate,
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
    <IonModal isOpen onDidDismiss={onClose} initialBreakpoint={0.92} breakpoints={[0, 0.92]}>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonButton onClick={onClose}>Cancel</IonButton>
          </IonButtons>
          <IonTitle>{def.icon} {def.label}</IonTitle>
          <IonButtons slot="end">
            <IonButton strong disabled={saving} onClick={save}>{saving ? 'Saving…' : 'Save'}</IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="form-content">
        <p className="form-intro">{vehicle.name}</p>
        <IonList inset>
          <IonItem>
            <IonInput label={def.expiry ? 'Renewed on' : 'Done on'} labelPlacement="stacked" type="date" max={today()} value={form.date} onIonInput={changeDate} />
          </IonItem>
          <IonItem>
            <IonInput label="Odometer (km)" labelPlacement="stacked" type="number" inputmode="numeric" min="0" value={form.km} onIonInput={changeKm} />
          </IonItem>
        </IonList>

        <IonList inset>
          <IonItem>
            <IonInput label={def.expiry ? 'Valid until' : 'Next due on'} labelPlacement="stacked" type="date" value={form.dueDate} onIonInput={set('dueDate')} />
          </IonItem>
          {def.km && (
            <IonItem>
              <IonInput label="Or next due at (km)" labelPlacement="stacked" type="number" inputmode="numeric" min="0" value={form.dueKm} onIonInput={set('dueKm')} />
            </IonItem>
          )}
        </IonList>
        <p className="form-hint">
          Usually every {def.days} days{def.km ? ` or ${def.km.toLocaleString()} km, whichever comes first` : ''}.
        </p>

        <IonList inset>
          <IonItem>
            <IonInput label="Cost (optional)" labelPlacement="stacked" type="number" inputmode="decimal" min="0" placeholder="e.g. 3500" value={form.cost} onIonInput={set('cost')} />
          </IonItem>
          <IonItem>
            <IonInput label="Note (optional)" labelPlacement="stacked" placeholder={def.expiry ? 'e.g. Policy no., insurer' : 'e.g. Garage, parts changed'} value={form.note} onIonInput={set('note')} />
          </IonItem>
        </IonList>

        {previous?.lastDate && (
          <p className="form-hint">
            Last time: {formatDate(previous.lastDate)}
            {previous.lastKm != null ? ` at ${previous.lastKm.toLocaleString()} km` : ''}
          </p>
        )}
        {error && <IonNote color="danger" className="form-error">{error}</IonNote>}
      </IonContent>
    </IonModal>
  )
}
