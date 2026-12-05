import { useState } from 'react'
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonListHeader,
  IonModal,
  IonNote,
  IonTitle,
  IonToolbar,
} from '@ionic/react'
import { VEHICLE_TYPES } from '../lib/checks.js'

const emptyForm = (vehicle) => ({
  name: vehicle?.name ?? '',
  regNo: vehicle?.regNo ?? '',
  type: vehicle?.type ?? 'car',
  odometer: vehicle?.odometer ?? '',
})

// Add a vehicle, or edit one when `vehicle` is passed
export default function VehicleFormModal({ isOpen, vehicle, onSave, onClose }) {
  const [form, setForm] = useState(emptyForm(vehicle))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.detail.value ?? '' }))

  async function save() {
    if (!form.name.trim()) return setError('Please enter a name.')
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
    } finally {
      setSaving(false)
    }
  }

  return (
    <IonModal isOpen={isOpen} onWillPresent={() => { setForm(emptyForm(vehicle)); setError('') }} onDidDismiss={onClose}>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonButton onClick={onClose}>Cancel</IonButton>
          </IonButtons>
          <IonTitle>{vehicle ? 'Edit vehicle' : 'Add vehicle'}</IonTitle>
          <IonButtons slot="end">
            <IonButton strong disabled={saving} onClick={save}>{saving ? 'Saving…' : 'Save'}</IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="form-content">
        <IonListHeader>Type</IonListHeader>
        <div className="type-picker">
          {VEHICLE_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              className={form.type === t.value ? 'selected' : ''}
              aria-pressed={form.type === t.value}
              onClick={() => setForm((f) => ({ ...f, type: t.value }))}
            >
              <span>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>

        <IonList inset>
          <IonItem>
            <IonInput label="Name" labelPlacement="stacked" placeholder="e.g. Swift, Activa" value={form.name} onIonInput={set('name')} autocapitalize="words" />
          </IonItem>
          <IonItem>
            <IonInput label="Registration number" labelPlacement="stacked" placeholder="e.g. KL 07 AB 1234" value={form.regNo} onIonInput={set('regNo')} autocapitalize="characters" />
          </IonItem>
          <IonItem>
            <IonInput label="Current odometer (km)" labelPlacement="stacked" type="number" inputmode="numeric" min="0" placeholder="e.g. 24500" value={form.odometer} onIonInput={set('odometer')} />
          </IonItem>
        </IonList>

        {error && <IonNote color="danger" className="form-error">{error}</IonNote>}
      </IonContent>
    </IonModal>
  )
}
